import { query } from "../db.js";

const ProductDAO = {
  /**
   * Find a product by ID.
   * @param {string} productId - The product's UUID.
   * @returns {Promise<Object|null>} The product object or null if not found.
   */
  async findById(productId) {
    const result = await query(
      `SELECT p.*, v.business_name AS vendor_name
       FROM products p
       LEFT JOIN vendors v ON v.id = p.vendor_id
       WHERE p.id = $1`,
      [productId]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  },

  /**
   * Find products by vendor ID.
   * @param {string} vendorId - The vendor's UUID.
   * @param {Object} options - Pagination options.
   * @param {number} [options.page=1] - Page number.
   * @param {number} [options.limit=20] - Items per page.
   * @returns {Promise<Object>} {data: [], meta: {total, page, limit, pages}}
   */
  async findByVendorId(vendorId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM products WHERE vendor_id = $1", [vendorId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      `SELECT p.*, v.business_name AS vendor_name
       FROM products p
       LEFT JOIN vendors v ON v.id = p.vendor_id
       WHERE p.vendor_id = $1
       ORDER BY p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [vendorId, limit, offset]
    );

    return {
      data: result.rows,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  },

  /**
   * Search products by keyword.
   * @param {string} keyword - The search keyword.
   * @returns {Promise<Object>} Search results with products array.
   */
  async search(keyword) {
    if (!keyword || keyword.trim().length === 0) {
      return { scope: "empty", products: [], totalReturned: 0 };
    }

    const keywords = keyword.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 2);

    const conditions = " OR ".join(
      "(p.name ILIKE %s OR p.category ILIKE %s OR p.material ILIKE %s)"
    );
    const params = [];
    for (const kw of keywords) {
      params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
    }

    const result = await query(
      `SELECT p.*, v.business_name AS vendor_name
       FROM products p
       LEFT JOIN vendors v ON v.id = p.vendor_id
       WHERE p.status = 'published' AND (${conditions})
       ORDER BY p.stock_quantity DESC, p.name LIMIT 6`,
      params
    );

    const products = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description || "",
      category: row.category || "",
      material: row.material || "",
      price: row.price,
      stockQty: row.stock_quantity || 0,
      stock: row.stock_quantity > 0 ? "In Stock" : "Out of Stock",
      vendor: row.vendor_name || "WoodVerse Vendor",
    }));

    return {
      scope: "results",
      keywords: keywords,
      products,
      totalReturned: result.rows.length,
    };
  },

  /**
   * Create a new product.
   * @param {Object} productData - The product data.
   * @returns {Promise<Object>} The created product object.
   */
  async create(productData) {
    const { vendorId, name, description, category, material, price, stockQuantity } = productData;

    if (!vendorId || !name) {
      throw new Error("vendorId and name are required.");
    }

    const result = await query(
      `INSERT INTO products (vendor_id, name, description, category, material, price, stock_quantity, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'draft')
       RETURNING *`,
      [vendorId, name, description || null, category || null, material || null, price, stockQuantity || 0]
    );

    return result.rows[0];
  },

  /**
   * Update a product.
   * @param {string} productId - The product's UUID.
   * @param {Object} updates - The fields to update.
   * @returns {Promise<Object>} The updated product object.
   */
  async update(productId, updates) {
    const { name, description, price, stockQuantity } = updates;

    const setClauses = [];
    const values = [];
    let valueIdx = 1;

    if (name !== undefined) {
      setClauses.push(`name = $${valueIdx++}`);
      values.push(name);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${valueIdx++}`);
      values.push(description);
    }
    if (price !== undefined) {
      setClauses.push(`price = $${valueIdx++}`);
      values.push(price);
    }
    if (stockQuantity !== undefined) {
      setClauses.push(`stock_quantity = $${valueIdx++}`);
      values.push(stockQuantity);
    }

    if (setClauses.length === 0) {
      throw new Error("No fields to update.");
    }

    setClauses.push(`updated_at = NOW()`);
    values.push(productId);

    const result = await query(
      `UPDATE products SET ${setClauses.join(", ")} WHERE id = $${valueIdx} RETURNING *`,
      values
    );

    return result.rows[0];
  },

  /**
   * Delete a product.
   * @param {string} productId - The product's UUID.
   * @returns {Promise<void>}
   */
  async delete(productId) {
    await query("DELETE FROM products WHERE id = $1", [productId]);
  },
};

export default ProductDAO;