"""
main.py — WoodVerse AI Service
-------------------------------
FastAPI application that powers the customer chatbot.

Security model
--------------
1. Every endpoint (except /health with key guard) requires the internal
   AI_SERVICE_API_KEY in the x-api-key header.  The Node API proxy is the
   only authorised caller — browsers never reach this service directly.
2. /health now requires the same API key (FIX: was open, leaked config).
3. actorId / actorRole are injected by the Node API from its JWT and
   validated here as UUIDs before touching any DB query.
4. The context dict is validated against a strict allowlist of safe string
   keys so prompt injection via crafted context objects is impossible.
5. All DB queries in catalog_search and order_status use parameterised SQL.
   No user message text is ever interpolated into a SQL string.

Live DB intents (new)
---------------------
- product_search   → queries products + vendors tables
- production       → queries orders table (active/manufacturing only)
- vendor_supplier  → queries vendors table (approved only)
"""
from __future__ import annotations

import hmac
import os
import re
from contextlib import asynccontextmanager
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security.api_key import APIKeyHeader
from pydantic import BaseModel, Field, field_validator

from .catalog_search import search_products, search_production, search_vendors
from .config import API_KEY, API_KEY_CONFIGURED, API_KEY_NAME, describe as describe_config
from .nlu import ALLOWED_INTENTS, TRAINING_EXAMPLES, classify, get_intent_model, is_confident
from .order_status import load_order_status, normalize_uuid
from .replies import (
    render_order_reply,
    render_product_reply,
    render_production_reply,
    render_vendor_reply,
)


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)


def verify_api_key(api_key: str = Security(api_key_header)) -> str:
    """Reject every request unless the caller presents the configured service key.

    Fails closed: if AI_SERVICE_API_KEY is unset or still a placeholder the
    endpoint returns 503 so the caller knows the config is missing rather than
    guessing the key is wrong.
    """
    if not API_KEY_CONFIGURED:
        raise HTTPException(
            status_code=503,
            detail="AI_SERVICE_API_KEY is not configured on the AI service.",
        )
    if not api_key or not hmac.compare_digest(api_key, API_KEY):
        raise HTTPException(status_code=403, detail="Invalid or missing API key.")
    return api_key


# ---------------------------------------------------------------------------
# Request / response models
# ---------------------------------------------------------------------------

# Allowlist of context keys the browser is permitted to send.
# Any key outside this set is silently stripped before the request is processed.
# This prevents prompt injection via arbitrary context fields.
_SAFE_CONTEXT_KEYS = frozenset({"role", "page", "locale"})
_SAFE_CONTEXT_VALUE_MAX = 64  # characters


class ChatRequest(BaseModel):
    message: str = Field(default="", max_length=1200)
    context: dict[str, Any] = Field(default_factory=dict)
    # Injected by the Node API from its verified JWT. Never trusted from the browser.
    actorId: str | None = None
    actorRole: str | None = None

    @field_validator("context", mode="before")
    @classmethod
    def sanitize_context(cls, v: Any) -> dict[str, str]:
        """
        FIX: Strip every context key not on the safe allowlist and truncate
        values so a crafted context dict can never carry executable content
        into an LLM prompt or log sink.
        """
        if not isinstance(v, dict):
            return {}
        return {
            k: str(v[k])[:_SAFE_CONTEXT_VALUE_MAX]
            for k in v
            if isinstance(k, str) and k in _SAFE_CONTEXT_KEYS
        }


class ChatResponse(BaseModel):
    reply: str
    intent: str
    confidence: float
    suggestions: list[str]
    source: str = "fastapi-scikit-learn"
    # orderData is kept for order_tracking backward compat; new intents use
    # catalogData so the frontend can distinguish the payload shape.
    orderData: dict[str, Any] | None = None
    catalogData: dict[str, Any] | None = None


class StockItem(BaseModel):
    id: str | None = None
    name: str = "Custom product"
    vendor: str = "Vendor review required"
    quantity: int = 1
    stock: str | None = None
    stockType: str | None = None
    quantityAvailable: int | None = None


class StockDecisionRequest(BaseModel):
    items: list[StockItem] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# App lifecycle
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Warm up the offline sklearn model at startup so the first request does
    # not pay the training cost and time out the Node API proxy.
    try:
        get_intent_model()
        print("[ai] intent model ready")
    except Exception as error:  # noqa: BLE001
        print(f"[ai] intent model warmup skipped: {error}")
    yield


app = FastAPI(title="WoodVerse AI Service", version="1.1.0", lifespan=lifespan)

cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:5174,http://localhost:4000",
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Stock decision helpers  (unchanged)
# ---------------------------------------------------------------------------

def _extract_available_quantity(item: StockItem) -> int:
    if item.quantityAvailable is not None:
        return max(0, item.quantityAvailable)
    match = re.search(r"\d+", item.stock or "")
    if match:
        return int(match.group(0))
    if item.stockType == "in":
        return max(item.quantity, 1)
    return 0


