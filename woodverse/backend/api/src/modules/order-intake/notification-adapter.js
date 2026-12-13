/**
 * NotificationAdapter — Socket.IO implementation for order events.
 * Injected into routes, not imported by OrderIntake.
 */

/**
 * Creates a Socket.IO notification adapter.
 * @param {Object} io - Socket.IO server instance
 * @param {Function} query - Database query function
 * @returns {Object} Adapter with notifyOrderPlaced method
 */
export function createSocketIONotificationAdapter(io, query) {
  async function notifyOrderPlaced(event) {
    const { orderId, customerId, vendorId, requiresManufacturing, items } = event;

    const rooms = new Set(['woodverse-notifications']);

    if (customerId) {
      rooms.add(`customer:${customerId}:notifications`);
    }

    if (vendorId) {
      // Get vendor's user ID for vendor-specific notification room
      const vendorUserResult = await query('SELECT user_id FROM vendors WHERE id = $1', [vendorId]);
      const vendorUserId = vendorUserResult.rows[0]?.user_id;
      if (vendorUserId) {
        rooms.add(`vendor:${vendorUserId}:notifications`);
      }
    }

    const notification = {
      id: `notice-${Date.now()}`,
      audience: 'Vendor',
      source: 'WoodVerse API',
      title: requiresManufacturing ? 'Order needs vendor approval' : 'New stock order',
      message: requiresManufacturing
        ? `Order ${orderId} has items that must be manufactured before delivery.`
        : `Order ${orderId} can be fulfilled from stock.`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    for (const room of rooms) {
      if (io?.to) {
        io.to(room).emit('notification:event', notification);
      }
    }
  }

  return {
    notifyOrderPlaced,
  };
}