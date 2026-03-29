from fastapi import APIRouter, Depends, Path, Query

from app.core.dependencies import get_news_service
from app.schemas.news import NewsResponse
from app.services.news_service import NewsService

router = APIRouter(prefix="/news", tags=["news"])


@router.get("/{symbol}", response_model=NewsResponse)
def get_news(
	symbol: str = Path(min_length=1, max_length=20),
	limit: int = Query(default=5, ge=1, le=20),
	from_days: int = Query(default=7, ge=1, le=30),
	news_service: NewsService = Depends(get_news_service),
) -> NewsResponse:
	items = news_service.get_news(symbol=symbol, limit=limit, from_days=from_days)
	return NewsResponse(symbol=symbol.upper(), items=items)
