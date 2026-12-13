import { Router } from "express";
import rateLimit from "express-rate-limit";
import { databaseConfigured, query } from "../db.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import { createUploadMiddleware, saveUploadedFile, deleteUploadedFile, getUploadPath } from "../middleware/upload.js";
import { asyncHandler } from "../utils/helpers.js";
import path from "node:path";

export const uploadsRouter = Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many upload attempts. Try again later." },
});

uploadsRouter.post(
  "/api/uploads/:entityType",
  authenticateToken,
  authorizeRoles("vendor", "supplier", "admin"),
  uploadLimiter,
  (req, res, next) => {
    const uploadType = req.params.entityType === "product" ? "image" : "document";
    return createUploadMiddleware(uploadType)(req, res, next);
  },
  asyncHandler(async (request, response) => {
    const { entityType } = request.params;
    if (!["vendor", "supplier", "product"].includes(entityType)) {
      return response.status(400).json({ error: "Invalid entity type. Must be vendor, supplier, or product" });
    }

    if (!request.file) {
      return response.status(400).json({ error: "No file uploaded" });
    }

    let entityId;
    let canUpload = false;

    if (entityType === "vendor") {
      if (request.user.role === "admin") {
        entityId = request.body.vendorId;
        canUpload = !!entityId;
      } else {
        const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
        const vendor = vendorResult.rows[0];
        if (!vendor) {
          return response.status(403).json({ error: "Vendor profile not found for this account" });
        }
        entityId = vendor.id;
        canUpload = true;
      }
    } else if (entityType === "supplier") {
      if (request.user.role === "admin") {
        entityId = request.body.supplierId;
        canUpload = !!entityId;
      } else {
        const supplierResult = await query("SELECT id FROM users WHERE id = $1 AND role = 'supplier'", [request.user.id]);
        const supplier = supplierResult.rows[0];
        if (!supplier) {
          return response.status(403).json({ error: "Supplier account not found" });
        }
        entityId = supplier.id;
        canUpload = true;
      }
    } else if (entityType === "product") {
      const productId = request.body.productId;
      if (!productId) {
        return response.status(400).json({ error: "productId is required for product uploads" });
      }
      const productResult = await query("SELECT vendor_id FROM products WHERE id = $1", [productId]);
      const product = productResult.rows[0];
      if (!product) {
        return response.status(404).json({ error: "Product not found" });
      }
      if (request.user.role === "admin") {
        canUpload = true;
      } else {
        const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
        const vendor = vendorResult.rows[0];
        if (!vendor || String(vendor.id) !== String(product.vendor_id)) {
          return response.status(403).json({ error: "You can only upload images for your own products" });
        }
        canUpload = true;
      }
      entityId = productId;
    }

    if (!canUpload || !entityId) {
      return response.status(403).json({ error: "Not authorized to upload to this entity" });
    }

    try {
      const fileRecord = await saveUploadedFile(request.file, entityType, entityId, request.user.id);

      const result = await query(
        `INSERT INTO uploaded_files (original_name, stored_name, mime_type, size_bytes, entity_type, entity_id, uploaded_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [fileRecord.originalName, fileRecord.storedName, fileRecord.mimeType, fileRecord.size, entityType, entityId, request.user.id]
      );

      return response.status(201).json({
        file: {
          id: result.rows[0].id,
          originalName: result.rows[0].original_name,
          storedName: result.rows[0].stored_name,
          mimeType: result.rows[0].mime_type,
          size: result.rows[0].size_bytes,
          entityType: result.rows[0].entity_type,
          entityId: result.rows[0].entity_id,
          url: `/api/uploads/${entityType}/${result.rows[0].stored_name}`,
          createdAt: result.rows[0].created_at,
        },
      });
    } catch (error) {
      console.error("Upload error:", error);
      return response.status(500).json({ error: error.message || "Upload failed" });
    }
  })
);

uploadsRouter.delete(
  "/api/uploads/:entityType/:fileId",
  authenticateToken,
  authorizeRoles("vendor", "supplier", "admin"),
  asyncHandler(async (request, response) => {
    const { entityType, fileId } = request.params;

    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    const fileResult = await query("SELECT * FROM uploaded_files WHERE id = $1 AND entity_type = $2", [fileId, entityType]);
    const file = fileResult.rows[0];
    if (!file) {
      return response.status(404).json({ error: "File not found" });
    }

    let canDelete = false;
    if (request.user.role === "admin") {
      canDelete = true;
    } else if (entityType === "vendor") {
      const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
      const vendor = vendorResult.rows[0];
      canDelete = vendor && String(vendor.id) === String(file.entity_id);
    } else if (entityType === "supplier") {
      canDelete = String(request.user.id) === String(file.entity_id);
    } else if (entityType === "product") {
      const productResult = await query("SELECT vendor_id FROM products WHERE id = $1", [file.entity_id]);
      const product = productResult.rows[0];
      if (product) {
        const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
        const vendor = vendorResult.rows[0];
        canDelete = vendor && String(vendor.id) === String(product.vendor_id);
      }
    }

    if (!canDelete) {
      return response.status(403).json({ error: "Not authorized to delete this file" });
    }

    await deleteUploadedFile(file.stored_name, entityType);
    await query("DELETE FROM uploaded_files WHERE id = $1", [fileId]);

    return response.json({ ok: true, message: "File deleted" });
  })
);

uploadsRouter.get(
  "/api/uploads/:entityType/:storedName",
  asyncHandler(async (request, response) => {
    const { entityType, storedName } = request.params;

    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    if (!["vendor", "supplier", "product"].includes(entityType)) {
      return response.status(400).json({ error: "Invalid entity type" });
    }

    const fileResult = await query("SELECT * FROM uploaded_files WHERE stored_name = $1 AND entity_type = $2", [storedName, entityType]);
    const file = fileResult.rows[0];
    if (!file) {
      return response.status(404).json({ error: "File not found" });
    }

    if (entityType === "product") {
      const productResult = await query("SELECT status FROM products WHERE id = $1", [file.entity_id]);
      const product = productResult.rows[0];
      if (!product || product.status !== "published") {
        if (!request.user) {
          return response.status(401).json({ error: "Authentication required" });
        }
        if (request.user.role !== "admin") {
          const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
          const vendor = vendorResult.rows[0];
          if (!vendor || String(vendor.id) !== String(file.entity_id)) {
            const productOwnerResult = await query("SELECT vendor_id FROM products WHERE id = $1", [file.entity_id]);
            const productOwner = productOwnerResult.rows[0];
            if (!productOwner || String(productOwner.vendor_id) !== String(vendor?.id)) {
              return response.status(403).json({ error: "Not authorized to access this file" });
            }
          }
        }
      }
    } else {
      if (!request.user) {
        return response.status(401).json({ error: "Authentication required" });
      }
      if (request.user.role !== "admin") {
        if (entityType === "vendor") {
          const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
          const vendor = vendorResult.rows[0];
          if (!vendor || String(vendor.id) !== String(file.entity_id)) {
            return response.status(403).json({ error: "Not authorized to access this file" });
          }
        } else if (entityType === "supplier") {
          if (String(request.user.id) !== String(file.entity_id)) {
            return response.status(403).json({ error: "Not authorized to access this file" });
          }
        }
      }
    }

    const filePath = getUploadPath(entityType, storedName);
    response.setHeader("Content-Type", file.mime_type);
    response.setHeader("Content-Disposition", `inline; filename="${file.original_name}"`);
    response.sendFile(filePath, (err) => {
      if (err) {
        console.error("File send error:", err);
        if (!response.headersSent) {
          response.status(404).json({ error: "File not found on disk" });
        }
      }
    });
  })
);

uploadsRouter.get(
  "/api/uploads/vendor/me",
  authenticateToken,
  authorizeRoles("vendor", "admin"),
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) return response.status(503).json({ error: "PostgreSQL is not configured." });

    const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
    const vendor = vendorResult.rows[0];
    if (!vendor) {
      return response.json({ files: [], meta: { total: 0, page: 1, limit: 20, pages: 0 } });
    }

    const page = Math.max(1, parseInt(request.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(request.query.limit) || 20));
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM uploaded_files WHERE entity_type = 'vendor' AND entity_id = $1", [vendor.id]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT * FROM uploaded_files WHERE entity_type = 'vendor' AND entity_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [vendor.id, limit, offset]
    );

    const files = result.rows.map((row) => ({
      id: row.id,
      originalName: row.original_name,
      storedName: row.stored_name,
      mimeType: row.mime_type,
      size: row.size_bytes,
      url: `/api/uploads/vendor/${row.stored_name}`,
      createdAt: row.created_at,
    }));

    response.json({ files, meta: { total, page, limit, pages: Math.ceil(total / limit) } });
  })
);

uploadsRouter.get(
  "/api/uploads/supplier/me",
  authenticateToken,
  authorizeRoles("supplier", "admin"),
  asyncHandler(async (request, response) => {
    if (!databaseConfigured) return response.status(503).json({ error: "PostgreSQL is not configured." });

    const page = Math.max(1, parseInt(request.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(request.query.limit) || 20));
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM uploaded_files WHERE entity_type = 'supplier' AND entity_id = $1", [request.user.id]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT * FROM uploaded_files WHERE entity_type = 'supplier' AND entity_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [request.user.id, limit, offset]
    );

    const files = result.rows.map((row) => ({
      id: row.id,
      originalName: row.original_name,
      storedName: row.stored_name,
      mimeType: row.mime_type,
      size: row.size_bytes,
      url: `/api/uploads/supplier/${row.stored_name}`,
      createdAt: row.created_at,
    }));

    response.json({ files, meta: { total, page, limit, pages: Math.ceil(total / limit) } });
  })
);

uploadsRouter.get(
  "/api/uploads/:entityType",
  authenticateToken,
  authorizeRoles("vendor", "supplier", "admin"),
  asyncHandler(async (request, response) => {
    const { entityType } = request.params;

    if (!databaseConfigured) {
      return response.status(503).json({ error: "PostgreSQL is not configured." });
    }

    if (!["vendor", "supplier", "product"].includes(entityType)) {
      return response.status(400).json({ error: "Invalid entity type" });
    }

    let entityId;
    if (entityType === "vendor") {
      if (request.user.role === "admin") {
        entityId = request.query.entityId;
        if (!entityId) return response.status(400).json({ error: "entityId query param required for admin" });
      } else {
        const vendorResult = await query("SELECT id FROM vendors WHERE user_id = $1", [request.user.id]);
        const vendor = vendorResult.rows[0];
        if (!vendor) return response.status(403).json({ error: "Vendor profile not found" });
        entityId = vendor.id;
      }
    } else if (entityType === "supplier") {
      if (request.user.role === "admin") {
        entityId = request.query.entityId;
        if (!entityId) return response.status(400).json({ error: "entityId query param required for admin" });
      } else {
        entityId = request.user.id;
      }
    } else if (entityType === "product") {
      entityId = request.query.entityId;
      if (!entityId) return response.status(400).json({ error: "entityId query param required for products" });
    }

    const page = Math.max(1, parseInt(request.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(request.query.limit) || 20));
    const offset = (page - 1) * limit;

    const countResult = await query("SELECT COUNT(*) FROM uploaded_files WHERE entity_type = $1 AND entity_id = $2", [entityType, entityId]);
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query(
      "SELECT * FROM uploaded_files WHERE entity_type = $1 AND entity_id = $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4",
      [entityType, entityId, limit, offset]
    );

    const files = result.rows.map((row) => ({
      id: row.id,
      originalName: row.original_name,
      storedName: row.stored_name,
      mimeType: row.mime_type,
      size: row.size_bytes,
      url: `/api/uploads/${entityType}/${row.stored_name}`,
      createdAt: row.created_at,
    }));

    response.json({
      files,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  })
);