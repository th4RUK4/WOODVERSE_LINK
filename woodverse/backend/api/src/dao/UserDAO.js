import { query } from "../db.js";

const UserDAO = {
  /**
   * Find a user by email address.
   * @param {string} email - The user's email address (trimmed and lowercased).
   * @returns {Promise<Object|null>} The user object or null if not found.
   */
  async findByEmail(email) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const result = await query(
      "SELECT id, email, full_name, role, password_hash, status, created_at FROM users WHERE email = $1",
      [normalizedEmail]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Find a user by ID.
   * @param {string} id - The user's UUID.
   * @returns {Promise<Object|null>} The user object or null if not found.
   */
  async findById(id) {
    const result = await query(
      "SELECT id, email, full_name, role, status, created_at FROM users WHERE id = $1",
      [id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Create a new user account.
   * @param {Object} userData - The user data {email, fullName, role, password, ...}
   * @returns {Promise<Object>} The created user object (without password_hash).
   */
  async create(userData) {
    const { email, fullName, role, password } = userData;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedName = String(fullName || "").trim();

    if (!normalizedEmail || !normalizedName || !password) {
      throw new Error("Email, full name, and password are required.");
    }

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }

    // Check if user already exists
    const existing = await this.findByEmail(normalizedEmail);
    if (existing) {
      throw new Error("An account with this email already exists.");
    }

    // Hash password
    const bcrypt = (await import("bcryptjs")).default;
    const passwordHash = await bcrypt.hash(password, 12);

    // Determine status based on role
    const isCustomer = role === "customer";
    const status = isCustomer ? "active" : "pending_approval";

    // Insert user
    const result = await query(
      `INSERT INTO users
        (email, full_name, role, password_hash, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, full_name, role, status, created_at`,
      [normalizedEmail, normalizedName, role, passwordHash, status]
    );

    const user = result.rows[0];

    // If vendor registration, create vendor profile
    if (role === "vendor") {
      await query(
        `INSERT INTO vendors (user_id, business_name, documents, verification_status)
         VALUES ($1, $2, $3, 'pending')`,
        [user.id, `${normalizedName}'s business`, "[]"]
      );
    }

    return user;
  },

  /**
   * Update user status (admin only).
   * @param {string} id - The user's UUID.
   * @param {string} status - The new status ('active' or 'suspended').
   * @returns {Promise<Object>} The updated user object.
   */
  async updateStatus(id, status) {
    if (!["active", "suspended"].includes(status)) {
      throw new Error("Status must be active or suspended.");
    }

    const result = await query(
      "UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, full_name, role, status",
      [status, id]
    );

    if (!result.rows.length) {
      throw new Error("User not found.");
    }

    return result.rows[0];
  },

  /**
   * Get all users with pagination (admin only).
   * @param {number} page - The page number (1-indexed).
   * @param {number} limit - Number of records per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async getAll(page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM users");
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT id, email, full_name, role, status, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2",
      [limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },
};

export default UserDAO;