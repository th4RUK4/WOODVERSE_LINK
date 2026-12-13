import { query } from "../db.js";

const QuotationDAO = {
  /**
   * Create a new quotation.
   * @param {Object} quotationData - The quotation data.
   * @returns {Promise<Object>} The created quotation object.
   */
  async create(quotationData) {
    const { orderId, customerId, vendorId, amount, notes, validUntil } = quotationData;

    const result = await query(
      `INSERT INTO quotations (order_id, customer_id, vendor_id, amount, notes, valid_until, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'sent')
       RETURNING *`,
      [orderId || null, customerId, vendorId, amount || 0, notes || null, validUntil || null]
    );

    return result.rows[0];
  },

  /**
   * Find a quotation by ID.
   * @param {string} quotationId - The quotation's UUID.
   * @returns {Promise<Object|null>} The quotation object or null if not found.
   */
  async findById(quotationId) {
    const result = await query(
      "SELECT * FROM quotations WHERE id = $1",
      [quotationId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Find quotations by customer ID.
   * @param {string} customerId - The customer's UUID.
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findByCustomerId(customerId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM quotations WHERE customer_id = $1", [customerId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT * FROM quotations WHERE customer_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [customerId, limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },

  /**
   * Find quotations by vendor ID.
   * @param {string} vendorId - The vendor's UUID.
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findByVendorId(vendorId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM quotations WHERE vendor_id = $1", [vendorId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT * FROM quotations WHERE vendor_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [vendorId, limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },

  /**
   * Update a quotation status.
   * @param {string} quotationId - The quotation's UUID.
   * @param {Object} updates - The fields to update (status, amount, notes).
   * @returns {Promise<Object>} The updated quotation object.
   */
  async updateStatus(quotationId, status) {
    if (status !== "sent" && status !== "accepted" && status !== "declined" && status !== "expired") {
      throw new Error("Invalid quotation status.");
    }

    const result = await query(
      "UPDATE quotations SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [status, quotationId]
    );

    if (!result.rows.length) {
      throw new Error("Quotation not found.");
    }

    return result.rows[0];
  },
};

export default QuotationDAO;