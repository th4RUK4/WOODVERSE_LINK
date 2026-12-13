"""
replies.py
----------
Pure render functions — no I/O, no imports from outside this package except typing.
Every function accepts a structured result dict (already read from the DB by its
respective query module) and returns (reply_text, suggestions_list).
"""
from __future__ import annotations

from typing import Any


TRACKING_SUGGESTIONS = [
    "Where is my order now?",
    "When will it be delivered?",
    "How do I contact the vendor?",
]


# ---------------------------------------------------------------------------
# Order tracking replies  (original — unchanged)
# ---------------------------------------------------------------------------

def _line(order: dict[str, Any]) -> str:
    parts = [f"{order['reference']} - {order['statusLabel']}"]
    if order.get("itemSummary") and order["itemSummary"] != "No line items recorded yet.":
        parts.append(order["itemSummary"])
    parts.append(f"total {order['totalAmount']}")
    if order.get("vendorName"):
        parts.append(f"vendor {order['vendorName']}")
    return " | ".join(parts)


def _detail(order: dict[str, Any]) -> list[str]:
    lines = [
        f"Order {order['reference']} is currently {order['statusLabel'].lower()}.",
        f"Items: {order['itemSummary']}.",
        f"Total: {order['totalAmount']}.",
    ]
    if order.get("vendorName"):
        lines.append(f"Vendor: {order['vendorName']}.")
    if order.get("placedAt"):
        lines.append(f"Placed on {order['placedAt'][:10]}.")
    lines.append(order["nextStep"])
    return lines


def render_order_reply(result: dict[str, Any]) -> tuple[str, list[str]]:
    """Render a reply using only values read from the orders table."""
    scope = result.get("scope")

    if scope == "unavailable":
        reason = result.get("reason")
        if reason == "database_not_configured":
            reply = (
                "I can look up order status once the database connection is available. "
                "The order service is not configured right now — please open your order "
                "page directly or contact support for an immediate answer."
            )
        elif reason == "invalid_reference":
            reply = (
                "That does not look like a valid order reference. Order references look like "
                "\"order a7e2750f-95d0-474d-80c3-4479012c2b18\". Send the reference again and I will check it."
            )
        else:
            reply = (
                "I could not reach the order database just now. Please try again in a moment, "
                "or contact support if you need a status immediately."
            )
        return reply, ["Try again", "Contact support"]

    if scope == "empty":
        return (
            "I do not find any orders on your account yet. Once you place an order I can track "
            "its status, vendor approval, manufacturing progress and delivery here.",
            ["Browse products", "Contact support"],
        )

    if scope == "not_found":
        return (
            f"I could not find order {result.get('reference')} on your account. It may belong to a "
            "different account, or the reference may be mistyped. Only orders placed with this account "
            "can be looked up.",
            ["Show my recent orders", "Contact support"],
        )

    order = result.get("order") or {}
    if not order:
        return (
            "I could not read that order just now. Please try again in a moment.",
            ["Try again", "Contact support"],
        )

    if scope == "single" or result.get("resolvedFrom") == "latest_order":
        reply = "\n".join(_detail(order))
        if result.get("totalCount", 1) > 1:
            reply += f"\nYou have {result['totalCount']} orders on this account."
        return reply, TRACKING_SUGGESTIONS

    orders = result.get("orders") or []
    if len(orders) == 1:
        reply = "\n".join(_detail(orders[0]))
        return reply, TRACKING_SUGGESTIONS

    listing = "\n".join(f"- {_line(item)}" for item in orders)
    remaining = result.get("totalCount", len(orders)) - len(orders)
    footer = f"\nShowing your {len(orders)} most recent orders." + (
        f" {remaining} older order(s) are not listed." if remaining > 0 else ""
    )
    reply = (
        f"Here are your recent orders:\n{listing}{footer}\n"
        "Ask about a specific order reference for full detail."
    )
    return reply, TRACKING_SUGGESTIONS + ["Where is my order now?"]


# ---------------------------------------------------------------------------
# Product search replies
# ---------------------------------------------------------------------------

