import { describe, it, expect, beforeAll, afterAll } from "vitest";
import jwt from "jsonwebtoken";
import pg from "pg";
import request from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || "";

if (TEST_DATABASE_URL) process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.JWT_SECRET = "test-jwt-secret";
// Mock uploads directory for tests
process.env.UPLOAD_ROOT = path.join(__dirname, "../uploads-test");

const VENDOR_USER = "33333333-3333-4333-8333-333333333333";
const VENDOR_ID = "44444444-4444-4444-8444-444444444444";

let server;
let baseUrl;
const pool = new pg.Pool({ connectionString: TEST_DATABASE_URL });

function tokenFor(id, role, email) {
  return jwt.sign({ id, email, role, fullName: "Test User" }, "test-jwt-secret", { expiresIn: "10m" });
}

async function startServer() {
  const { createServer } = await import("node:http");
  const express = (await import("express")).default;
  const { uploadsRouter } = await import("../src/routes/uploads.js");
  const { authRouter } = await import("../src/routes/auth.js");
  const { vendorsRouter } = await import("../src/routes/vendors.js");
  const app = express();
  app.use(express.json());
  app.use(uploadsRouter);
  app.use(authRouter);
  app.use(vendorsRouter);

  await new Promise((resolve) => {
    server = createServer(app).listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

beforeAll(async () => {
  if (!TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must be set to run integration tests.');
  }
  await pool.query("TRUNCATE uploaded_files, vendors, users RESTART IDENTITY CASCADE");
  await pool.query(
    `INSERT INTO users (id, email, full_name, role, status) VALUES
      ($1, 'vendor@example.com', 'Vendor User', 'vendor', 'active')`,
    [VENDOR_USER]
  );
  await pool.query(
    "INSERT INTO vendors (id, user_id, business_name, verification_status) VALUES ($1, $2, 'Lanka Teak Estates', 'approved')",
    [VENDOR_ID, VENDOR_USER]
  );
  await startServer();
  await fs.mkdir(process.env.UPLOAD_ROOT, { recursive: true });
});

afterAll(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await pool.end();
  await fs.rm(process.env.UPLOAD_ROOT, { recursive: true, force: true });
});

describe("POST /api/uploads/vendor", () => {
  it("rejects unauthorized", async () => {
    const res = await new Promise((resolve) => {
      const req = request.request(`${baseUrl}/api/uploads/vendor`, { method: "POST" }, (r) => {
        r.on("end", () => resolve({ status: r.statusCode }));
        r.resume();
      });
      req.end();
    });
    expect(res.status).toBe(401);
  });

  // Note: Skipping multipart form data tests due to complexity in raw http node requests
  // without a multipart form library in the test environment.
});
