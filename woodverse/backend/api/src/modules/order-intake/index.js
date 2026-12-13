/**
 * OrderIntake — Core order placement and retrieval module.
 *
 * Interface:
 *   place(input) -> OrderResult
 *   get(query) -> PaginatedOrders
 *   getById(id, user) -> Order
 *
 * No HTTP, no Socket.IO, no DB awareness. Pure business logic.
 */

import OrderDAO from '../../dao/OrderDAO.js';
import VendorDAO from '../../dao/VendorDAO.js';
import UserDAO from '../../dao/UserDAO.js';
import {
  InsufficientStockError,
  VendorNotFoundError,
  InvalidItemsError,
  InvalidOrderStatusError,
  MultiVendorNotSupportedError,
  ProductNotFoundError,
  OrderNotFoundError,
  UnauthorizedOrderAccessError,
} from './errors.js';
import { calculatePricing, buildLineItems } from './pricing.js';
import { parseOrderItems, buildFulfillmentPlan } from './fulfillment.js';

const dao = OrderDAO;

/**
 * Places a new order.
 * @param {Object} input
 * @param {Object} input.user - { id, role, email, fullName }
 * @param {string} input.vendorId - Vendor UUID (pre-resolved by caller)
 * @param {Array<{productId: string, quantity: number}>} input.items
 * @param {Object} input.shippingAddress
 * @param {Array<Object>} input.catalogProducts - Pre-fetched catalog products
 * @returns {Promise<Object>} Order result with pricing, fulfillment plan, and metadata
 */
export async function placeOrder(input) {
  const { user, vendorId, items, shippingAddress, catalogProducts } = input;

  // Parse and validate items
  const { items: parsedItems } = parseOrderItems(items);

  // Build fulfillment plan
  const fulfillmentPlan = buildFulfillmentPlan(parsedItems, catalogProducts);

  // Check for insufficient stock on manufacture-required items
  const insufficientItems = fulfillmentPlan.filter((item) => item.vendorApprovalRequired);
  if (insufficientItems.length > 0) {
    // Still allow order but flag for vendor approval
    // Could throw InsufficientStockError here if business rule changes
  }

  // Build line items with pricing
  const lineItems = buildLineItems(fulfillmentPlan, catalogProducts);

  // Calculate pricing
  const pricing = calculatePricing(lineItems);

  // Determine order status
  const requiresManufacturing = fulfillmentPlan.some((item) => item.vendorApprovalRequired);
  const status = requiresManufacturing ? 'vendor_approval' : 'processing';

  // Prepare order data
  const orderData = {
    customerId: user.id,
    vendorId,
    status,
    totalAmount: pricing.total,
    requiresManufacturing,
    fulfillmentPlan: JSON.stringify(fulfillmentPlan),
    shippingAddress: shippingAddress || {},
  };

  // Create order in database
  const createdOrder = await dao.create(orderData);

  // Format result
  const planItems = fulfillmentPlan.map((item) => {
    const product = catalogProducts.find((p) => p.id === item.id || p.name === item.name);
    const unitPrice = product ? Number(product.price) : 0;
    const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
    const available = product ? Number(product.stock_quantity) : 0;
    const manufactureRequired = available < item.quantity;

    return {
      id: product ? product.id : `item-${item.id}`,
      name: product ? product.name : 'Custom product',
      vendor: product ? (product.vendor_name || product.vendor || 'Vendor review required') : 'Vendor review required',
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      available,
      stock: available > 0 ? (available <= 4 ? `Low Stock (${available})` : 'In Stock') : 'Out of Stock',
      decision: manufactureRequired ? 'manufacture' : 'stock',
      vendorApprovalRequired: manufactureRequired,
      nextStep: manufactureRequired
        ? 'Vendor must approve before production tracking starts.'
        : 'Reserve stock and prepare delivery.',
      reason: manufactureRequired
        ? `Only ${available} in stock, ${item.quantity} requested.`
        : 'Requested quantity is available in stock.',
    };
  });

  return {
    orderId: createdOrder.id,
    order: createdOrder,
    status: createdOrder.status,
    pricing,
    fulfillmentPlan: planItems,
    requiresVendorApproval: requiresManufacturing,
    productionTrackingRequired: requiresManufacturing,
  };
}

