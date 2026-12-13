import OrderDAO from "../dao/OrderDAO.js";
import VendorDAO from "../dao/VendorDAO.js";
import { DELIVERY_FEE, ASSURANCE_FEE, buildFulfillmentPlan, parseOrderItems } from "../utils/helpers.js";
import { query } from "../db.js";

/**
 * Order Service - Handles all business logic related to orders.
 * This service is called by route handlers and encapsulates:
 * - Order placement logic
 * - Stock evaluation and fulfillment planning
 * - Pricing calculations
 * - Socket.IO notification triggers
 */

const dao = OrderDAO;

/**
 * Place a new order in the database.
 * Validates input, calculates pricing, checks stock, and creates the order.
 *
 * @param {Object} user - The authenticated user object from JWT.
 * @param {Object} body - The request body containing order items and shipping address.
 * @param {Object} [body.catalogProducts] - Pre-fetched catalog data (optional, for performance).
 * @returns {Promise<Object>} { status: "success", order: ... } or { status: "error", statusCode: number, message: string }
 */
async function placeOrder(user, body, request = null) {
  if (!body || !body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return { status: "error", statusCode: 400, message: "An order needs at least one item." };
  }

  // Parse and validate order items using the DAO-agnostic logic
  const parseResult = parseOrderItems(body.items);
  if (parseResult.error) {
    return { status: "error", statusCode: 400, message: parseResult.error };
  }

  const items = parseResult.items;

  // If catalogProducts not provided, fetch from DB
  let catalogProducts = body.catalogProducts;
  if (!catalogProducts) {
    // Fetch products from DB - vendor must exist and be approved
    const vendorResult = await VendorDAO.findByUserId(user.role === "admin" ? body.vendorId : user.id);
    if (!vendorResult) {
      return { status: "error", statusCode: 403, message: "Vendor profile not found." };
    }
    // Simple fetch - in production would be more optimized
    const productResult = await dao.getProductsByVendor(vendorResult.id);
    catalogProducts = productResult.data || [];
  }

  // Build fulfillment plan using the service layer logic
  const fulfillmentPlan = buildFulfillmentPlan(items, catalogProducts);

  // Calculate pricing
  let subtotal = 0;
  const vendorIds = new Set();
  const planItems = fulfillmentPlan.map((item) => {
    const product = catalogProducts.find((p) => p.id === item.id || p.name === item.name);
    const unitPrice = product ? Number(product.price) : 0;
    const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
    subtotal += lineTotal;
    vendorIds.add(product ? product.vendor_id : null);

    const available = product ? Number(product.stock_quantity) : 0;
    const manufactureRequired = available < item.quantity;

    return {
      id: product ? product.id : `item-${item.id}`,
      name: product ? product.name : "Custom product",
      vendor: product ? product.vendor : "Vendor review required",
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      available,
      stock: available > 0 ? (available <= 4 ? `Low Stock (${available})` : "In Stock") : "Out of Stock",
      decision: manufactureRequired ? "manufacture" : "stock",
      vendorApprovalRequired: manufactureRequired,
      nextStep: manufactureRequired
        ? "Vendor must approve before production tracking starts."
        : "Reserve stock and prepare delivery.",
      reason: manufactureRequired
        ? `Only ${available} in stock, ${item.quantity} requested.`
        : "Requested quantity is available in stock.",
    };
  });

  const delivery = body.items.length > 0 ? DELIVERY_FEE : 0;
  const assurance = body.items.length > 0 ? ASSURANCE_FEE : 0;
  const total = Math.round((subtotal + delivery + assurance) * 100) / 100;
  const requiresManufacturing = fulfillmentPlan.some((item) => item.vendorApprovalRequired);

  // Determine vendor_id (single vendor or null)
  const finalVendorId = vendorIds.size === 1 ? [...vendorIds][0] : null;

  // Determine status based on manufacturing requirement
  const status = requiresManufacturing ? "vendor_approval" : "processing";

  // Create the order in the database
  // Validate single vendor for order (multi-vendor orders not supported)
  if (vendorIds.size > 1) {
    return { status: "error", statusCode: 400, message: "All items in an order must be from the same vendor." };
  }

  const orderData = {
    customerId: user.id,
    vendorId: finalVendorId,
    status,
    totalAmount: total,
    requiresManufacturing,
    fulfillmentPlan: JSON.stringify(planItems),
    shippingAddress: body.shippingAddress || {},
  };

  try {
    const createdOrder = await dao.create(orderData);

    // Emit Socket.IO notifications for new order
    // We need access to the request object's io instance
    // This is handled in the route handler which has access to request.io
    if (request && request.io) {
      const rooms = new Set(["woodverse-notifications"]);
      if (createdOrder.customer_id) rooms.add(`customer:${createdOrder.customer_id}:notifications`);
      if (createdOrder.vendor_id) {
        const vendorUserResult = await query("SELECT user_id FROM vendors WHERE id = $1", [createdOrder.vendor_id]);
        const vendorUserId = vendorUserResult.rows[0]?.user_id;
        if (vendorUserId) rooms.add(`vendor:${vendorUserId}:notifications`);
      }

      for (const room of rooms) {
        request.io.to(room).emit("notification:event", {
          id: `notice-${Date.now()}`,
          audience: "Vendor",
          source: "WoodVerse API",
          title: requiresManufacturing ? "Order needs vendor approval" : "New stock order",
          message: requiresManufacturing
            ? `Order ${createdOrder.id} has items that must be manufactured before delivery.`
            : `Order ${createdOrder.id} can be fulfilled from stock.`,
          time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        });
      }
    }

    return {
      status: "success",
      order: {
        ...createdOrder,
        requiresVendorApproval: requiresManufacturing,
        productionTrackingRequired: requiresManufacturing,
        fulfillmentPlan: planItems,
        pricing: { subtotal, delivery, assurance, total },
      },
    };
  } catch (error) {
    console.error("Order placement error:", error);
    return {
      status: "error",
      statusCode: 500,
      message: "Internal server error",
    };
  }
}

