import { query } from "../db.js";

const VendorDAO = {
  /**
   * Find a vendor by user ID.
   * @param {string} userId - The user's UUID.
   * @returns {Promise<Object|null>} The vendor object or null if not found.
   */
  async findByUserId(userId) {
    const result = await query(
      `SELECT v.*, u.full_name, u.email
       FROM vendors v
       LEFT JOIN users u ON u.id = v.user_id
       WHERE v.user_id = $1`,
      [userId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Find a vendor by ID.
   * @param {string} vendorId - The vendor's UUID.
   * @returns {Promise<Object|null>} The vendor object or null if not found.
   */
  async findById(vendorId) {
    const result = await query(
      `SELECT v.*, u.full_name, u.email
       FROM vendors v
       LEFT JOIN users u ON u.id = v.user_id
       WHERE v.id = $1`,
      [vendorId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Create a new vendor profile.
   * @param {Object} vendorData - The vendor data {userId, businessName, ...}
   * @returns {Promise<Object>} The created vendor object.
   */
  async create(vendorData) {
    const { userId, businessName, registrationNumber, description } = vendorData;

    if (!userId || !businessName) {
      throw new Error("userId and businessName are required.");
    }

    // Check if vendor profile already exists for this user
    const existing = await this.findByUserId(userId);
    if (existing) {
      throw new Error("A vendor profile already exists for this account.");
    }

    const result = await query(
      `INSERT INTO vendors (user_id, business_name, registration_number, description, verification_status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
      [userId, businessName, registrationNumber || null, description || null]
    );

    return result.rows[0];
  },

  /**
   * Update vendor profile.
   * @param {string} vendorId - The vendor's UUID.
   * @param {Object} updates - The fields to update.
   * @returns {Promise<Object>} The updated vendor object.
   */
  async update(vendorId, updates) {
    const { businessName, description, verificationStatus } = updates;

    const setClauses = [];
    const values = [];
    let valueIdx = 1;

    if (businessName !== undefined) {
      setClauses.push(`business_name = $${valueIdx++}`);
      values.push(businessName);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${valueIdx++}`);
      values.push(description);
    }
    if (verificationStatus !== undefined) {
      setClauses.push(`verification_status = $${valueIdx++}`);
      values.push(verificationStatus);
    }

    if (setClauses.length === 0) {
      throw new Error("No fields to update.");
    }

    setClauses.push(`updated_at = NOW()`);
    values.push(vendorId);

    const result = await query(
      `UPDATE vendors SET ${setClauses.join(", ")} WHERE id = $${valueIdx} RETURNING *`,
      values
    );

    return result.rows[0];
  },

  /**
   * List all vendors with pagination.
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async listAll({ page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM vendors");
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT v.*, u.full_name, u.email
       FROM vendors v
       LEFT JOIN users u ON u.id = v.user_id
       ORDER BY v.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },
};

export default VendorDAO;