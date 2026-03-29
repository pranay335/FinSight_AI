"""
Deterministic Intent Detection + Single-API Routing Engine.

This module does not generate user answers. It only maps:
intent -> data requirement -> one best API
and suggests additional APIs (without executing them).
"""

from __future__ import annotations

import re


API_DEFINITIONS = {
    "twelve_data_tool": {
        "description": "Real-time market prices, quotes, and OHLCV",
        "output_type": "numerical",
    },
    "marketaux_tool": {
        "description": "Financial news and sentiment",
        "output_type": "textual/event",
    },
    "fmp_tool": {
        "description": "Fundamentals, ratios, profiles, financial analytics",
        "output_type": "analytics/insights",
    },
    "finnhub_tool": {
        "description": "Market news and supplemental quote feed",
        "output_type": "mixed",
    },
}


INTENT_KEYWORDS = {
    "PRICE": [
        "price", "quote", "value", "trading at", "stock price", "cmp",
        "intraday", "open", "high", "low", "close", "gainers", "losers",
    ],
    "NEWS": [
        "news", "latest update", "announcement", "headline", "event", "sentiment",
        "breaking", "what happened",
    ],
    "ANALYTICS": [
        "analysis", "analyze", "trend", "forecast", "should i", "best", "compare",
        "business model", "fundamental", "ratio", "valuation", "insight",
    ],
    "LOOKUP": [
        "who is", "what is", "about", "tell me about", "company", "profile", "details",
    ],
}


def _extract_entity(query: str) -> str:
    """Best-effort entity extraction from natural language query."""
    q = query.strip()

    ticker_match = re.findall(r"\b[A-Z]{2,10}(?:\.[A-Z]{1,4})?\b", q)
    if ticker_match:
        return ticker_match[0]

    company_match = re.findall(r"\b(?:about|for|of)\s+([A-Za-z][A-Za-z0-9\-\.& ]{1,40})", q, flags=re.IGNORECASE)
    if company_match:
        return company_match[0].strip().split(" ")[0]

    words = [w for w in re.findall(r"[A-Za-z][A-Za-z0-9\-\.]{1,20}", q)]
    stop = {
        "what", "is", "the", "a", "an", "to", "in", "for", "and", "or", "of", "on",
        "stock", "share", "price", "news", "latest", "today", "about", "tell", "me",
    }
    for w in words:
        if w.lower() not in stop:
            return w

    return ""


def _intent_scores(query: str) -> dict[str, float]:
    q = query.lower()
    scores = {"PRICE": 0.0, "NEWS": 0.0, "ANALYTICS": 0.0, "LOOKUP": 0.0}

    for intent, kws in INTENT_KEYWORDS.items():
        for kw in kws:
            if kw in q:
                scores[intent] += 1.0

    # Strong semantic boosts
    if "should i" in q or "best" in q:
        scores["ANALYTICS"] += 1.5
    if "latest" in q or "today" in q or "now" in q:
        scores["NEWS"] += 0.5
        scores["PRICE"] += 0.5

    return scores


def _first_intent_mention(query: str, intents: list[str]) -> str | None:
    q = query.lower()
    best = None
    best_idx = 10**9
    for intent in intents:
        kws = INTENT_KEYWORDS[intent]
        idxs = [q.find(kw) for kw in kws if q.find(kw) >= 0]
        if idxs:
            idx = min(idxs)
            if idx < best_idx:
                best_idx = idx
                best = intent
    return best


def _select_api_for_intent(primary_intent: str, query: str, entity: str) -> tuple[str, dict]:
    q = query.lower()
    if primary_intent == "PRICE":
        if "gainers" in q:
            return "twelve_data_tool", {"query": "top gainers NSE"}
        if "losers" in q:
            return "twelve_data_tool", {"query": "top losers NSE"}
        sym = entity.upper() if entity else "RELIANCE"
        return "twelve_data_tool", {"query": f"quote {sym} NSE"}

    if primary_intent == "NEWS":
        target = entity if entity else "market"
        return "marketaux_tool", {"query": f"news {target}"}

    if primary_intent == "ANALYTICS":
        sym = entity.upper() if entity else "RELIANCE.NS"
        if any(k in q for k in ["ratio", "valuation", "fundamental"]):
            return "fmp_tool", {"query": f"ratios {sym}"}
        return "fmp_tool", {"query": f"profile {sym}"}

    # LOOKUP
    sym = entity.upper() if entity else "RELIANCE.NS"
    return "fmp_tool", {"query": f"profile {sym}"}


