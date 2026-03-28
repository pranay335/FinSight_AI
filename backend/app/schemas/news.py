from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl


class NewsItem(BaseModel):
	headline: str
	summary: str
	source: str
	url: HttpUrl
	published_at: datetime
	sentiment_score: float | None = None
	tickers: list[str] = Field(default_factory=list)


class NewsResponse(BaseModel):
	symbol: str
	items: list[NewsItem] = Field(default_factory=list)
