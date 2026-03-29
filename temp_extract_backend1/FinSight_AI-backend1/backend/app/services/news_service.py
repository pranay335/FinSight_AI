from __future__ import annotations

from datetime import UTC, datetime, timedelta

import httpx

from app.core.config import settings
from app.schemas.news import NewsItem


class NewsService:
	def __init__(self) -> None:
		self._use_mock = settings.use_mock_news_data
		self._finnhub_base = settings.finnhub_base_url.rstrip("/")
		self._finnhub_key = settings.finnhub_api_key
		self._marketaux_base = settings.marketaux_base_url.rstrip("/")
		self._marketaux_key = settings.marketaux_api_key

	def get_news(self, symbol: str, limit: int = 5, from_days: int = 7) -> list[NewsItem]:
		clean_symbol = symbol.upper().strip()
		if not clean_symbol:
			raise ValueError("Symbol is required")

		if self._use_mock:
			return self._mock_news(clean_symbol, limit)

		finnhub_news = self._fetch_finnhub_news(clean_symbol, limit, from_days)
		marketaux_news = self._fetch_marketaux_news(clean_symbol, limit)
		live_news = self._merge_deduplicate_news(finnhub_news + marketaux_news, limit)
		return live_news if live_news else self._mock_news(clean_symbol, limit)

	def _fetch_finnhub_news(self, symbol: str, limit: int, from_days: int) -> list[NewsItem]:
		if not self._finnhub_key:
			return []

		mapped_symbol = self._to_finnhub_symbol(symbol)
		to_date = datetime.now(UTC).date()
		from_date = to_date - timedelta(days=max(1, from_days))

		try:
			with httpx.Client(timeout=8.0) as client:
				response = client.get(
					f"{self._finnhub_base}/company-news",
					params={
						"symbol": mapped_symbol,
						"from": from_date.isoformat(),
						"to": to_date.isoformat(),
						"token": self._finnhub_key,
					},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return []

		articles = payload if isinstance(payload, list) else []
		items: list[NewsItem] = []
		for article in articles[:limit]:
			url = article.get("url")
			title = article.get("headline") or article.get("title")
			if not url or not title:
				continue

			published_at_raw = article.get("datetime")
			published_at = self._safe_parse_datetime(published_at_raw)
			source_name = article.get("source") or "Finnhub"

			items.append(
				NewsItem(
					headline=title,
					summary=article.get("summary") or article.get("description") or "",
					source=source_name or "unknown",
					url=url,
					published_at=published_at,
					sentiment_score=None,
					tickers=[symbol],
				)
			)

		return items

	def _fetch_marketaux_news(self, symbol: str, limit: int) -> list[NewsItem]:
		if not self._marketaux_key:
			return []

		try:
			with httpx.Client(timeout=8.0) as client:
				response = client.get(
					f"{self._marketaux_base}/news/all",
					params={
						"symbols": symbol,
						"filter_entities": "true",
						"language": "en",
						"limit": min(limit, 3),
						"api_token": self._marketaux_key,
					},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return []

		articles = payload.get("data", []) if isinstance(payload, dict) else []
		items: list[NewsItem] = []
		for article in articles:
			url = article.get("url")
			title = article.get("title")
			if not url or not title:
				continue
			items.append(
				NewsItem(
					headline=title,
					summary=article.get("description") or "",
					source=article.get("source") or "Marketaux",
					url=url,
					published_at=self._safe_parse_datetime(article.get("published_at")),
					sentiment_score=self._to_float(article.get("sentiment")),
					tickers=self._marketaux_entities_to_tickers(article.get("entities", [])),
				)
			)
		return items

	@staticmethod
	def _merge_deduplicate_news(items: list[NewsItem], limit: int) -> list[NewsItem]:
		unique: dict[str, NewsItem] = {}
		for item in items:
			key = str(item.url)
			if key not in unique:
				unique[key] = item
		merged = sorted(unique.values(), key=lambda n: n.published_at, reverse=True)
		return merged[:limit]

	@staticmethod
	def _safe_parse_datetime(raw_value: str | None) -> datetime:
		if not raw_value:
			return datetime.now(UTC)
		try:
			if raw_value.isdigit():
				return datetime.fromtimestamp(int(raw_value), tz=UTC)
			return datetime.fromisoformat(raw_value.replace("Z", "+00:00"))
		except ValueError:
			return datetime.now(UTC)

	@staticmethod
	def _marketaux_entities_to_tickers(entities: list[dict]) -> list[str]:
		tickers: list[str] = []
		for entity in entities:
			symbol = entity.get("symbol")
			if symbol:
				tickers.append(str(symbol).upper())
		return tickers

	@staticmethod
	def _to_float(value: float | str | None) -> float | None:
		if value in (None, ""):
			return None
		try:
			return float(value)
		except (TypeError, ValueError):
			return None

	@staticmethod
	def _to_finnhub_symbol(symbol: str) -> str:
		if ":" not in symbol:
			return symbol
		ticker, exchange = symbol.split(":", maxsplit=1)
		return f"{exchange}:{ticker}"

	@staticmethod
	def _mock_news(symbol: str, limit: int) -> list[NewsItem]:
		now = datetime.now(UTC)
		return [
			NewsItem(
				headline=f"{symbol} posts strategic product update #{idx + 1}",
				summary=f"Mock summary for {symbol}: market participants are reacting to update #{idx + 1}.",
				source="FinSight MockWire",
				url=f"https://example.com/{symbol.lower()}/news/{idx + 1}",
				published_at=now - timedelta(hours=idx * 3),
				sentiment_score=round(0.1 * ((idx % 5) - 2), 2),
				tickers=[symbol],
			)
			for idx in range(limit)
		]
