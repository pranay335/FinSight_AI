"""
Tool: marketaux_tool
Financial news with sentiment analysis via Marketaux API.
"""

import json
import requests
from langchain.tools import tool
import config

BASE_URL = "https://api.marketaux.com/v1/news/all"

DEMO_ARTICLES = [
    {
        "title": "Nifty50 hits 2-week high on FII buying; HDFC Bank, Reliance lead rally",
        "source": "Economic Times",
        "published_at": "2026-03-28T12:30:00Z",
        "url": "https://economictimes.indiatimes.com",
        "sentiment": "positive",
        "sentiment_score": 0.72,
        "entities": ["Nifty50", "HDFC Bank", "Reliance"],
        "trust_score": 70,
    },
    {
        "title": "SEBI proposes stricter disclosure norms for SME IPOs to protect retail investors",
        "source": "Business Standard",
        "published_at": "2026-03-28T09:15:00Z",
        "url": "https://business-standard.com",
        "sentiment": "neutral",
        "sentiment_score": 0.05,
        "entities": ["SEBI", "SME IPO"],
        "trust_score": 70,
    },
    {
        "title": "RBI Deputy Governor flags risks of unsecured personal loans; warns banks",
        "source": "Mint",
        "published_at": "2026-03-27T17:00:00Z",
        "url": "https://livemint.com",
        "sentiment": "negative",
        "sentiment_score": -0.45,
        "entities": ["RBI", "unsecured loans", "banks"],
        "trust_score": 70,
    },
    {
        "title": "Mutual fund industry AUM crosses ₹54 lakh crore for first time — AMFI data",
        "source": "Moneycontrol",
        "published_at": "2026-03-27T14:00:00Z",
        "url": "https://moneycontrol.com",
        "sentiment": "positive",
        "sentiment_score": 0.88,
        "entities": ["mutual fund", "AMFI", "AUM"],
        "trust_score": 70,
    },
]


@tool
def marketaux_tool(query: str) -> str:
    """
    Fetch latest financial news with sentiment scores from Marketaux API.

    Input format examples:
      - "news RELIANCE"         → news + sentiment for Reliance Industries
      - "news SEBI regulations" → SEBI regulation news
      - "news market"           → general Indian market news
      - "news RBI policy"       → RBI monetary policy news

    Returns JSON list of articles with headline, source, sentiment, trust_score.
    """
    search_term = query.replace("news", "").strip() or "India stock market"

    if not config.MARKETAUX_API_KEY:
        # Filter demo articles loosely by keyword
        kw = search_term.lower()
        filtered = [a for a in DEMO_ARTICLES
                    if kw in a["title"].lower()
                    or any(kw in e.lower() for e in a["entities"])]
        result = filtered if filtered else DEMO_ARTICLES
        return json.dumps({
            "query": search_term,
            "articles": result,
            "source": "Marketaux (DEMO MODE)",
            "trust_score": 70,
            "note": "Provide MARKETAUX_API_KEY for live news.",
        }, indent=2)

    params = {
        "api_token": config.MARKETAUX_API_KEY,
        "search":    search_term,
        "language":  "en",
        "limit":     5,
    }
    try:
        resp = requests.get(BASE_URL, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        articles = []
        for item in data.get("data", []):
            sentiment_val = 0.0
            entities = item.get("entities", [])
            if entities:
                sentiment_val = entities[0].get("sentiment_score", 0.0)
            sentiment_label = (
                "positive" if sentiment_val > 0.1 else
                "negative" if sentiment_val < -0.1 else
                "neutral"
            )
            articles.append({
                "title":           item.get("title"),
                "source":          item.get("source"),
                "published_at":    item.get("published_at"),
                "url":             item.get("url"),
                "sentiment":       sentiment_label,
                "sentiment_score": round(sentiment_val, 3),
                "entities":        [e.get("name") for e in entities],
                "trust_score":     70,
            })
        return json.dumps({
            "query": search_term, "articles": articles,
            "source": "Marketaux API", "trust_score": 70,
        }, indent=2)
    except requests.RequestException as e:
        # On error still return demo
        return json.dumps({
            "query": search_term, "articles": DEMO_ARTICLES,
            "source": "Marketaux (FALLBACK)", "trust_score": 70,
            "error": str(e),
        }, indent=2)
