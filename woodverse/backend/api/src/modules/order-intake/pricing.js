/**
 * PricingEngine — Pure order pricing calculations.
 * No external dependencies. Unit-testable with fixtures.
 */

export const DEFAULT_DELIVERY_FEE = 7500; // LKR cents
export const DEFAULT_ASSURANCE_FEE = 3500; // LKR cents

/**
 * Calculates order pricing from line items and fees.
 * @param {Array<{unitPrice: number, quantity: number}>} lineItems
 * @param {Object} options
 * @param {number} [options.deliveryFee=DEFAULT_DELIVERY_FEE]
 * @param {number} [options.assuranceFee=DEFAULT_ASSURANCE_FEE]
 * @returns {{subtotal: number, delivery: number, assurance: number, total: number}}
 */
export function calculatePricing(lineItems, options = {}) {
  const deliveryFee = options.deliveryFee ?? DEFAULT_DELIVERY_FEE;
  const assuranceFee = options.assuranceFee ?? DEFAULT_ASSURANCE_FEE;

  const subtotal = lineItems.reduce((sum, item) => {
    const lineTotal = Math.round(item.unitPrice * item.quantity * 100) / 100;
    return sum + lineTotal;
  }, 0);

  const hasItems = lineItems.length > 0;
  const delivery = hasItems ? deliveryFee : 0;
  const assurance = hasItems ? assuranceFee : 0;
  const total = Math.round((subtotal + delivery + assurance) * 100) / 100;

  return { subtotal, delivery, assurance, total };
}

/**
 * Builds line items with pricing from fulfillment plan and catalog products.
 * @param {Array<Object>} fulfillmentPlan - Output from FulfillmentPlanner
 * @param {Array<Object>} catalogProducts - Pre-fetched catalog products
 * @returns {Array<{unitPrice: number, quantity: number, productId: string}>}
 */
export function buildLineItems(fulfillmentPlan, catalogProducts) {
  return fulfillmentPlan.map((planItem) => {
    const product = catalogProducts.find(
      (p) => p.id === planItem.id || p.name === planItem.name
    );
    const unitPrice = product ? Number(product.price) : 0;
    return {
      unitPrice,
      quantity: planItem.quantity,
      productId: product ? product.id : planItem.id,
    };
  });
}