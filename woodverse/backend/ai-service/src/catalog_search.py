"""
catalog_search.py
-----------------
Live database queries for the three newly live-connected intents:
  - product_search   → products + vendors table
  - production       → orders table (manufacturing/active orders only)
  - vendor_supplier  → vendors table (approved vendors only)

Security notes
--------------
- All queries are fully parameterised; user message text is NEVER interpolated into SQL.
- Keyword extraction strips stopwords so only meaningful search terms reach ILIKE clauses.
- Results are explicitly shaped before being returned; raw DB rows never leave this module.
- Production queries are always scoped to `customer_id` supplied from the JWT (injected by
  the Node API layer) — a customer can never read another customer's orders.
"""
from __future__ import annotations

import re
from typing import Any

from .config import ORDER_SUMMARY_LIMIT
from .db import DATABASE_CONFIGURED, DatabaseUnavailableError, query
from .order_status import STATUS_METADATA, _format_lkr, _iso, short_reference


# ---------------------------------------------------------------------------
# Shared helpers
# ---------------------------------------------------------------------------

_STOPWORDS = {
    "a", "an", "the", "is", "are", "do", "does", "have", "has",
    "i", "me", "my", "we", "you", "can", "please", "want", "need",
    "find", "search", "show", "get", "give", "tell", "look", "looking",
    "for", "some", "any", "what", "which", "where", "how", "help",
    "woodverse", "product", "products", "item", "items", "buy", "purchase",
    "available", "see", "list", "all", "new", "latest",
}


def _extract_keywords(message: str) -> list[str]:
    """Pull meaningful search tokens from a free-text message."""
    words = re.findall(r"[a-z]+", (message or "").lower())
    return [w for w in words if w not in _STOPWORDS and len(w) > 2]


# ---------------------------------------------------------------------------
# Product search
# ---------------------------------------------------------------------------

_PRODUCT_SELECT = (
    "SELECT p.id, p.name, p.description, p.category, p.material, p.price, "
    "p.stock_quantity, p.status, p.image_url, v.business_name AS vendor_name "
    "FROM products p "
    "LEFT JOIN vendors v ON v.id = p.vendor_id "
)


def _shape_product(row: dict[str, Any]) -> dict[str, Any]:
    qty = int(row.get("stock_quantity") or 0)
    return {
        "id":          str(row.get("id")),
        "name":        str(row.get("name") or ""),
        "category":    str(row.get("category") or ""),
        "material":    str(row.get("material") or ""),
        "price":       _format_lkr(row.get("price")),
        "stockQty":    qty,
        "stock":       "In Stock" if qty > 0 else "Out of Stock",
        "vendor":      str(row.get("vendor_name") or "WoodVerse Vendor"),
        "description": str(row.get("description") or "")[:160],
    }


def search_products(message: str) -> dict[str, Any]:
    """Run a live product search and return structured results.

    Keywords are extracted from the message then matched with ILIKE across
    name, category and material. No user text is ever interpolated into SQL.
    """
    if not DATABASE_CONFIGURED:
        return {"scope": "unavailable", "reason": "database_not_configured", "products": []}

    keywords = _extract_keywords(message)

    try:
        if keywords:
            conditions = " OR ".join(
                "(p.name ILIKE %s OR p.category ILIKE %s OR p.material ILIKE %s)"
                for _ in keywords
            )
            params: list[Any] = []
            for kw in keywords:
                like = f"%{kw}%"
                params += [like, like, like]
            rows = query(
                _PRODUCT_SELECT
                + f"WHERE p.status = 'published' AND ({conditions}) "
                "ORDER BY p.stock_quantity DESC, p.name LIMIT 6",
                params,
            )
        else:
            rows = query(
                _PRODUCT_SELECT
                + "WHERE p.status = 'published' ORDER BY p.stock_quantity DESC, p.name LIMIT 6",
            )

        if not rows:
            return {"scope": "empty", "keywords": keywords, "products": []}

        return {
            "scope":         "results",
            "keywords":      keywords,
            "products":      [_shape_product(r) for r in rows],
            "totalReturned": len(rows),
        }
    except DatabaseUnavailableError as exc:
        return {"scope": "unavailable", "reason": "database_unreachable", "detail": str(exc), "products": []}


# ---------------------------------------------------------------------------
# Production / manufacturing progress  (always scoped to one customer)
# ---------------------------------------------------------------------------

_PRODUCTION_SELECT = (
    "SELECT o.id, o.status, o.requires_manufacturing, o.fulfillment_plan, "
    "o.created_at, o.updated_at, v.business_name AS vendor_name "
    "FROM orders o "
    "LEFT JOIN vendors v ON v.id = o.vendor_id "
)

_ACTIVE_STATUSES = ["vendor_approval", "processing", "manufacturing", "ready_for_delivery"]


