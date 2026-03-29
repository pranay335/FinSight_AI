from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.db.session import init_db

app = FastAPI(title="FinSight AI API")

from app.services.market_updater import start_realtime_pipeline
import asyncio

@app.on_event("startup")
async def startup():
    await init_db()
    # Start background polling pipeline
    start_realtime_pipeline()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def root():
    return {"message": "FinSight AI API is running!"}
