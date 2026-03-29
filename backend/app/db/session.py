from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from ..models.db_models import User, Portfolio, ChatSession, Alert, NewsSignal, AdvisorClient, ComplianceRecord

async def init_db():
    mongodb_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("DB_NAME", "finsight_db")
    
    client = AsyncIOMotorClient(mongodb_uri)
    
    # Initialize Beanie with the client/database and all models
    await init_beanie(
        database=client[db_name],
        document_models=[
            User,
            Portfolio,
            ChatSession,
            Alert,
            NewsSignal,
            AdvisorClient,
            ComplianceRecord
        ]
    )
    print(f"Connected to MongoDB: {db_name}")
