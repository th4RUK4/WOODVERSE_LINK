# Roadmap

Status as of November 2026. Shipped means the flow talks to the API and PostgreSQL. Prototype means the screen exists and uses in-memory data.

## Now — customer commerce is live

Shipped and integrated:

- Customer sign-in, sessions (HttpOnly access and refresh tokens), and profile.
- Product catalog and product detail.
- Quotations, single-vendor order placement, pricing (subtotal, delivery, assurance), and a fulfillment plan (stock versus manufacture).
- Messages and notification delivery over Socket.IO.
- File uploads.
- AI chat proxied by the API: intent classification, product search, production status, vendor lookup, and order status. The browser does not call the AI service.

Prototype UI only (not persisted):

- Vendor portal: products, inventory, warehouses, customer orders, quotations, production tracking, purchase orders, suppliers, shipments.
- Supplier portal: materials, purchase orders, vendors, shipments, notifications.
- Admin console: approvals, directory, products, categories, orders, payments, settings.

## Next — make the portals real

1. **Vendor persistence.** Products, stock, order actions, and quotations read and write the existing vendor and product APIs instead of seed data.
2. **Supplier persistence.** Materials, purchase orders, and shipments become records a vendor order can depend on.
3. **Admin persistence.** Vendor verification (pending, approved, suspended) and catalog moderation run through the API with server-side role checks.
4. **Order operations.** Vendors update fulfillment status on the same order the customer placed. Production tracking shows that status, not a local mock.
5. **Notifications.** Keep Socket.IO for in-app events, then add the channels the domain already names (email, and later push) behind the notification adapter.

## Later — money, movement, and vision

- **Payments.** Customer payment and refund flows, with admin visibility. Treat card data through a payment provider. Do not store raw card numbers.
- **Shipments.** Delivery addresses and fees already appear in checkout and chat intents. Connect them to real shipment records for vendors and suppliers.
- **Returns.** The assistant already recognizes return and cancellation intents. Back them with an order status transition and an admin review path.
- **Computer vision.** OpenCV and depth models (MiDaS / DPT) stay out of the AI service until there is a concrete upload flow (for example, a custom-furniture photo). Add them as a separate endpoint behind the same API-key proxy.
- **API versioning.** Routes are `/api/*` today. Add `/api/v1` when a client needs a stable contract.

## How to sequence work

Finish one role’s persistence before starting payments. A payment against a mock vendor order cannot be reconciled. Keep the order-intake module (`place`, `get`, `getById`) as the seam for pricing and fulfillment changes. New portal screens should call that module instead of reimplementing totals in the browser.
