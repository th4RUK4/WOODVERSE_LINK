import dotenv from "dotenv";
dotenv.config();

const config = {
  // Server configuration
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || "development",

  // Database configuration
  DATABASE_URL: process.env.DATABASE_URL || "",
  DB_SSL: process.env.DB_SSL === "true",
  DB_POOL_SIZE: Number(process.env.DB_POOL_SIZE || 5),

  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRY: process.env.JWT_EXPIRY || "7d",
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || undefined,
  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY || "1d",

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX || 20),

  // AI Service configuration
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:8000",
  AI_SERVICE_API_KEY: process.env.AI_SERVICE_API_KEY || "",
  AI_SERVICE_TIMEOUT_MS: Number(process.env.AI_SERVICE_TIMEOUT_MS || 8000),

  // File upload configuration
  MAX_UPLOAD_DOCUMENT_SIZE: Number(process.env.MAX_UPLOAD_DOCUMENT_SIZE || 5 * 1024 * 1024),
  MAX_UPLOAD_IMAGE_SIZE: Number(process.env.MAX_UPLOAD_IMAGE_SIZE || 2 * 1024 * 1024),

  // Allowed file types (MIME)
  ALLOWED_DOCUMENT_MIME_TYPES: ["application/pdf"],
  ALLOWED_IMAGE_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"],

  // CORS configuration
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:5174,http://localhost:4000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  // Frontend URLs
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  // LLM configuration (moved from ai-service config for backend access)
  LLM_API_KEY: process.env.AI_LLM_API_KEY || "",
  LLM_BASE_URL: process.env.AI_LLM_BASE_URL || "https://api.openai.com/v1",
  LLM_MODEL: process.env.AI_LLM_MODEL || "gpt-4o-mini",
  LLM_TIMEOUT_SECONDS: Number(process.env.AI_LLM_TIMEOUT_SECONDS || 8),
  LLM_MAX_TOKENS: Number(process.env.AI_LLM_MAX_TOKENS || 200),

  // Order summary limits
  ORDER_SUMMARY_LIMIT: Number(process.env.AI_ORDER_SUMMARY_LIMIT || 5),
};

export default config;
export { config };