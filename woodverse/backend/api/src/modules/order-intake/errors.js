/**
 * Domain errors for OrderIntake module.
 * Thrown by the module and mapped to HTTP responses in the route layer.
 */

export class OrderIntakeError extends Error {
  constructor(message, code, statusCode = 400) {
    super(message);
    this.name = 'OrderIntakeError';
    this.code = code;
    this.statusCode = statusCode;
    this.status = statusCode;
  }
}

export class InsufficientStockError extends OrderIntakeError {
  constructor(productName, available, requested) {
    super(
      `Only ${available} of "${productName}" in stock, ${requested} requested.`,
      'INSUFFICIENT_STOCK',
      409
    );
    this.name = 'InsufficientStockError';
  }
}

export class VendorNotFoundError extends OrderIntakeError {
  constructor(message = 'Vendor profile not found.') {
    super(message, 'VENDOR_NOT_FOUND', 403);
    this.name = 'VendorNotFoundError';
  }
}

export class InvalidItemsError extends OrderIntakeError {
  constructor(message) {
    super(message, 'INVALID_ITEMS', 400);
    this.name = 'InvalidItemsError';
  }
}

export class InvalidOrderStatusError extends OrderIntakeError {
  constructor(message = 'Invalid status value.') {
    super(message, 'INVALID_ORDER_STATUS', 400);
    this.name = 'InvalidOrderStatusError';
  }
}

export class MultiVendorNotSupportedError extends OrderIntakeError {
  constructor(message = 'All items in an order must be from the same vendor.') {
    super(message, 'MULTI_VENDOR_NOT_SUPPORTED', 400);
    this.name = 'MultiVendorNotSupportedError';
  }
}

export class ProductNotFoundError extends OrderIntakeError {
  constructor(productId) {
    super(`Product not found: ${productId}`, 'PRODUCT_NOT_FOUND', 404);
    this.name = 'ProductNotFoundError';
  }
}

export class OrderNotFoundError extends OrderIntakeError {
  constructor(orderId) {
    super(`Order not found: ${orderId}`, 'ORDER_NOT_FOUND', 404);
    this.name = 'OrderNotFoundError';
  }
}

export class UnauthorizedOrderAccessError extends OrderIntakeError {
  constructor(message = 'Not authorized to access this order.') {
    super(message, 'UNAUTHORIZED_ORDER_ACCESS', 403);
    this.name = 'UnauthorizedOrderAccessError';
  }
}