def route_intent_to_api(user_input: str) -> dict:
    """Return strict JSON-compatible routing decision with single selected API."""
    query = (user_input or "").strip()
    if not query:
        return {
            "intent_analysis": {
                "primary_intent": "",
                "secondary_intents": [],
                "hidden_intent": "",
                "confidence": 0.0,
            },
            "data_requirement": "",
            "selected_api": {
                "api_name": "",
                "reason": "No query text provided.",
                "confidence": 0.0,
                "parameters": {},
            },
            "additional_suggestions": [],
            "notes": "Please provide a query.",
        }

    scores = _intent_scores(query)
    sorted_intents = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    top_intent, top_score = sorted_intents[0]

    if top_score <= 0:
        return {
            "intent_analysis": {
                "primary_intent": "",
                "secondary_intents": [],
                "hidden_intent": "clarification_required",
                "confidence": 0.2,
            },
            "data_requirement": "unclear",
            "selected_api": {
                "api_name": "",
                "reason": "No clear intent detected from query semantics.",
                "confidence": 0.2,
                "parameters": {},
            },
            "additional_suggestions": [],
            "notes": "No suitable API until query is clarified.",
        }

    # Priority resolution: first mention wins when close/conflicting.
    contenders = [i for i, s in sorted_intents if s > 0]
    first_mentioned = _first_intent_mention(query, contenders)
    if first_mentioned and abs(scores.get(first_mentioned, 0.0) - top_score) <= 1.0:
        primary_intent = first_mentioned
    else:
        primary_intent = top_intent

    secondary_intents = [i for i, s in sorted_intents if i != primary_intent and s > 0]

    hidden_intent = "information_lookup"
    q_low = query.lower()
    if primary_intent == "ANALYTICS" or "should i" in q_low or "best" in q_low:
        hidden_intent = "decision_support"
    elif primary_intent == "PRICE":
        hidden_intent = "market_timing_check"
    elif primary_intent == "NEWS":
        hidden_intent = "event_impact_tracking"

    data_map = {
        "PRICE": "numerical / real-time",
        "NEWS": "textual / recent events",
        "ANALYTICS": "aggregated insights / trend context",
        "LOOKUP": "entity identification / profile context",
    }
    data_requirement = data_map[primary_intent]

    entity = _extract_entity(query)
    api_name, params = _select_api_for_intent(primary_intent, query, entity)

    clarity = min(1.0, top_score / 3.0)
    param_quality = 0.9 if entity else 0.7
    overall_conf = round((0.55 * clarity) + (0.45 * param_quality), 2)

    selected_reason = (
        f"Selected for {primary_intent} intent because it best matches {data_requirement} output needs "
        f"for entity '{entity or 'inferred_default'}'."
    )

    suggestion_api_map = {
        "PRICE": "twelve_data_tool",
        "NEWS": "marketaux_tool",
        "ANALYTICS": "fmp_tool",
        "LOOKUP": "fmp_tool",
    }

    suggestions = []
    for sec in secondary_intents[:2]:
        suggested = suggestion_api_map[sec]
        if suggested == api_name:
            continue
        suggestions.append({
            "api_name": suggested,
            "reason": f"Secondary intent '{sec}' detected; execute only after user confirmation.",
            "requires_user_confirmation": True,
        })

    return {
        "intent_analysis": {
            "primary_intent": primary_intent,
            "secondary_intents": secondary_intents,
            "hidden_intent": hidden_intent,
            "confidence": overall_conf,
        },
        "data_requirement": data_requirement,
        "selected_api": {
            "api_name": api_name,
            "reason": selected_reason,
            "confidence": overall_conf,
            "parameters": params,
        },
        "additional_suggestions": suggestions,
        "notes": "Single-API policy enforced. Additional intents require user confirmation.",
    }