def _classify_stock_item(item: StockItem) -> dict[str, Any]:
    quantity = max(1, item.quantity)
    available = _extract_available_quantity(item)
    stock_type = item.stockType or ("in" if available >= quantity else "out")
    manufacture_required = stock_type == "out" or available < quantity
    return {
        "id": item.id,
        "name": item.name,
        "vendor": item.vendor,
        "quantity": quantity,
        "available": available,
        "stock": item.stock or ("In Stock" if available >= quantity else "Out of Stock"),
        "decision": "manufacture" if manufacture_required else "stock",
        "vendorApprovalRequired": manufacture_required,
        "productionTrackingRequired": manufacture_required,
        "nextStep": (
            "Send to vendor approval, then create production work order."
            if manufacture_required
            else "Reserve inventory and create delivery shipment."
        ),
        "reason": (
            "Available stock is lower than customer quantity."
            if manufacture_required
            else "Available stock can cover the customer order."
        ),
    }


# ---------------------------------------------------------------------------
# Canned replies for non-DB intents  (unchanged)
# ---------------------------------------------------------------------------

def _build_reply(intent: str) -> tuple[str, list[str]]:
    replies: dict[str, tuple[str, list[str]]] = {
        "order_tracking": (
            "Open the order page to check status, payment, vendor action, and shipment progress.",
            ["Track order", "Open shipment", "Contact vendor"],
        ),
        "delivery": (
            "Shipping is for product delivery after stock reservation or after production is completed.",
            ["Create shipment", "Check delivery cost", "Update address"],
        ),
        "payment": (
            "Payment can be authorized first and settled after the vendor confirms stock or production readiness.",
            ["Check payment", "Request refund", "Confirm order"],
        ),
        "stock_manufacture": (
            "If stock is unavailable, the system marks manufacture required and waits for vendor approval before production tracking.",
            ["Evaluate stock", "Request vendor approval", "Create work order"],
        ),
        "realtime_chat": (
            "Use the messages page to contact a vendor or supplier directly. Support is also available from the Help section.",
            ["Open messages", "Contact support", "Track order"],
        ),
        "returns": (
            "Open your order details and contact support to request a cancellation, return, or refund. "
            "For damaged furniture, include photos and the order number.",
            ["Open order", "Request refund", "Contact support"],
        ),
        "account": (
            "Use the login page to choose Customer, Vendor, or Supplier. Customer accounts open the marketplace; "
            "vendor and supplier accounts require verification before full portal access.",
            ["Open login", "Reset password", "Update profile"],
        ),
    }
    return replies.get(
        intent,
        (
            "I can help with product search, delivery, payment, order tracking, vendor information, "
            "production progress, and returns.",
            ["Search products", "Track order", "Check production", "Contact support"],
        ),
    )


