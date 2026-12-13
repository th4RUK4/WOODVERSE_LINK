/**
 * FulfillmentPlanner — Pure stock evaluation and fulfillment decisions.
 * No external dependencies. Unit-testable with fixtures.
 */

const MAX_QUANTITY_PER_LINE = 100;
const MAX_LINES = 50;

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Parses and validates order items from raw input.
 * @param {Array<{id?: string, productId?: string, quantity: number}>} rawItems
 * @returns {{items: Array<{id: string, quantity: number}>}}
 */
export function parseOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('An order needs at least one item.');
  }
  if (rawItems.length > MAX_LINES) {
    throw new Error(`An order cannot contain more than ${MAX_LINES} lines.`);
  }

  const items = [];
  for (const raw of rawItems) {
    const id = String(raw?.id ?? raw?.productId ?? '').trim().toLowerCase();
    if (!uuidPattern.test(id)) {
      throw new Error('Each item must reference a valid product id.');
    }
    const quantity = Number(raw?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_LINE) {
      throw new Error(`Quantity for ${id} must be a whole number between 1 and ${MAX_QUANTITY_PER_LINE}.`);
    }
    const existing = items.find((item) => item.id === id);
    if (existing) {
      existing.quantity = Math.min(MAX_QUANTITY_PER_LINE, existing.quantity + quantity);
    } else {
      items.push({ id, quantity });
    }
  }
  return { items };
}

/**
 * Extracts available quantity from a product/catalog item.
 * @param {Object} item
 * @returns {number}
 */
export function parseAvailableQuantity(item) {
  if (Number.isFinite(Number(item.quantityAvailable))) return Number(item.quantityAvailable);
  if (Number.isFinite(Number(item.stock_quantity))) return Number(item.stock_quantity);
  const match = String(item.stock || '').match(/\d+/);
  if (match) return Number(match[0]);
  if (item.stockType === 'in') return Number.POSITIVE_INFINITY;
  return 0;
}

/**
 * Builds a fulfillment plan for the given items against catalog products.
 * @param {Array<{id: string, quantity: number}>} items - Parsed items from parseOrderItems
 * @param {Array<Object>} catalogProducts - Pre-fetched catalog products
 * @returns {Array<Object>} Fulfillment plan entries
 */
export function buildFulfillmentPlan(items, catalogProducts) {
  return items.map((item) => {
    const product = catalogProducts.find((row) => row.id === item.id || row.name === item.name);
    const merged = { ...product, ...item };
    const quantity = Math.max(1, Number(merged.quantity) || 1);
    const available = parseAvailableQuantity(merged);
    const stockType = merged.stockType || (available > 0 ? 'in' : 'out');
    const manufactureRequired = stockType === 'out' || quantity > available;

    return {
      id: merged.id || `item-${Date.now()}`,
      name: merged.name || 'Custom product',
      vendor: merged.vendor || 'Vendor review required',
      quantity,
      available: Number.isFinite(available) ? available : quantity,
      stock: merged.stock || (manufactureRequired ? 'Out of Stock' : 'In Stock'),
      decision: manufactureRequired ? 'manufacture' : 'stock',
      vendorApprovalRequired: manufactureRequired,
      nextStep: manufactureRequired
        ? 'Vendor must approve before production tracking starts.'
        : 'Reserve stock and prepare delivery.',
      reason: manufactureRequired
        ? `Requested quantity is not available in stock.`
        : `Requested quantity is available in stock.`,
    };
  });
}