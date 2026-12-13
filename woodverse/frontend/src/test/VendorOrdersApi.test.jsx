import { describe, it, expect, vi, afterEach } from "vitest";
import { loadVendorOrders } from "../pages/vendor/orders";

describe("vendor order API contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads data and preserves pagination metadata", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(
      JSON.stringify({
        data: [{
          id: "aaaaaaaa-1111-4111-8111-111111111111",
          status: "processing",
          total_amount: 256000,
          requires_manufacturing: false,
          fulfillment_plan: [{ name: "Royal Majesty Set", quantity: 1, decision: "stock" }],
          customer_name: "Customer A",
          created_at: "2026-11-25T10:00:00Z",
        }],
        meta: { total: 5, page: 2, limit: 1, pages: 5 },
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    )));

    const result = await loadVendorOrders();

    expect(result.data).toHaveLength(1);
    expect(result.data[0].databaseId).toBe("aaaaaaaa-1111-4111-8111-111111111111");
    expect(result.meta).toEqual({ total: 5, page: 2, limit: 1, pages: 5 });
  });

  it("supports the legacy orders alias", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(
      JSON.stringify({ orders: [] }),
      { status: 200, headers: { "content-type": "application/json" } }
    )));

    const result = await loadVendorOrders();
    expect(result.data).toEqual([]);
  });
});