def _fallback_reply(message: str) -> tuple[str, list[str]]:
    """Keyword fallback when NLU confidence is too low."""
    text = message.lower()
    if any(w in text for w in ("hello", "hi", "hey", "good morning", "good evening")):
        return (
            "Hello! I can help with WoodVerse products, orders, delivery, payments, "
            "production, returns, and account support.",
            ["Search products", "Track order", "Contact support"],
        )
    if any(w in text for w in ("price", "cost", "cheap", "expensive", "budget")):
        return (
            "Product prices are shown on each product page. Open the marketplace to compare "
            "furniture, materials, and available vendors.",
            ["Browse products", "Find teak furniture", "Contact support"],
        )
    if any(w in text for w in ("custom", "size", "design", "made to order")):
        return (
            "Custom furniture can be reviewed by a vendor. The vendor confirms the quotation, "
            "stock or manufacturing requirement, and delivery estimate before production begins.",
            ["Contact vendor", "Check production", "Track order"],
        )
    if any(w in text for w in ("late", "where", "track", "tracking", "arrived", "shipment")):
        return (
            "Open your order details to see the latest vendor, production, shipment, and delivery status. "
            "Contact support if the promised date has passed.",
            ["Track order", "Open shipment", "Contact support"],
        )
    if any(w in text for w in ("refund", "return", "cancel", "damaged")):
        return (
            "Open the order details and request a return, cancellation, or refund. "
            "Include the order number and photos if the item arrived damaged.",
            ["Open order", "Request refund", "Contact support"],
        )
    if any(w in text for w in ("stock", "available", "manufacture", "make", "production")):
        return (
            "WoodVerse checks available stock first. If the quantity is unavailable, "
            "the order waits for vendor approval before production tracking starts.",
            ["Check stock", "Check production", "Track order"],
        )
    if any(w in text for w in ("pay", "payment", "card", "bank")):
        return (
            "WoodVerse supports card, bank transfer, and deposit options. "
            "Payment readiness is confirmed before the order moves to fulfillment.",
            ["Check payment", "Confirm order", "Contact support"],
        )
    return (
        "I can help with WoodVerse products, stock, manufacturing, vendor approval, order tracking, "
        "delivery, payments, returns, and account support. Please ask about one of these topics.",
        ["Search products", "Track order", "Check stock", "Contact support"],
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/health", dependencies=[Depends(verify_api_key)])
def health() -> dict[str, Any]:
    """
    FIX: Health endpoint now requires the API key.
    Previously it was open and leaked whether the DB, LLM and API key were
    configured — useful info for an attacker probing the service.
    """
    return {
        "ok": True,
        "service": "woodverse-ai-service",
        "version": "1.1.0",
        "liveIntents": ["order_tracking", "product_search", "production", "vendor_supplier"],
    }


@app.post("/ai/chat", response_model=ChatResponse, dependencies=[Depends(verify_api_key)])
def chat(request: ChatRequest) -> ChatResponse:
    """
    Route a customer message to an intent and return a reply.

    DB-live intents:
      order_tracking  — orders + vendors table, scoped to actorId
      product_search  — products + vendors table (published only)
      production      — orders table (active/manufacturing, scoped to actorId)
      vendor_supplier — vendors table (approved only)

    All other intents return canned text; no DB query is issued.

    Security:
    - actorId comes from the JWT injected by the Node API, never the browser.
    - context is sanitized by ChatRequest.sanitize_context() before use.
    - All DB queries are fully parameterised.
    """
    nlu = classify(request.message)

    # ── Low-confidence: keyword fallback ──────────────────────────────────
    if not is_confident(nlu):
        reply, suggestions = _fallback_reply(request.message)
        return ChatResponse(
            reply=reply,
            intent=nlu.intent,
            confidence=nlu.confidence,
            suggestions=suggestions,
            source=f"{nlu.source}+keyword-fallback",
        )

    intent = nlu.intent

    # ── order_tracking: original live DB path ─────────────────────────────
    if intent == "order_tracking":
        customer_id = normalize_uuid(request.actorId)
        if not customer_id:
            return ChatResponse(
                reply="Sign in to your account and I can read the live status of your orders.",
                intent=intent,
                confidence=nlu.confidence,
                suggestions=["Sign in", "Contact support"],
                source=nlu.source,
            )
        order_result = load_order_status(
            customer_id=customer_id,
            order_reference=nlu.order_reference,
            message=request.message,
        )
        reply, suggestions = render_order_reply(order_result)
        return ChatResponse(
            reply=reply,
            intent=intent,
            confidence=nlu.confidence,
            suggestions=suggestions,
            source=nlu.source,
            orderData=order_result,
        )

    # ── product_search: live catalog query ────────────────────────────────
    if intent == "product_search":
        result = search_products(request.message)
        reply, suggestions = render_product_reply(result)
        return ChatResponse(
            reply=reply,
            intent=intent,
            confidence=nlu.confidence,
            suggestions=suggestions,
            source=nlu.source,
            catalogData=result,
        )

    # ── production: live manufacturing progress ───────────────────────────
    if intent == "production":
        customer_id = normalize_uuid(request.actorId)
        if not customer_id:
            return ChatResponse(
                reply="Sign in to your account and I can show your live production and manufacturing progress.",
                intent=intent,
                confidence=nlu.confidence,
                suggestions=["Sign in", "Contact support"],
                source=nlu.source,
            )
        result = search_production(customer_id)
        reply, suggestions = render_production_reply(result)
        return ChatResponse(
            reply=reply,
            intent=intent,
            confidence=nlu.confidence,
            suggestions=suggestions,
            source=nlu.source,
            catalogData=result,
        )

    # ── vendor_supplier: live vendor info ─────────────────────────────────
    if intent == "vendor_supplier":
        result = search_vendors(request.message)
        reply, suggestions = render_vendor_reply(result)
        return ChatResponse(
            reply=reply,
            intent=intent,
            confidence=nlu.confidence,
            suggestions=suggestions,
            source=nlu.source,
            catalogData=result,
        )

    # ── All other intents: canned reply ───────────────────────────────────
    reply, suggestions = _build_reply(intent)
    return ChatResponse(
        reply=reply,
        intent=intent,
        confidence=nlu.confidence,
        suggestions=suggestions,
        source=nlu.source,
    )


@app.post("/ai/stock-decision", dependencies=[Depends(verify_api_key)])
def stock_decision(request: StockDecisionRequest) -> dict[str, Any]:
    decisions = [_classify_stock_item(item) for item in request.items]
    return {
        "requiresVendorApproval": any(d["vendorApprovalRequired"] for d in decisions),
        "productionTrackingRequired": any(d["productionTrackingRequired"] for d in decisions),
        "fulfillmentPlan": decisions,
        "source": "fastapi-scikit-learn",
    }
