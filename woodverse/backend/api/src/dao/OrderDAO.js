import { query } from "../db.js";

const OrderDAO = {
  /**
   * Create a new order in the database.
   * @param {Object} orderData - The order data from the service layer.
   * @returns {Promise<Object>} The created order object.
   */
  async create(orderData) {
    const {
      customerId,
      vendorId,
      status,
      totalAmount,
      requiresManufacturing,
      fulfillmentPlan,
      shippingAddress,
    } = orderData;

    const result = await query(
      `INSERT INTO orders (customer_id, vendor_id, status, total_amount, requires_manufacturing, fulfillment_plan, shipping_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        customerId,
        vendorId,
        status,
        totalAmount,
        requiresManufacturing,
        fulfillmentPlan,
        shippingAddress,
      ]
    );

    return result.rows[0];
  },

  /**
   * Find an order by its ID.
   * @param {string} orderId - The order's UUID.
   * @returns {Promise<Object|null>} The order object or null if not found.
   */
  async findById(orderId) {
    const result = await query(
      `SELECT o.id, o.customer_id, o.vendor_id, o.status, o.total_amount, o.requires_manufacturing, o.fulfillment_plan, o.shipping_address,
        o.created_at, o.updated_at, v.business_name AS vendor_name,
        u.full_name AS customer_name
       FROM orders o
       LEFT JOIN vendors v ON v.id = o.vendor_id
       LEFT JOIN users u ON u.id = o.customer_id
       WHERE o.id = $1`,
      [orderId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Find orders by customer ID.
   * @param {string} customerId - The customer's UUID.
   * @param {Object} options - Pagination and filtering options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findByCustomerId(customerId, { page = 1, limit = 20 } = {}) {
    page = Math.max(1, parseInt(page, 10) || 1);
    limit = Math.max(1, parseInt(limit, 10) || 20);
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM orders WHERE customer_id = $1", [customerId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT o.id, o.customer_id, o.status, o.total_amount, o.requires_manufacturing, o.fulfillment_plan, o.created_at, o.updated_at,
        v.business_name AS vendor_name
       FROM orders o
       LEFT JOIN vendors v ON v.id = o.vendor_id
       WHERE o.customer_id = $1
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [customerId, limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },

  /**
   * Find orders by vendor ID.
   * @param {string} vendorId - The vendor's UUID.
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findByVendorId(vendorId, { page = 1, limit = 20 } = {}) {
    page = Math.max(1, parseInt(page, 10) || 1);
    limit = Math.max(1, parseInt(limit, 10) || 20);
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM orders WHERE vendor_id = $1", [vendorId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT o.id, o.customer_id, o.status, o.total_amount, o.requires_manufacturing, o.fulfillment_plan, o.created_at, o.updated_at,
        u.full_name AS customer_name
       FROM orders o
       LEFT JOIN users u ON u.id = o.customer_id
       WHERE o.vendor_id = $1
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [vendorId, limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },

  /**
   * Update order status.
   * @param {string} orderId - The order's UUID.
   * @param {string} status - The new status.
   * @returns {Promise<Object>} The updated order object.
   */
  async updateStatus(orderId, status) {
    const VALID_STATUSES = [
      "vendor_approval",
      "processing",
      "manufacturing",
      "ready_for_delivery",
      "shipped",
      "completed",
      "cancelled",
    ];

    if (!VALID_STATUSES.includes(status)) {
      throw new Error("Invalid status value.");
    }

    const result = await query(
      "UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [status, orderId]
    );

    if (!result.rows.length) {
      throw new Error("Order not found.");
    }

    return result.rows[0];
  },

  /**
   * Cancel an order (admin only).
   * @param {string} orderId - The order's UUID.
   * @returns {Promise<Object>} The updated order object.
   */
  async cancel(orderId) {
    return this.updateStatus(orderId, "cancelled");
  },

  /**
   * Find all orders (admin only).
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findAll({ page = 1, limit = 20 } = {}) {
    page = Math.max(1, parseInt(page, 10) || 1);
    limit = Math.max(1, parseInt(limit, 10) || 20);
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM orders");
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT o.id, o.status, o.total_amount, o.requires_manufacturing, o.fulfillment_plan, o.created_at, o.updated_at,
        v.business_name AS vendor_name, u.full_name AS customer_name
       FROM orders o
       LEFT JOIN vendors v ON v.id = o.vendor_id
       LEFT JOIN users u ON u.id = o.customer_id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },
};

export default OrderDAO;