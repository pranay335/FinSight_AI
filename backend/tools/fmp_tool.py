"""
Tool: fmp_tool
Detailed financial statements, ratios, and company profiles via Financial Modeling Prep API.
"""

import json
import requests
from langchain.tools import tool
import config

BASE_URL = "https://financialmodelingprep.com/api/v3"


def _get(endpoint: str, params: dict = None) -> dict | list:
    if not config.FMP_API_KEY:
        return {"demo": True}
    params = params or {}
    params["apikey"] = config.FMP_API_KEY
    try:
        resp = requests.get(f"{BASE_URL}/{endpoint}", params=params, timeout=10)
        resp.raise_for_status()
        return resp.json()
    except requests.RequestException as e:
        return {"error": str(e)}


@tool
def fmp_tool(query: str) -> str:
    """
    Fetch detailed financial data via Financial Modeling Prep (FMP):
    income statements, balance sheet, cash flow, and ratios.

    Input format examples:
      - "income_statement RELIANCE.NS"    → annual P&L
      - "balance_sheet TCS.NS"            → balance sheet
      - "ratios INFY.NS"                  → key financial ratios
      - "profile HDFCBANK.NS"             → company profile & description

    Returns JSON string with financial data + source + trust_score.
    """
    parts  = query.strip().split()
    action = parts[0].lower() if parts else "profile"
    symbol = parts[1].upper() if len(parts) > 1 else "RELIANCE.NS"

    DEMO_INCOME = {
        "symbol": symbol, "period": "annual", "date": "2024-03-31",
        "revenue": 862488000000, "gross_profit": 149348000000,
        "operating_income": 82650000000, "net_income": 67444000000,
        "ebitda": 138920000000, "eps": 99.86,
        "source": "FMP (DEMO)", "trust_score": 80,
    }
    DEMO_BALANCE = {
        "symbol": symbol, "date": "2024-03-31",
        "total_assets": 1627580000000, "total_liabilities": 836220000000,
        "total_equity": 791360000000, "cash": 186450000000,
        "total_debt": 384120000000,
        "source": "FMP (DEMO)", "trust_score": 80,
    }
    DEMO_RATIOS = {
        "symbol": symbol,
        "pe_ratio": 28.4, "price_to_book": 2.1,
        "debt_equity": 0.48, "current_ratio": 1.32,
        "roe": 0.175, "roa": 0.041, "net_profit_margin": 0.078,
        "dividend_yield": 0.0038,
        "source": "FMP (DEMO)", "trust_score": 80,
    }
    DEMO_PROFILE = {
        "symbol": symbol, "company_name": "Reliance Industries Limited",
        "exchange": "NSE", "sector": "Energy",
        "industry": "Oil, Gas & Consumable Fuels",
        "market_cap": 19_960_000_000_000,
        "description": (
            "Reliance Industries Limited is an Indian multinational conglomerate "
            "with interests in energy, petrochemicals, retail, telecommunications, "
            "and media. It is the largest company by market cap on Indian exchanges."
        ),
        "ceo": "Mukesh Ambani",
        "source": "FMP (DEMO)", "trust_score": 80,
    }

    if action == "income_statement":
        data = _get(f"income-statement/{symbol}", {"limit": 1})
        if isinstance(data, dict) and (data.get("demo") or data.get("error")):
            return json.dumps(DEMO_INCOME, indent=2)
        if isinstance(data, list) and data:
            d = data[0]
            return json.dumps({
                "symbol": symbol, "period": d.get("period"), "date": d.get("date"),
                "revenue": d.get("revenue"), "gross_profit": d.get("grossProfit"),
                "operating_income": d.get("operatingIncome"),
                "net_income": d.get("netIncome"), "ebitda": d.get("ebitda"),
                "eps": d.get("eps"),
                "source": "Financial Modeling Prep API", "trust_score": 80,
            }, indent=2)
        return json.dumps(DEMO_INCOME, indent=2)

    elif action == "balance_sheet":
        data = _get(f"balance-sheet-statement/{symbol}", {"limit": 1})
        if isinstance(data, dict) and (data.get("demo") or data.get("error")):
            return json.dumps(DEMO_BALANCE, indent=2)
        if isinstance(data, list) and data:
            d = data[0]
            return json.dumps({
                "symbol": symbol, "date": d.get("date"),
                "total_assets": d.get("totalAssets"),
                "total_liabilities": d.get("totalLiabilities"),
                "total_equity": d.get("totalStockholdersEquity"),
                "cash": d.get("cashAndCashEquivalents"),
                "total_debt": d.get("totalDebt"),
                "source": "Financial Modeling Prep API", "trust_score": 80,
            }, indent=2)
        return json.dumps(DEMO_BALANCE, indent=2)

    elif action == "ratios":
        data = _get(f"ratios/{symbol}", {"limit": 1})
        if isinstance(data, dict) and (data.get("demo") or data.get("error")):
            return json.dumps(DEMO_RATIOS, indent=2)
        if isinstance(data, list) and data:
            d = data[0]
            return json.dumps({
                "symbol": symbol,
                "pe_ratio": d.get("priceEarningsRatio"),
                "price_to_book": d.get("priceToBookRatio"),
                "debt_equity": d.get("debtEquityRatio"),
                "current_ratio": d.get("currentRatio"),
                "roe": d.get("returnOnEquity"),
                "roa": d.get("returnOnAssets"),
                "net_profit_margin": d.get("netProfitMargin"),
                "dividend_yield": d.get("dividendYield"),
                "source": "Financial Modeling Prep API", "trust_score": 80,
            }, indent=2)
        return json.dumps(DEMO_RATIOS, indent=2)

    elif action == "profile":
        data = _get(f"profile/{symbol}")
        if isinstance(data, dict) and (data.get("demo") or data.get("error")):
            return json.dumps(DEMO_PROFILE, indent=2)
        if isinstance(data, list) and data:
            d = data[0]
            return json.dumps({
                "symbol": symbol,
                "company_name": d.get("companyName"),
                "exchange": d.get("exchangeShortName"),
                "sector": d.get("sector"),
                "industry": d.get("industry"),
                "market_cap": d.get("mktCap"),
                "description": d.get("description", "")[:300],
                "ceo": d.get("ceo"),
                "source": "Financial Modeling Prep API", "trust_score": 80,
            }, indent=2)
        return json.dumps(DEMO_PROFILE, indent=2)

    else:
        return json.dumps({"error": f"Unknown action '{action}'. Options: income_statement/balance_sheet/ratios/profile"})