/**
 * Get orders for a user based on role.
 * @param {Object} user - The authenticated user object from JWT.
 * @param {Object} query - Query parameters (page, limit, etc.)
 * @returns {Promise<Object>} Orders with pagination metadata.
 */
async function getOrders(user, queryParams = {}) {
  const { page = 1, limit = 20 } = queryParams;
  let result;

  if (user.role === "admin") {
    const countResult = await query("SELECT COUNT(*) FROM orders");
    const total = parseInt(countResult.rows[0].count, 10);
    const offset = (page - 1) * limit;
    const dataResult = await query(
      `SELECT o.id, o.status, o.total_amount, o.requires_manufacturing, o.fulfillment_plan, o.created_at, o.updated_at,
        v.business_name AS vendor_name, u.full_name AS customer_name
       FROM orders o
       LEFT JOIN vendors v ON v.id = o.vendor_id
       LEFT JOIN users u ON u.id = o.customer_id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return { data: dataResult.rows, meta: { total, page, limit, pages: Math.ceil(total / limit) } };
  } else if (user.role === "vendor") {
    const vendorResult = await VendorDAO.findByUserId(user.id);
    if (!vendorResult) return { data: [], meta: { total: 0, page, limit, pages: 0 } };
    result = await dao.findByVendorId(vendorResult.id, { page, limit });
    // Add customer names
    for (const order of result.data) {
      const customerResult = await query("SELECT full_name FROM users WHERE id = $1", [order.customer_id]);
      order.customer_name = customerResult.rows[0]?.full_name;
    }
    return result;
  } else {
    // customer
    result = await dao.findByCustomerId(user.id, { page, limit });
    for (const order of result.data) {
      order.vendor_name = order.vendor_name || "Unknown Vendor";
    }
    return result;
  }
}

/**
 * Get a single order by ID with authorization check.
 * @param {Object} user - The authenticated user object from JWT.
 * @param {string} orderId - The order UUID.
 * @returns {Promise<Object>} Order details or error.
 */
async function getOrderById(user, orderId) {
  const order = await dao.findById(orderId);
  if (!order) {
    return { status: "error", statusCode: 404, message: "Order not found." };
  }

  // Authorization: customer can only see their own, vendor can see their vendor's orders, admin sees all
  if (user.role === "customer" && order.customer_id !== user.id) {
    return { status: "error", statusCode: 403, message: "Not authorized to view this order." };
  }
  if (user.role === "vendor") {
    const vendorResult = await VendorDAO.findByUserId(user.id);
    if (!vendorResult || order.vendor_id !== vendorResult.id) {
      return { status: "error", statusCode: 403, message: "Not authorized to view this order." };
    }
  }

  return { status: "success", order };
}

export default {
  placeOrder,
  getOrders,
  getOrderById,
};