def render_product_reply(result: dict[str, Any]) -> tuple[str, list[str]]:
    """Render a reply from a live product search result."""
    scope = result.get("scope")

    if scope == "unavailable":
        reason = result.get("reason")
        if reason == "database_not_configured":
            reply = (
                "Live product search is not available right now. "
                "Browse the full catalog at the Shop page to find furniture, gifts, and timber products."
            )
        else:
            reply = (
                "I could not reach the product catalog just now. "
                "Try the Shop page to browse all available products."
            )
        return reply, ["Browse products", "Contact support"]

    if scope == "empty":
        kws = result.get("keywords") or []
        term = " ".join(kws) if kws else "that"
        return (
            f"I did not find any published products matching \"{term}\". "
            "Try a different keyword, or browse the full catalog from the Shop page.",
            ["Browse all products", "Find teak furniture", "Find gift products"],
        )

    products = result.get("products") or []
    if not products:
        return "No products found right now.", ["Browse products"]

    lines = []
    for p in products:
        stock_tag = "✓ In Stock" if p["stockQty"] > 0 else "✗ Out of Stock"
        lines.append(f"- {p['name']} | {p['price']} | {stock_tag} | {p['vendor']}")
        if p.get("description"):
            lines.append(f"  {p['description']}")

    reply = f"Here are {len(products)} matching products from the live catalog:\n" + "\n".join(lines)
    kws = result.get("keywords") or []
    if kws:
        reply += f"\n\nSearch terms used: {', '.join(kws)}."
    reply += "\nOpen a product page for full details, vendor info, and stock status."

    return reply, ["Find teak furniture", "Check stock", "Browse all products", "Track my order"]


# ---------------------------------------------------------------------------
# Production / manufacturing replies
# ---------------------------------------------------------------------------

def render_production_reply(result: dict[str, Any]) -> tuple[str, list[str]]:
    """Render a reply from a live production status query."""
    scope = result.get("scope")

    if scope == "unavailable":
        reason = result.get("reason")
        if reason == "database_not_configured":
            reply = (
                "Live production tracking is not available right now. "
                "Open the Orders page to see manufacturing progress and vendor status."
            )
        else:
            reply = (
                "I could not reach the production database just now. "
                "Open the Orders page directly to see your manufacturing status."
            )
        return reply, ["Open orders", "Contact support"]

    if scope == "empty":
        return (
            "I do not see any active manufacturing or pending orders on your account right now. "
            "If you have placed an order that requires production, it will appear here once "
            "the vendor approves it.",
            ["Track my order", "Browse products", "Contact support"],
        )

    orders = result.get("orders") or []
    if not orders:
        return "No active production orders found right now.", ["Track my order"]

    lines = []
    for o in orders:
        bar = "█" * (o["progress"] // 10) + "░" * (10 - o["progress"] // 10)
        vendor = f" | {o['vendor']}" if o.get("vendor") else ""
        lines.append(f"- {o['reference']} [{bar}] {o['progress']}% — {o['statusLabel']}{vendor}")
        lines.append(f"  Next: {o['nextStep']}")
        if o.get("items"):
            item_text = ", ".join(f"{it['name']} x{it['qty']}" for it in o["items"])
            lines.append(f"  Items: {item_text}")

    intro = (
        f"You have {len(orders)} active order(s) in progress:\n"
        if len(orders) > 1
        else "Your active production order:\n"
    )
    reply = intro + "\n".join(lines)
    return reply, ["Track my order", "Where is my order now?", "Contact vendor", "Browse products"]


# ---------------------------------------------------------------------------
# Vendor / supplier replies
# ---------------------------------------------------------------------------

def render_vendor_reply(result: dict[str, Any]) -> tuple[str, list[str]]:
    """Render a reply from a live vendor search result."""
    scope = result.get("scope")

    if scope == "unavailable":
        reason = result.get("reason")
        if reason == "database_not_configured":
            reply = (
                "Vendor information is not available right now. "
                "Browse the product pages to see vendor details and verification status."
            )
        else:
            reply = (
                "I could not reach the vendor database just now. "
                "Browse product pages to see which vendor made each item."
            )
        return reply, ["Browse products", "Contact support"]

    if scope == "empty":
        return (
            "I did not find any verified vendors matching that name. "
            "All products on WoodVerse are listed with their verified vendor.",
            ["Browse all products", "Contact support"],
        )

    vendors = result.get("vendors") or []
    if not vendors:
        return "No vendors found right now.", ["Browse products"]

    lines = []
    for v in vendors:
        verified_tag = "✓ Verified" if v["verified"] else "⏳ Pending verification"
        products_text = (
            f"{v['productCount']} published product(s)"
            if v["productCount"]
            else "no published products yet"
        )
        lines.append(f"- {v['businessName']} | {verified_tag} | {products_text}")
        if v.get("description"):
            lines.append(f"  {v['description']}")

    reply = (
        f"Here are {len(vendors)} WoodVerse vendor(s) from the live database:\n"
        + "\n".join(lines)
        + "\nOnly verified vendors can list products on WoodVerse."
    )
    return reply, ["Browse products", "Find teak furniture", "Check production", "Contact support"]
