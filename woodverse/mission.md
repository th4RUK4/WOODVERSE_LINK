# Mission

WoodVerse is an AI-assisted marketplace and workshop system for furniture, wooden products, gifts, laser-cut files, indoor plants, and custom fabrication.

The product connects four roles — customer, vendor, supplier, and admin — so a purchase can move from catalog to quote, order, stock-or-manufacture decision, and fulfillment without leaving the platform.

## Who it is for

- **Customers** browse a multi-vendor catalog, request quotations, place orders, track production, and ask the assistant about products, orders, and delivery.
- **Vendors** list products, accept orders, decide what is in stock versus what must be made, and coordinate suppliers.
- **Suppliers** supply materials and shipments that vendors need to manufacture.
- **Admins** verify vendors, oversee catalog and orders, and keep the marketplace trustworthy.

## What success looks like

A customer can find a wooden product, understand whether it ships from stock or must be made, place one order with one vendor, and follow that order through pricing, fulfillment, and support. Vendors and suppliers work from the same order record. The assistant answers from live catalog and order data, and the Node API is the only caller of the AI service.

## Principles

- Server-side roles. Permission checks live on the API, not only in the UI.
- One vendor per order. Line items, pricing, and the fulfillment plan stay inside that boundary.
- Explicit status. Orders, products, and vendors move through named states.
- The assistant is a proxy. Browsers never call the AI service directly, and user text is never interpolated into SQL.
- Prototype portals stay labeled as prototypes until they persist to PostgreSQL.

## Current boundary

Customer auth, catalog, orders, quotations, messages, uploads, and AI chat are integrated with the backend. Vendor, supplier, and admin dashboards are prototype UI backed by in-memory data. Payments, live shipments, and computer-vision features are planned, not shipped.
