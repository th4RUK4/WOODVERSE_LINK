# Vendor Order Fulfillment Spec

**Status:** In progress  
**Scope:** Customer orders owned by a vendor, from review through fulfillment.

## Goal

Give a vendor a reliable way to advance a real customer order through fulfillment and let the customer see the persisted status. The API and PostgreSQL order row are authoritative. This slice uses the existing order and fulfillment-plan data; it does not add supplier, payment, shipment-provider, or inventory-reservation systems.

## Roles and permissions

- A vendor can list and read only orders belonging to its vendor profile.
- A vendor can advance an eligible order through the transitions below. It cannot cancel an order.
- An admin can inspect all orders and cancel an order; other admin status changes follow the same transition rules.
- A customer can read only their own order and cannot change its status.
- Invalid transitions return HTTP 400; missing orders return 404 and unauthorized access returns 403.

## Status model

| Persisted status | Meaning | Allowed next status |
| --- | --- | --- |
| `vendor_approval` | Out-of-stock/custom items need vendor review | `manufacturing` |
| `processing` | Stock fulfillment is being prepared | `ready_for_delivery` |
| `manufacturing` | Approved work is being made | `ready_for_delivery` |
| `ready_for_delivery` | Vendor has finished preparation | `shipped` |
| `shipped` | Handed to delivery | `completed` |
| `completed` | Fulfillment is complete | none |
| `cancelled` | Cancelled by admin | none |

The server rejects all other transitions. Vendors cannot skip straight to shipment or completion. Existing legacy display labels are accepted only where they map unambiguously to a persisted action.

## Vendor experience

- The order list loads API records, including customer, total, fulfillment plan, and persisted status.
- Each persisted order offers only the next valid action. Demo rows without a database ID cannot trigger an API update.
- After an update, the UI reflects the API response. Failed updates keep the prior state and show an error.
- The customer order view reads the same database status.
- Manufacturing approval may create the existing production-tracking handoff; it must not run for stock-only orders.

## API contract

`PATCH /api/orders/:id/status` accepts `{ "status": "manufacturing" }` (or a supported legacy UI label) and returns `{ "order": <updated order> }`. Authorization is checked against the order's vendor on the server. The request body cannot alter vendor ownership, customer ownership, price, fulfillment plan, or manufacturing requirement.

## Out of scope / follow-up

- Persisting vendor production work orders (the current production board uses local demo storage).
- Atomic stock reservation/decrement, supplier purchase orders, payment, carrier integration, and delivery estimates.
- Real-time push notifications and status-history/audit records.
- Converting all vendor/supplier/admin dashboard mock data to database-backed workflows.

## Acceptance criteria

1. Vendor sees only its own real orders and gets no fabricated orders when the API is reachable.
2. Server authorizes every status update and enforces the status transition table.
3. Vendor UI presents the next valid action, submits it, and displays the API-confirmed status.
4. Customer reads the updated status from the same order record.
5. Demo-only orders cannot be mistaken for persisted customer orders or updated as if they were real.
