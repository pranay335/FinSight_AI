from fastapi import APIRouter, Depends, Path
from fastapi import Query

from app.core.dependencies import get_market_service
from app.schemas.portfolio import FundamentalsResponse, OHLCResponse, MarketQuoteResponse
from app.services.market_service import MarketService

router = APIRouter(prefix="/market", tags=["market"])


@router.get("/quote/{symbol}", response_model=MarketQuoteResponse)
def get_market_quote(
	symbol: str = Path(min_length=1, max_length=20),
	market_service: MarketService = Depends(get_market_service),
) -> MarketQuoteResponse:
	quote = market_service.get_quote(symbol)
	return MarketQuoteResponse(quote=quote)


@router.get("/ohlc/{symbol}", response_model=OHLCResponse)
def get_market_ohlc(
	symbol: str = Path(min_length=1, max_length=20),
	interval: str = Query(default="1day"),
	limit: int = Query(default=30, ge=5, le=500),
	market_service: MarketService = Depends(get_market_service),
) -> OHLCResponse:
	return market_service.get_ohlc(symbol=symbol, interval=interval, limit=limit)


@router.get("/fundamentals/{symbol}", response_model=FundamentalsResponse)
def get_market_fundamentals(
	symbol: str = Path(min_length=1, max_length=20),
	market_service: MarketService = Depends(get_market_service),
) -> FundamentalsResponse:
	return market_service.get_fundamentals(symbol=symbol)
