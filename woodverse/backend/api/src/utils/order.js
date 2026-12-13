
/**
 * Order Domain Logic - Pure functions for order calculation and parsing.
 * Moved from order.service.js to separate business logic from infra concerns.
 */

/**
 * Build a fulfillment plan from raw items and catalog data.
 */
export function buildFulfillmentPlan(items, catalogProducts) {
  return items.map((item) => {
    const product = catalogProducts.find(
      (row) => row.id === item.id || row.name === item.name
    );
    const merged = { ...product, ...item };
    const quantity = Math.max(1, Number(merged.quantity) || 1);
    const available = parseAvailableQuantity(merged);
    const stockType = merged.stockType || (available > 0 ? "in" : "out");
    const manufactureRequired = stockType === "out" || quantity > available;

    return {
      id: merged.id || `item-${Date.now()}`,
      name: merged.name || "Custom product",
      vendor: merged.vendor || "Vendor review required",
      quantity,
      available: Number.isFinite(available) ? available : quantity,
      stock: merged.stock || (manufactureRequired ? "Out of Stock" : "In Stock"),
      decision: manufactureRequired ? "manufacture" : "stock",
      vendorApprovalRequired: manufactureRequired,
      nextStep: manufactureRequired
        ? "Vendor must approve before production tracking starts."
        : "Reserve stock and prepare delivery.",
      reason: manufactureRequired
        ? "Requested quantity is not available in stock."
        : "Requested quantity is available in stock.",
    };
  });
}

/**
 * Parse and validate raw order items from the HTTP request.
 */
export function parseOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: "An order needs at least one item." };
  }
  if (rawItems.length > 50) {
    return { error: "An order cannot contain more than 50 lines." };
  }

  const items = [];
  for (const raw of rawItems) {
    const id = String(raw?.id ?? raw?.productId ?? "").trim().toLowerCase();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return { error: "Each item must reference a product id." };
    }
    const quantity = Number(raw?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return { error: `Quantity for ${id} must be a whole number between 1 and 100.` };
    }
    const existing = items.find((item) => item.id === id);
    if (existing) {
      existing.quantity = Math.min(100, existing.quantity + quantity);
    } else {
      items.push({ id, quantity });
    }
  }

  return { items };
}

/**
 * Parse available quantity from a product/item object.
 */
export function parseAvailableQuantity(item) {
  if (Number.isFinite(Number(item.quantityAvailable))) return Number(item.quantityAvailable);
  const match = String(item.stock || "").match(/\d+/);
  if (match) return Number(match[0]);
  if (item.stockType === "in") return Infinity;
  return 0;
}