def _shape_production(row: dict[str, Any]) -> dict[str, Any]:
    status = str(row.get("status") or "processing")
    meta = STATUS_METADATA.get(status, STATUS_METADATA["processing"])
    plan = row.get("fulfillment_plan") or []
    items = []
    if isinstance(plan, list):
        for entry in plan:
            if isinstance(entry, dict):
                items.append({
                    "name": str(entry.get("name") or "Custom product"),
                    "qty":  int(entry.get("quantity") or 1),
                    "needsManufacture": bool(entry.get("vendorApprovalRequired")),
                })
    return {
        "orderId":              str(row.get("id")),
        "reference":            short_reference(str(row.get("id"))),
        "status":               status,
        "statusLabel":          meta["label"],
        "progress":             meta["progress"],
        "nextStep":             meta["nextStep"],
        "requiresManufacturing": bool(row.get("requires_manufacturing")),
        "vendor":               row.get("vendor_name"),
        "items":                items,
        "placedAt":             _iso(row.get("created_at")),
        "updatedAt":            _iso(row.get("updated_at")),
    }


def search_production(customer_id: str) -> dict[str, Any]:
    """Return in-progress manufacturing orders for a customer.

    Always scoped to `customer_id` from the JWT — a customer can never read
    another customer's production data.
    """
    if not DATABASE_CONFIGURED:
        return {"scope": "unavailable", "reason": "database_not_configured", "orders": []}

    try:
        # Prefer manufacture-flagged active orders first
        rows = query(
            _PRODUCTION_SELECT
            + "WHERE o.customer_id = %s "
            "AND o.status = ANY(%s) "
            "AND o.requires_manufacturing = TRUE "
            "ORDER BY o.created_at DESC LIMIT %s",
            (customer_id, _ACTIVE_STATUSES, ORDER_SUMMARY_LIMIT),
        )
        if not rows:
            # Fall back to any active order (not just manufacture-flagged)
            rows = query(
                _PRODUCTION_SELECT
                + "WHERE o.customer_id = %s "
                "AND o.status = ANY(%s) "
                "ORDER BY o.created_at DESC LIMIT %s",
                (customer_id, _ACTIVE_STATUSES, ORDER_SUMMARY_LIMIT),
            )
        if not rows:
            return {"scope": "empty", "orders": []}
        return {
            "scope":  "results",
            "orders": [_shape_production(r) for r in rows],
        }
    except DatabaseUnavailableError as exc:
        return {"scope": "unavailable", "reason": "database_unreachable", "detail": str(exc), "orders": []}


# ---------------------------------------------------------------------------
# Vendor / supplier info  (approved vendors only)
# ---------------------------------------------------------------------------

_VENDOR_SELECT = (
    "SELECT v.id, v.business_name, v.description, v.verification_status, v.created_at, "
    "COUNT(DISTINCT p.id) AS product_count "
    "FROM vendors v "
    "LEFT JOIN products p ON p.vendor_id = v.id AND p.status = 'published' "
)

_VENDOR_NOISE = {
    "vendor", "vendors", "supplier", "suppliers", "maker", "made",
    "brand", "shop", "store", "company", "who", "about", "from",
}


def _shape_vendor(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id":                 str(row.get("id")),
        "businessName":       str(row.get("business_name") or ""),
        "description":        str(row.get("description") or "")[:200],
        "verified":           row.get("verification_status") == "approved",
        "verificationStatus": str(row.get("verification_status") or "pending"),
        "productCount":       int(row.get("product_count") or 0),
        "joinedAt":           _iso(row.get("created_at")),
    }


def search_vendors(message: str) -> dict[str, Any]:
    """Return approved vendors, optionally filtered by name keyword."""
    if not DATABASE_CONFIGURED:
        return {"scope": "unavailable", "reason": "database_not_configured", "vendors": []}

    keywords = [k for k in _extract_keywords(message) if k not in _VENDOR_NOISE]

    try:
        if keywords:
            conditions = " OR ".join("v.business_name ILIKE %s" for _ in keywords)
            params: list[Any] = [f"%{kw}%" for kw in keywords]
            rows = query(
                _VENDOR_SELECT
                + f"WHERE v.verification_status = 'approved' AND ({conditions}) "
                "GROUP BY v.id ORDER BY product_count DESC LIMIT 5",
                params,
            )
            if not rows:
                # No name match — return all approved vendors
                rows = query(
                    _VENDOR_SELECT
                    + "WHERE v.verification_status = 'approved' "
                    "GROUP BY v.id ORDER BY product_count DESC LIMIT 5",
                )
        else:
            rows = query(
                _VENDOR_SELECT
                + "WHERE v.verification_status = 'approved' "
                "GROUP BY v.id ORDER BY product_count DESC LIMIT 5",
            )

        if not rows:
            return {"scope": "empty", "vendors": []}
        return {
            "scope":   "results",
            "vendors": [_shape_vendor(r) for r in rows],
        }
    except DatabaseUnavailableError as exc:
        return {"scope": "unavailable", "reason": "database_unreachable", "detail": str(exc), "vendors": []}
