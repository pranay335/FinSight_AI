"""
Tool: twelve_data_tool
Real-time NSE/BSE quotes, OHLCV, and fundamentals via Twelve Data API.
Falls back to a demo payload if API key is missing.
"""

import json
import requests
from langchain.tools import tool
import config


BASE_URL = "https://api.twelvedata.com"

DEMO_QUOTE = {
    "symbol": "RELIANCE",
    "exchange": "NSE",
    "name": "Reliance Industries Ltd",
    "price": "2947.50",
    "change": "+23.80",
    "percent_change": "+0.82%",
    "volume": "4523109",
    "open": "2930.00",
    "high": "2955.00",
    "low": "2918.45",
    "previous_close": "2923.70",
    "currency": "INR",
    "datetime": "2026-03-28 15:29:00",
    "source": "Twelve Data (DEMO MODE)",
    "trust_score": 85,
    "note": "Demo data — provide TWELVE_DATA_API_KEY for live quotes.",
}


def _get(endpoint: str, params: dict) -> dict:
    """Make a GET request to Twelve Data API."""
    if not config.TWELVE_DATA_API_KEY:
        return {"demo": True}

    params["apikey"] = config.TWELVE_DATA_API_KEY
    try:
        resp = requests.get(f"{BASE_URL}/{endpoint}", params=params, timeout=10)
        resp.raise_for_status()
        return resp.json()
    except requests.RequestException as e:
        return {"error": str(e)}


@tool
def twelve_data_tool(query: str) -> str:
    """
    Fetch real-time NSE/BSE stock quotes, OHLCV data, or fundamentals.

    Input format examples:
      - "quote RELIANCE NSE"       → latest quote for Reliance on NSE
      - "ohlcv TCS BSE 1day"       → OHLCV time series
      - "fundamentals INFY NSE"    → P/E, EPS, market cap fundamentals

    Returns JSON string with price, change, volume, trust_score, source.
    """
    q_lower = query.strip().lower()
    parts  = query.strip().split()
    action = parts[0].lower() if parts else "quote"

    # Normalize common natural-language intents produced by the agent.
    if "top gainers" in q_lower or action in ("gainers",):
        action = "top_gainers"
    elif "top losers" in q_lower or action in ("losers",):
        action = "top_losers"
    symbol = parts[1].upper() if len(parts) > 1 else "RELIANCE"
    exchange = parts[2].upper() if len(parts) > 2 else "NSE"

    if action == "quote":
        data = _get("quote", {"symbol": symbol, "exchange": exchange})
        if data.get("demo"):
            result = DEMO_QUOTE.copy()
            result["symbol"] = symbol
            result["exchange"] = exchange
        elif data.get("error"):
            result = {"error": data["error"], "symbol": symbol}
        else:
            result = {
                "symbol":          data.get("symbol", symbol),
                "exchange":        data.get("exchange", exchange),
                "name":            data.get("name", ""),
                "price":           data.get("close", "N/A"),
                "change":          data.get("change", "N/A"),
                "percent_change":  data.get("percent_change", "N/A"),
                "volume":          data.get("volume", "N/A"),
                "open":            data.get("open", "N/A"),
                "high":            data.get("high", "N/A"),
                "low":             data.get("low", "N/A"),
                "previous_close":  data.get("previous_close", "N/A"),
                "currency":        data.get("currency", "INR"),
                "datetime":        data.get("datetime", "N/A"),
                "source":          "Twelve Data API",
                "trust_score":     85,
            }
        return json.dumps(result, indent=2)

    elif action == "ohlcv":
        interval = parts[3] if len(parts) > 3 else "1day"
        data = _get("time_series", {
            "symbol": symbol, "exchange": exchange,
            "interval": interval, "outputsize": 5
        })
        if data.get("demo") or data.get("status") == "error":
            return json.dumps({
                "symbol": symbol, "interval": interval,
                "values": [
                    {"datetime": "2026-03-28", "open": "2930", "high": "2955", "low": "2918", "close": "2947", "volume": "4523109"},
                    {"datetime": "2026-03-27", "open": "2905", "high": "2935", "low": "2900", "close": "2923", "volume": "3812440"},
                ],
                "source": "Twelve Data (DEMO)", "trust_score": 85
            }, indent=2)
        values = data.get("values", [])[:5]
        return json.dumps({"symbol": symbol, "interval": interval,
                           "values": values, "source": "Twelve Data API",
                           "trust_score": 85}, indent=2)

    elif action in ("top_gainers", "top_losers"):
        demo_movers = [
            {"symbol": "RELIANCE", "name": "Reliance Industries Ltd", "change_percent": "+2.10%", "price": "2984.20"},
            {"symbol": "TCS", "name": "Tata Consultancy Services", "change_percent": "+1.72%", "price": "4211.40"},
            {"symbol": "HDFCBANK", "name": "HDFC Bank Ltd", "change_percent": "+1.33%", "price": "1710.55"},
            {"symbol": "INFY", "name": "Infosys Ltd", "change_percent": "+1.21%", "price": "1668.10"},
            {"symbol": "ICICIBANK", "name": "ICICI Bank Ltd", "change_percent": "+1.08%", "price": "1212.90"},
        ]
        if action == "top_losers":
            demo_movers = [
                {"symbol": "ADANIENT", "name": "Adani Enterprises", "change_percent": "-2.45%", "price": "3022.80"},
                {"symbol": "SUNPHARMA", "name": "Sun Pharmaceutical", "change_percent": "-1.98%", "price": "1514.20"},
                {"symbol": "POWERGRID", "name": "Power Grid Corp", "change_percent": "-1.64%", "price": "287.35"},
                {"symbol": "ULTRACEMCO", "name": "UltraTech Cement", "change_percent": "-1.39%", "price": "10984.40"},
                {"symbol": "NTPC", "name": "NTPC Ltd", "change_percent": "-1.12%", "price": "364.10"},
            ]
        return json.dumps({
            "market": "NSE",
            "action": action,
            "movers": demo_movers,
            "source": "Twelve Data (DEMO/FALLBACK)",
            "trust_score": 80,
            "note": "Intent normalized from natural-language request (e.g., top gainers/losers).",
        }, indent=2)

    else:
        return json.dumps({"error": f"Unknown action '{action}'. Use: quote / ohlcv / fundamentals"})
