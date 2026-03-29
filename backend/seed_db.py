import asyncio
import os
from decimal import Decimal
from datetime import datetime, timedelta
from app.db.session import init_db
from app.models.db_models import User, Portfolio, Alert, NewsSignal, AdvisorClient, ComplianceRecord, ChatSession

async def seed():
    # Set env vars for local script run
    os.environ["MONGODB_URI"] = "mongodb://localhost:27017"
    os.environ["DB_NAME"] = "finsight_db"
    
    await init_db()
    
    # 1. Seed User
    user = await User.find_one(User.email == "arjun@finsight.ai")
    if not user:
        user = User(
            email="arjun@finsight.ai",
            password_hash="hashed_pw",
            name="Arjun Sharma",
            role="retail_investor",
            avatar_initials="AS",
            greeting_name="Arjun 👋",
            portfolio_summary={
                "total_value": 4280000,
                "daily_change_pct": 1.2,
                "currency": "INR"
            }
        )
        await user.insert()
        print("Seeded retail user.")

    # 2. Seed Portfolio
    portfolio = await Portfolio.find_one(Portfolio.owner_role == "retail_investor")
    if not portfolio:
        portfolio = Portfolio(
            user_id=user.id,
            owner_role="retail_investor",
            portfolio_name="Retirement Fund",
            benchmark="NIFTY 50",
            total_value=Decimal("4280000.00"),
            daily_pnl=Decimal("3240.00"),
            daily_pnl_pct=0.67,
            metrics={
                "var_95": 124000,
                "sharpe_ratio": 2.41,
                "beta": 0.84,
                "alpha_ytd": 4.8
            },
            holdings=[
                {"ticker": "RELIANCE", "qty": 120, "avg_buy": 2450.00, "cmp": 2982.40, "pnl": 63888, "pnl_pct": 21.7},
                {"ticker": "HDFC BANK", "qty": 300, "avg_buy": 1380.00, "cmp": 1442.20, "pnl": 18660, "pnl_pct": 4.5}
            ],
            sector_allocation=[
                {"sector": "Banking & Finance", "weight_pct": 32.4, "color": "#006B5C"},
                {"sector": "IT Services", "weight_pct": 18.2, "color": "#00BFA5"},
                {"sector": "Energy", "weight_pct": 14.1, "color": "#46BBAC"}
            ]
        )
        await portfolio.insert()
        print("Seeded retail portfolio.")

    # 3. Seed News Signals
    await NewsSignal.find_all().delete()
    news = [
        NewsSignal(
            published_at=datetime.utcnow(),
            source="Reuters",
            headline="RBI holds repo rate at 6.5%",
            summary="Monetary committee cites stable inflation figures for continued pause.",
            verification="verified",
            credibility_score=92,
            category="regulatory",
            tags=["RBI", "Rates"]
        ),
        NewsSignal(
            published_at=datetime.utcnow() - timedelta(hours=2),
            source="MarketPulse",
            headline="Reliance reports 10% YoY growth",
            summary="Strong performance in retail segment boosts overall revenue.",
            verification="verified",
            credibility_score=85,
            category="equities",
            related_tickers=["RELIANCE"]
        )
    ]
    for n in news:
        await n.insert()
    print(f"Seeded {len(news)} news signals.")

    # 4. Seed Alerts
    await Alert.find_all().delete()
    alerts = [
        Alert(user_id=user.id, type="portfolio_risk", severity="warning", title="Tech Overweight", body="Tech sector now exceeds 20% of your total allocation."),
        Alert(user_id=user.id, type="news_verified", severity="info", title="HDFC Bank Earnings", body="HDFC Bank released Q3 results beating analyst expectations.")
    ]
    for a in alerts:
        await a.insert()
    print(f"Seeded {len(alerts)} alerts.")

    print("--- SEEDING COMPLETE ---")

if __name__ == "__main__":
    asyncio.run(seed())
