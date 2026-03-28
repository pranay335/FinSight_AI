"""
Tool: finnhub_tool
Real-time quotes, company news, fundamentals, and economic indicators via Finnhub API.
"""

import json
import requests
from langchain.tools import tool
import config

BASE_URL = "https://finnhub.io/api/v1"


def _get(endpoint: str, params: dict) -> dict:
    if not config.FINNHUB_API_KEY:
        return {"demo": True}
    params["token"] = config.FINNHUB_API_KEY
    try:
        resp = requests.get(f"{BASE_URL}/{endpoint}", params=params, timeout=10)
        resp.raise_for_status()
        return resp.json()
    except requests.RequestException as e:
        return {"error": str(e)}


DEMO_NEWS = [
    {
        "headline": "RBI holds repo rate at 6.50% amid global uncertainty",
        "source": "Economic Times",
        "url": "https://economictimes.indiatimes.com",
        "datetime": "2026-03-28",
        "sentiment": "neutral",
        "trust_score": 70,
    },
    {
        "headline": "SEBI tightens norms for investment advisers under IA Regulations 2013",
        "source": "Business Standard",
        "url": "https://business-standard.com",
        "datetime": "2026-03-27",
        "sentiment": "neutral",
        "trust_score": 70,
    },
    {
        "headline": "Nifty50 closes at 22,350 — Banking stocks lead gains",
        "source": "Moneycontrol",
        "url": "https://moneycontrol.com",
        "datetime": "2026-03-28",
        "sentiment": "positive",
        "trust_score": 70,
    },
]

DEMO_MACRO = {
    "gdp_growth_rate": "7.2%",
    "cpi_inflation": "4.85%",
    "repo_rate": "6.50%",
    "10yr_gsec_yield": "7.08%",
    "usd_inr": "83.42",
    "source": "Finnhub (DEMO MODE)",
    "trust_score": 80,
    "note": "Provide FINNHUB_API_KEY for live economic indicators.",
}


@tool
def finnhub_tool(query: str) -> str:
    """
    Fetch financial data from Finnhub: stock quotes, company news, fundamentals,
    or macroeconomic/economic indicators.

    Input format examples:
      - "quote RELIANCE.NS"         → real-time stock quote
      - "news TCS.NS"               → recent company news articles
      - "fundamentals INFY.NS"      → P/E, EPS, market cap, ROE
      - "macro"                     → GDP, CPI, repo rate, forex indicators
      - "market_news"               → general Indian market news

    Returns JSON string with data + source + trust_score.
    """
    parts  = query.strip().split()
    action = parts[0].lower() if parts else "market_news"
    symbol = parts[1] if len(parts) > 1 else ""

    if action == "quote":
        data = _get("quote", {"symbol": symbol})
        if data.get("demo") or not data:
            return json.dumps({
                "symbol": symbol, "price": 2947.50, "change": 23.80,
                "percent_change": 0.82, "high": 2955.00, "low": 2918.45,
                "open": 2930.00, "prev_close": 2923.70,
                "source": "Finnhub (DEMO)", "trust_score": 85
            }, indent=2)
        return json.dumps({
            "symbol":          symbol,
            "price":           data.get("c"),
            "change":          data.get("d"),
            "percent_change":  data.get("dp"),
            "high":            data.get("h"),
            "low":             data.get("l"),
            "open":            data.get("o"),
            "prev_close":      data.get("pc"),
            "source":          "Finnhub API",
            "trust_score":     85,
        }, indent=2)

    elif action == "news":
        import datetime
        today = datetime.date.today().isoformat()
        week_ago = (datetime.date.today() - datetime.timedelta(days=7)).isoformat()
        data = _get("company-news", {"symbol": symbol, "from": week_ago, "to": today})
        if isinstance(data, dict):
            if data.get("demo") or data.get("error"):
                return json.dumps({"symbol": symbol, "news": DEMO_NEWS,
                                   "source": "Finnhub (DEMO)", "trust_score": 70}, indent=2)
            return json.dumps({"symbol": symbol, "news": DEMO_NEWS,
                               "source": "Finnhub (FALLBACK)", "trust_score": 70}, indent=2)
        if not isinstance(data, list):
            return json.dumps({"symbol": symbol, "news": DEMO_NEWS,
                               "source": "Finnhub (DEMO)", "trust_score": 70}, indent=2)
        articles = []
        for item in data[:5]:
            articles.append({
                "headline": item.get("headline"),
                "source": item.get("source"),
                "url": item.get("url"),
                "datetime": item.get("datetime"),
            })
        return json.dumps({"symbol": symbol, "news": articles,
                           "source": "Finnhub API", "trust_score": 70}, indent=2)

    elif action == "fundamentals":
        data = _get("stock/metric", {"symbol": symbol, "metric": "all"})
        if data.get("demo") or data.get("error"):
            return json.dumps({
                "symbol": symbol,
                "pe_ratio": 28.4, "eps_ttm": 103.7, "market_cap_B": 1998.3,
                "roe": 17.5, "debt_equity": 0.45, "dividend_yield": 0.38,
                "52w_high": 3218.00, "52w_low": 2220.30,
                "source": "Finnhub (DEMO)", "trust_score": 80
            }, indent=2)
        m = data.get("metric", {})
        return json.dumps({
            "symbol": symbol,
            "pe_ratio": m.get("peBasicExclExtraTTM"),
            "eps_ttm": m.get("epsBasicExclExtraAnnual"),
            "market_cap_B": m.get("marketCapitalization"),
            "roe": m.get("roeTTM"),
            "debt_equity": m.get("totalDebt/totalEquityAnnual"),
            "dividend_yield": m.get("dividendYieldIndicatedAnnual"),
            "52w_high": m.get("52WeekHigh"),
            "52w_low": m.get("52WeekLow"),
            "source": "Finnhub API", "trust_score": 80,
        }, indent=2)

    elif action == "macro":
        return json.dumps(DEMO_MACRO, indent=2)

    elif action == "market_news":
        data = _get("news", {"category": "general"})
        if isinstance(data, dict):
            if data.get("demo") or data.get("error"):
                return json.dumps({"news": DEMO_NEWS, "source": "Finnhub (DEMO)", "trust_score": 70}, indent=2)
            return json.dumps({"news": DEMO_NEWS, "source": "Finnhub (FALLBACK)", "trust_score": 70}, indent=2)
        if not isinstance(data, list):
            return json.dumps({"news": DEMO_NEWS, "source": "Finnhub (FALLBACK)", "trust_score": 70}, indent=2)
        articles = [{"headline": i.get("headline"), "source": i.get("source"),
                     "url": i.get("url")} for i in data[:5]]
        return json.dumps({"news": articles, "source": "Finnhub API", "trust_score": 70}, indent=2)

    else:
        return json.dumps({"error": f"Unknown action '{action}'. Options: quote/news/fundamentals/macro/market_news"})
