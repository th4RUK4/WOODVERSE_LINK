import { Router } from "express";
import { databaseConfigured, query } from "../db.js";
import { asyncHandler } from "../utils/helpers.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import { placeOrder, getOrders, getOrderById, updateOrderStatus } from "../modules/order-intake/index.js";
import { createSocketIONotificationAdapter } from "../modules/order-intake/notification-adapter.js";
import { buildFulfillmentPlan, parseOrderItems, uuidPattern } from "../modules/order-intake/fulfillment.js";
import ProductDAO from "../dao/ProductDAO.js";
import VendorDAO from "../dao/VendorDAO.js";
import {
  InvalidItemsError,
  MultiVendorNotSupportedError,
  ProductNotFoundError,
  UnauthorizedOrderAccessError,
  VendorNotFoundError,
} from "../modules/order-intake/errors.js";

export const ordersRouter = Router();

// POST /api/orders - Place a new order
ordersRouter.post(
  "/api/orders",
  authenticateToken,
  authorizeRoles("customer", "vendor", "admin"),
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    const items = request.body.items;
    if (!Array.isArray(items) || items.length === 0) {
      throw new InvalidItemsError("An order needs at least one item.");
    }

    const catalogProducts = [];
    for (const item of items) {
      const productId = String(item?.id || item?.productId || "").trim();
      if (!uuidPattern.test(productId)) {
        throw new InvalidItemsError("Each item must reference a valid product id.");
      }
      const product = await ProductDAO.findById(productId);
      if (!product) throw new InvalidItemsError(`Product not found: ${productId}`);
      if (product.status && product.status !== "published" && request.user.role !== "admin") {
        throw new ProductNotFoundError(productId);
      }
      catalogProducts.push(product);
    }

    const vendorIds = [...new Set(catalogProducts.map((product) => product.vendor_id).filter(Boolean))];
    if (vendorIds.length === 0) {
      throw new VendorNotFoundError("The selected products do not belong to a vendor.");
    }
    if (vendorIds.length > 1) {
      throw new MultiVendorNotSupportedError();
    }

    if (request.user.role === "vendor") {
      const actingVendor = await VendorDAO.findByUserId(request.user.id);
      if (!actingVendor || String(actingVendor.id) !== String(vendorIds[0])) {
        throw new UnauthorizedOrderAccessError("You can only place orders for your own catalog.");
      }
    }

    if (request.user.role === "admin" && request.body.vendorId) {
      if (String(request.body.vendorId) !== String(vendorIds[0])) {
        throw new UnauthorizedOrderAccessError("The supplied vendor does not match the selected products.");
      }
    }

    const vendorId = vendorIds[0];

    // Place order using OrderIntake
    let result;
    try {
      result = await placeOrder({
        user: request.user,
        vendorId,
        items: request.body.items,
        shippingAddress: request.body.shippingAddress,
        catalogProducts,
      });
    } catch (error) {
      return response.status(error.statusCode || error.status || 400).json({ error: error.message });
    }

    // Emit notification via adapter
    const notificationAdapter = createSocketIONotificationAdapter(request.io, query);
    await notificationAdapter.notifyOrderPlaced({
      type: 'order.placed',
      orderId: result.orderId,
      customerId: result.userId || request.user.id,
      vendorId,
      requiresManufacturing: result.requiresVendorApproval,
      items: request.body.items,
    });

    response.status(201).json(result);
  })
);

// GET /api/orders - List orders
ordersRouter.get(
  "/api/orders",
  authenticateToken,
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    const result = await getOrders(request.user, request.query);
    const payload = {
      data: result.data || [],
      meta: result.meta || { total: (result.data || []).length, page: 1, limit: 20, pages: 1 },
    };
    // Backward-compatible alias for existing clients.
    payload.orders = payload.data;
    response.json(payload);
  })
);

ordersRouter.get(
  "/api/orders/:id",
  authenticateToken,
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    const result = await getOrderById(request.user, request.params.id);
    response.json(result);
  })
);

ordersRouter.patch(
  "/api/orders/:id/status",
  authenticateToken,
  authorizeRoles("vendor", "admin"),
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    const status = request.body.status;
    if (!status) {
      return response.status(400).json({ error: "status is required." });
    }

    try {
      const order = await updateOrderStatus(request.user, request.params.id, status);
      return response.json({ order });
    } catch (error) {
      return response.status(error.statusCode || error.status || 400).json({ error: error.message });
    }
  })
);

// POST /api/orders/evaluate-stock - Evaluate stock without placing order
ordersRouter.post(
  "/api/orders/evaluate-stock",
  authenticateToken,
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    if (!Array.isArray(request.body.items) || request.body.items.length === 0) {
      throw new InvalidItemsError("An order needs at least one item.");
    }

    const vendorIds = new Set();
    const catalogProducts = [];
    for (const item of request.body.items) {
      const product = await ProductDAO.findById(String(item?.id || item?.productId || ""));
      if (!product) throw new ProductNotFoundError(String(item?.id || item?.productId || ""));
      catalogProducts.push(product);
      vendorIds.add(product.vendor_id);
    }
    if (vendorIds.size > 1) throw new MultiVendorNotSupportedError();
    if (vendorIds.size === 1 && request.user.role === "vendor") {
      const actingVendor = await VendorDAO.findByUserId(request.user.id);
      if (!actingVendor || String(actingVendor.id) !== String([...vendorIds][0])) {
        throw new UnauthorizedOrderAccessError("You can only evaluate stock for your own catalog.");
      }
    }

    const { items } = parseOrderItems(request.body.items);
    const fulfillmentPlan = buildFulfillmentPlan(items, catalogProducts);
    const requiresVendorApproval = fulfillmentPlan.some((item) => item.vendorApprovalRequired);

    response.json({
      requiresVendorApproval,
      productionTrackingRequired: requiresVendorApproval,
      fulfillmentPlan,
    });
  })
);