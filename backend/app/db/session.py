from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from ..models.db_models import User, Portfolio, ChatSession, Alert, NewsSignal, AdvisorClient, ComplianceRecord, FundUniverse, StressScenario, AppSettings

async def init_db():
    mongodb_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("DB_NAME", "finsight_db")

    client = AsyncIOMotorClient(mongodb_uri)
    db = client[db_name]

    # Beanie 2.x: pass the motor Database object directly (not the client)
    # The database kwarg should be the AsyncIOMotorDatabase, which is client[db_name]
    await init_beanie(
        database=db,
        document_models=[
            User,
            Portfolio,
            ChatSession,
            Alert,
            NewsSignal,
            AdvisorClient,
            ComplianceRecord,
            FundUniverse,
            StressScenario,
            AppSettings
        ],
    )
    print(f"✅ Connected to MongoDB: {db_name}")
