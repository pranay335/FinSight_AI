from fastapi import APIRouter

from app.api.endpoints.chat import router as chat_router
from app.api.endpoints.macro import router as macro_router
from app.api.endpoints.market import router as market_router
from app.api.endpoints.news import router as news_router
from app.api.endpoints.portfolio import router as portfolio_router
from app.api.endpoints.regulatory import router as regulatory_router

api_router = APIRouter()
api_router.include_router(chat_router)
api_router.include_router(market_router)
api_router.include_router(news_router)
api_router.include_router(macro_router)
api_router.include_router(regulatory_router)
api_router.include_router(portfolio_router)