/**
 * Gets orders for a user based on role.
 * @param {Object} user - { id, role }
 * @param {Object} query - { page, limit }
 * @returns {Promise<Object>} Paginated orders
 */
export async function getOrders(user, query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, parseInt(query.limit, 10) || 20);

  if (user.role === 'admin') {
    return await dao.findAll({ page, limit });
  } else if (user.role === 'vendor') {
    const vendor = await VendorDAO.findByUserId(user.id);
    if (!vendor) {
      return { data: [], meta: { total: 0, page, limit, pages: 0 } };
    }
    const result = await dao.findByVendorId(vendor.id, { page, limit });
    // Enrich with customer names
    for (const order of result.data) {
      const customer = await UserDAO.findById(order.customer_id);
      order.customer_name = customer?.full_name || 'Unknown Customer';
    }
    return result;
  } else {
    // customer
    const result = await dao.findByCustomerId(user.id, { page, limit });
    for (const order of result.data) {
      order.vendor_name = order.vendor_name || 'Unknown Vendor';
    }
    return result;
  }
}

/**
 * Gets a single order by ID with authorization check.
 * @param {Object} user - { id, role }
 * @param {string} orderId - Order UUID
 * @returns {Promise<Object>} Order details
 */
export async function getOrderById(user, orderId) {
  const order = await dao.findById(orderId);
  if (!order) {
    throw new OrderNotFoundError(orderId);
  }

  // Authorization
  if (user.role === 'customer' && order.customer_id !== user.id) {
    throw new UnauthorizedOrderAccessError();
  }
  if (user.role === 'vendor') {
    const vendor = await VendorDAO.findByUserId(user.id);
    if (!vendor || order.vendor_id !== vendor.id) {
      throw new UnauthorizedOrderAccessError();
    }
  }

  return order;
}

export async function updateOrderStatus(user, orderId, status) {
  if (user.role !== 'vendor' && user.role !== 'admin') {
    throw new UnauthorizedOrderAccessError();
  }

  const order = await dao.findById(orderId);
  if (!order) {
    throw new OrderNotFoundError(orderId);
  }

  if (user.role === 'vendor') {
    const vendor = await VendorDAO.findByUserId(user.id);
    if (!vendor || String(order.vendor_id) !== String(vendor.id)) {
      throw new UnauthorizedOrderAccessError();
    }
  }

  const legacyStatusAliases = {
    'Approved': 'manufacturing',
    'In Manufacturing': 'manufacturing',
    'Ready for Delivery': 'ready_for_delivery',
    'Shipped': 'shipped',
    'Completed': 'completed',
  };
  const persistedStatus = legacyStatusAliases[status] || status;
  const allowedTransitions = {
    vendor_approval: new Set(['manufacturing']),
    processing: new Set(['ready_for_delivery']),
    manufacturing: new Set(['ready_for_delivery']),
    ready_for_delivery: new Set(['shipped']),
    shipped: new Set(['completed']),
    completed: new Set(),
    cancelled: new Set(),
  };

  if (persistedStatus === 'cancelled') {
    if (user.role !== 'admin') {
      throw new UnauthorizedOrderAccessError('Only admins can cancel orders.');
    }
    if (order.status === 'completed' || order.status === 'cancelled') {
      throw new InvalidOrderStatusError(`Cannot cancel an order in ${order.status}.`);
    }
    return await dao.updateStatus(orderId, persistedStatus);
  }

  const nextStatuses = allowedTransitions[order.status];
  if (!nextStatuses || !nextStatuses.has(persistedStatus)) {
    throw new InvalidOrderStatusError(`Cannot move an order from ${order.status} to ${persistedStatus}.`);
  }

  return await dao.updateStatus(orderId, persistedStatus);
}

export default {
  placeOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
