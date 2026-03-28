from datetime import datetime

from pydantic import BaseModel, Field


class MarketQuote(BaseModel):
	symbol: str
	price: float
	change: float
	percent_change: float
	as_of: datetime


class MarketQuoteResponse(BaseModel):
	quote: MarketQuote


class OHLCCandle(BaseModel):
	timestamp: datetime
	open: float
	high: float
	low: float
	close: float
	volume: float


class OHLCResponse(BaseModel):
	symbol: str
	interval: str
	provider: str
	candles: list[OHLCCandle] = Field(default_factory=list)


class FundamentalsResponse(BaseModel):
	symbol: str
	provider: str
	company_name: str | None = None
	sector: str | None = None
	industry: str | None = None
	market_cap: float | None = None
	pe_ratio: float | None = None
	eps: float | None = None
	dividend_yield: float | None = None
	additional_metrics: dict[str, float | str | None] = Field(default_factory=dict)


class PortfolioPosition(BaseModel):
	symbol: str
	quantity: float = Field(gt=0)
	average_cost: float = Field(gt=0)


class PortfolioSnapshotRequest(BaseModel):
	positions: list[PortfolioPosition]


class PortfolioSnapshotResponse(BaseModel):
	total_market_value: float
	total_cost_basis: float
	unrealized_pnl: float
	unrealized_pnl_pct: float
