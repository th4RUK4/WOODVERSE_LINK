import { getStoredList, saveStoredList } from "./storage";

export const wishlistStorageKey = "woodverse-wishlist";
export const restockAlertsStorageKey = "woodverse-restock-alerts";

// Saved products are stored as a small reference rather than the whole catalog entry, so
// a price change in the catalog does not leave a stale wishlist row behind.
function toProductRef(product) {
  return {
    id: product.id,
    name: product.name,
    vendor: product.vendor,
    price: product.price,
    image: product.image,
    crop: product.crop,
    generated: product.generated,
  };
}

// Adds the reference when it is missing and removes it when it is present. Returns
// whether the product is in the list after the toggle.
function matchesProduct(storedItem, product) {
  return storedItem.id === product.id || storedItem.id === product.slugId;
}

function toggleStoredProduct(storageKey, product) {
  const items = getStoredList(storageKey);
  const exists = items.some((item) => matchesProduct(item, product));
  const next = exists
    ? items.filter((item) => !matchesProduct(item, product))
    : [toProductRef(product), ...items];
  saveStoredList(storageKey, next);
  return !exists;
}

export function getWishlist() {
  return getStoredList(wishlistStorageKey);
}

export function isWishlisted(productId, slugId) {
  const items = getStoredList(wishlistStorageKey);
  return items.some((item) => item.id === productId || (slugId && item.id === slugId));
}

export function toggleWishlist(product) {
  return toggleStoredProduct(wishlistStorageKey, product);
}

export function getRestockAlerts() {
  return getStoredList(restockAlertsStorageKey);
}

export function isRestockAlerted(productId, slugId) {
  const items = getStoredList(restockAlertsStorageKey);
  return items.some((item) => item.id === productId || (slugId && item.id === slugId));
}

export function toggleRestockAlert(product) {
  return toggleStoredProduct(restockAlertsStorageKey, product);
}
