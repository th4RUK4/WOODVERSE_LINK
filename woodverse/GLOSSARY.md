# WoodVerse Glossary

Domain terms and their precise meanings. Updated as we sharpen concepts during grilling.

---

## Order

A customer's purchase request containing one or more line items, each referencing a product from a single vendor. Has a lifecycle status, pricing breakdown, and fulfillment plan.

**Synonyms**: Purchase, CustomerOrder

---

## FulfillmentPlan

For each line item in an order: the decision (stock vs manufacture), available quantity, vendor approval requirement, and next step.

**Synonyms**: LineItemPlan, StockDecision

---

## Pricing

The calculation of subtotal (sum of line totals), delivery fee, assurance fee, and total for an order.

**Synonyms**: OrderPricing, CheckoutTotals

---

## Session

An authenticated user context comprising an access token (short-lived) and refresh token (long-lived, optional remember-me). Bound to HttpOnly cookies.

**Synonyms**: AuthSession, UserSession

---

## Notification

A domain event delivered to one or more recipients via one or more channels (Socket.IO, email, push, webhook).

**Synonyms**: Event, Alert

---

## Vendor

A business entity that sells products on the platform. Has a verification status (pending/approved/suspended) and a linked user account.

**Synonyms**: Seller, Merchant

---

## Product

A sellable item listed by a vendor. Has category, material, price, stock quantity, and status (draft/published).

**Synonyms**: Item, Listing

---