import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_ROOT = path.join(__dirname, "..", "..", "..", "uploads");

// Magic bytes for file type validation
const MAGIC_BYTES = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46], // %PDF
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/webp": [0x52, 0x49, 0x46, 0x46], // RIFF (check WEBP at offset 8)
};

const ALLOWED_MIME_TYPES = {
  document: ["application/pdf"],
  image: ["image/jpeg", "image/png", "image/webp"],
};

const MAX_FILE_SIZE = {
  document: 5 * 1024 * 1024, // 5MB
  image: 2 * 1024 * 1024, // 2MB
};

function checkMagicBytes(buffer, mimeType) {
  const expected = MAGIC_BYTES[mimeType];
  if (!expected) return false;
  if (mimeType === "image/webp") {
    // WebP: RIFF....WEBP at offset 8, followed by VP8/VP8L/VP8X chunk
    if (buffer.length < 16) return false;
    if (
      buffer[0] !== 0x52 || // R
      buffer[1] !== 0x49 || // I
      buffer[2] !== 0x46 || // F
      buffer[3] !== 0x46 || // F
      buffer[8] !== 0x57 || // W
      buffer[9] !== 0x45 || // E
      buffer[10] !== 0x42 || // B
      buffer[11] !== 0x50    // P
    ) {
      return false;
    }
    // Check VP8/VP8L/VP8X chunk at offset 12 (4 bytes chunk tag)
    const chunkTag = String.fromCharCode(buffer[12], buffer[13], buffer[14], buffer[15]);
    return chunkTag === "VP8 " || chunkTag === "VP8L" || chunkTag === "VP8X";
  }
  return expected.every((byte, index) => buffer[index] === byte);
}

function sanitizeFilename(filename) {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, ".")
    .substring(0, 255);
}

function generateStoredName(originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const random = crypto.randomBytes(16).toString("hex");
  return `${random}${ext}`;
}

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const uploadType = req.uploadType || "document";
  const allowedTypes = ALLOWED_MIME_TYPES[uploadType] || ALLOWED_MIME_TYPES.document;

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error(`File type ${file.mimetype} not allowed for ${uploadType} uploads`), false);
  }
  cb(null, true);
};

export function createUploadMiddleware(uploadType = "document") {
  return (req, res, next) => {
    req.uploadType = uploadType;
    const upload = multer({
      storage,
      fileFilter,
      limits: {
        fileSize: MAX_FILE_SIZE[uploadType] || MAX_FILE_SIZE.document,
        files: 1,
      },
    }).single("file");

    upload(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          const maxMB = (MAX_FILE_SIZE[uploadType] || MAX_FILE_SIZE.document) / (1024 * 1024);
          return res.status(400).json({ error: `File too large. Maximum size is ${maxMB}MB` });
        }
        if (err.code === "LIMIT_FILE_COUNT") {
          return res.status(400).json({ error: "Only one file allowed per request" });
        }
        return res.status(400).json({ error: err.message });
      }
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  };
}

export async function saveUploadedFile(file, entityType, entityId, uploadedBy) {
  if (!file || !file.buffer) {
    throw new Error("No file provided");
  }

  if (!checkMagicBytes(file.buffer, file.mimetype)) {
    throw new Error("File content does not match declared type");
  }

  const storedName = generateStoredName(file.originalname);
  const uploadDir = path.join(UPLOAD_ROOT, entityType);
  const filePath = path.join(uploadDir, storedName);

  await import("node:fs/promises").then((fs) => fs.mkdir(uploadDir, { recursive: true }));
  await import("node:fs/promises").then((fs) => fs.writeFile(filePath, file.buffer));

  return {
    storedName,
    originalName: sanitizeFilename(file.originalname),
    mimeType: file.mimetype,
    size: file.size,
    entityType,
    entityId,
    uploadedBy,
    filePath,
  };
}

export async function deleteUploadedFile(storedName, entityType) {
  const filePath = path.join(UPLOAD_ROOT, entityType, storedName);
  try {
    await import("node:fs/promises").then((fs) => fs.unlink(filePath));
    return true;
  } catch {
    return false;
  }
}

export function getUploadPath(entityType, storedName) {
  return path.join(UPLOAD_ROOT, entityType, storedName);
}