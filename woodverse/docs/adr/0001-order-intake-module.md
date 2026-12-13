# ADR-0001: Order Intake Module Deepening

**Status**: Accepted
**Date**: 2026-11-24
**Decision Makers**: Claude Opus 4.5, User

## Context

The current order intake logic is spread across:
- `backend/api/src/routes/orders.js` — HTTP handling, auth, validation
- `backend/api/src/services/order.service.js` — pricing, fulfillment, stock eval, notifications
- `backend/api/src/dao/OrderDAO.js` — SQL CRUD
- `backend/api/src/utils/helpers.js` — `parseOrderItems`, `buildFulfillmentPlan`, pricing constants

**Deletion test**: removing `OrderDAO` would concentrate complexity in service + helpers → DAO is shallow.
**No locality**: pricing change touches 4 files.
**Test friction**: requires Express + Socket.IO + DB.

## Decision

Extract a single **OrderIntake** module at `backend/api/src/modules/order-intake/` with narrow interface: `place(input)`, `get(query)`, `getById(id)`.

- **Pure Business Logic**: Pricing, fulfillment, stock evaluation, and status transitions live behind this seam.
- **Inverted Dependencies**: Caller provides `vendorId` and `catalogProducts`. No internal side effects.
- **Notification Seam**: `NotificationAdapter` interface (starting with `notifyOrderPlaced`) abstracts Socket.IO away.
- **Domain Errors**: Throw specific errors instead of returning status objects.
- **JSDoc Typed**: Formal typedefs for all interface inputs/outputs.

## Consequences

- **Positive**: 
    - 100+ unit test cases for pricing/fulfillment without DB/HTTP.
    - Route tests become trivial (auth + serialization).
    - Clear locality: change a business rule in one file.
    - Improved AI-navigability via single domain entry point.
- **Negative**: Initial refactor effort to move logic from `helpers.js` and `order.service.js`.
- **Risk**: None identified; preserves existing single-vendor constraints.
