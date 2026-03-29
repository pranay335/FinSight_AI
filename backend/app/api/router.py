from fastapi import APIRouter
from app.api.endpoints import chat, portfolio, user

api_router = APIRouter()
api_router.include_router(chat.router, prefix="", tags=["chat"])
api_router.include_router(portfolio.router, prefix="/portfolio", tags=["portfolio"])
api_router.include_router(user.router, prefix="/users", tags=["user"])
