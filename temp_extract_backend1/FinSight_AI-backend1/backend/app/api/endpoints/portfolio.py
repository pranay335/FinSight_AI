from fastapi import APIRouter, Depends

from app.core.dependencies import get_market_service
from app.schemas.portfolio import PortfolioSnapshotRequest, PortfolioSnapshotResponse
from app.services.market_service import MarketService

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.post("/snapshot", response_model=PortfolioSnapshotResponse)
def portfolio_snapshot(
	payload: PortfolioSnapshotRequest,
	market_service: MarketService = Depends(get_market_service),
) -> PortfolioSnapshotResponse:
	total_market_value = 0.0
	total_cost_basis = 0.0

	for position in payload.positions:
		quote = market_service.get_quote(position.symbol)
		total_market_value += quote.price * position.quantity
		total_cost_basis += position.average_cost * position.quantity

	unrealized_pnl = total_market_value - total_cost_basis
	unrealized_pnl_pct = (unrealized_pnl / total_cost_basis * 100) if total_cost_basis > 0 else 0.0

	return PortfolioSnapshotResponse(
		total_market_value=round(total_market_value, 2),
		total_cost_basis=round(total_cost_basis, 2),
		unrealized_pnl=round(unrealized_pnl, 2),
		unrealized_pnl_pct=round(unrealized_pnl_pct, 2),
	)
