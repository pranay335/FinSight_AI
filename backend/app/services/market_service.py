from __future__ import annotations

import hashlib
from datetime import UTC, datetime, timedelta

import httpx

from app.core.config import settings
from app.schemas.portfolio import FundamentalsResponse, OHLCResponse, OHLCCandle, MarketQuote


class MarketService:
	def __init__(self) -> None:
		self._use_mock = settings.use_mock_market_data
		self._td_base = settings.twelve_data_base_url.rstrip("/")
		self._td_key = settings.twelve_data_api_key
		self._finnhub_base = settings.finnhub_base_url.rstrip("/")
		self._finnhub_key = settings.finnhub_api_key
		self._fmp_base = settings.fmp_base_url.rstrip("/")
		self._fmp_key = settings.fmp_api_key

	def get_quote(self, symbol: str) -> MarketQuote:
		clean_symbol = symbol.upper().strip()
		if not clean_symbol:
			raise ValueError("Symbol is required")

		if self._use_mock:
			return self._mock_quote(clean_symbol)

		live_quote = self._fetch_twelve_data_quote(clean_symbol)
		if not live_quote:
			live_quote = self._fetch_finnhub_quote(clean_symbol)
		if not live_quote:
			live_quote = self._fetch_fmp_quote(clean_symbol)
		return live_quote or self._mock_quote(clean_symbol)

	def get_ohlc(self, symbol: str, interval: str = "1day", limit: int = 30) -> OHLCResponse:
		clean_symbol = symbol.upper().strip()
		if self._use_mock:
			return self._mock_ohlc(clean_symbol, interval, limit)

		td_ohlc = self._fetch_twelve_data_ohlc(clean_symbol, interval, limit)
		if td_ohlc:
			return td_ohlc

		fmp_ohlc = self._fetch_fmp_ohlc(clean_symbol, limit)
		if fmp_ohlc:
			return fmp_ohlc

		return self._mock_ohlc(clean_symbol, interval, limit)

	def get_fundamentals(self, symbol: str) -> FundamentalsResponse:
		clean_symbol = symbol.upper().strip()
		if self._use_mock:
			return self._mock_fundamentals(clean_symbol)

		td_fundamentals = self._fetch_twelve_data_fundamentals(clean_symbol)
		if td_fundamentals:
			return td_fundamentals

		finnhub_fundamentals = self._fetch_finnhub_fundamentals(clean_symbol)
		if finnhub_fundamentals:
			return finnhub_fundamentals

		fmp_fundamentals = self._fetch_fmp_fundamentals(clean_symbol)
		if fmp_fundamentals:
			return fmp_fundamentals

		return self._mock_fundamentals(clean_symbol)

	def _fetch_twelve_data_quote(self, symbol: str) -> MarketQuote | None:
		if not self._td_key:
			return None

		try:
			with httpx.Client(timeout=8.0) as client:
				response = client.get(
					f"{self._td_base}/quote",
					params={"symbol": symbol, "apikey": self._td_key},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		price = payload.get("close") or payload.get("price")
		change = payload.get("change", 0.0)
		percent_change = payload.get("percent_change", 0.0)

		if price is None:
			return None

		return MarketQuote(
			symbol=symbol,
			price=float(price),
			change=float(change),
			percent_change=float(percent_change),
			as_of=datetime.now(UTC),
		)

	def _fetch_finnhub_quote(self, symbol: str) -> MarketQuote | None:
		if not self._finnhub_key:
			return None

		mapped_symbol = self._to_finnhub_symbol(symbol)
		try:
			with httpx.Client(timeout=8.0) as client:
				response = client.get(
					f"{self._finnhub_base}/quote",
					params={"symbol": mapped_symbol, "token": self._finnhub_key},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		price = payload.get("c")
		if price is None:
			return None

		return MarketQuote(
			symbol=symbol,
			price=float(price),
			change=float(payload.get("d", 0.0)),
			percent_change=float(payload.get("dp", 0.0)),
			as_of=datetime.now(UTC),
		)

	def _fetch_fmp_quote(self, symbol: str) -> MarketQuote | None:
		if not self._fmp_key:
			return None

		base_symbol = symbol.split(":", maxsplit=1)[0]
		try:
			with httpx.Client(timeout=8.0) as client:
				response = client.get(
					f"{self._fmp_base}/quote/{base_symbol}",
					params={"apikey": self._fmp_key},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		if not isinstance(payload, list) or not payload:
			return None
		item = payload[0]
		if item.get("price") is None:
			return None

		return MarketQuote(
			symbol=symbol,
			price=float(item.get("price", 0.0)),
			change=float(item.get("change", 0.0)),
			percent_change=float(item.get("changesPercentage", 0.0)),
			as_of=datetime.now(UTC),
		)

	def _fetch_twelve_data_ohlc(self, symbol: str, interval: str, limit: int) -> OHLCResponse | None:
		if not self._td_key:
			return None
		try:
			with httpx.Client(timeout=10.0) as client:
				response = client.get(
					f"{self._td_base}/time_series",
					params={
						"symbol": symbol,
						"interval": interval,
						"outputsize": limit,
						"apikey": self._td_key,
					},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		values = payload.get("values", [])
		candles: list[OHLCCandle] = []
		for value in values:
			candles.append(
				OHLCCandle(
					timestamp=self._safe_parse_dt(value.get("datetime")),
					open=float(value.get("open", 0.0)),
					high=float(value.get("high", 0.0)),
					low=float(value.get("low", 0.0)),
					close=float(value.get("close", 0.0)),
					volume=float(value.get("volume", 0.0)),
				)
			)

		if not candles:
			return None
		return OHLCResponse(symbol=symbol, interval=interval, provider="twelve_data", candles=candles)

	def _fetch_fmp_ohlc(self, symbol: str, limit: int) -> OHLCResponse | None:
		if not self._fmp_key:
			return None
		base_symbol = symbol.split(":", maxsplit=1)[0]
		try:
			with httpx.Client(timeout=10.0) as client:
				response = client.get(
					f"{self._fmp_base}/historical-price-full/{base_symbol}",
					params={"timeseries": limit, "apikey": self._fmp_key},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		historical = payload.get("historical", [])
		candles = [
			OHLCCandle(
				timestamp=self._safe_parse_dt(item.get("date")),
				open=float(item.get("open", 0.0)),
				high=float(item.get("high", 0.0)),
				low=float(item.get("low", 0.0)),
				close=float(item.get("close", 0.0)),
				volume=float(item.get("volume", 0.0)),
			)
			for item in historical
		]
		if not candles:
			return None
		return OHLCResponse(symbol=symbol, interval="1day", provider="fmp", candles=candles)

	def _fetch_twelve_data_fundamentals(self, symbol: str) -> FundamentalsResponse | None:
		if not self._td_key:
			return None
		try:
			with httpx.Client(timeout=10.0) as client:
				response = client.get(
					f"{self._td_base}/fundamentals",
					params={"symbol": symbol, "apikey": self._td_key},
				)
				response.raise_for_status()
				payload = response.json()
		except Exception:
			return None

		if not isinstance(payload, dict) or payload.get("code"):
			return None

		profile = payload.get("profile", {})
		metrics = payload.get("statistics", {})
		return FundamentalsResponse(
			symbol=symbol,
			provider="twelve_data",
			company_name=profile.get("name"),
			sector=profile.get("sector"),
			industry=profile.get("industry"),
			market_cap=self._to_float(metrics.get("market_capitalization")),
			pe_ratio=self._to_float(metrics.get("price_earnings_ttm")),
			eps=self._to_float(metrics.get("eps_ttm")),
			dividend_yield=self._to_float(metrics.get("dividend_yield")),
			additional_metrics={"exchange": profile.get("exchange", "")},
		)

	def _fetch_finnhub_fundamentals(self, symbol: str) -> FundamentalsResponse | None:
		if not self._finnhub_key:
			return None
		mapped_symbol = self._to_finnhub_symbol(symbol)
		try:
			with httpx.Client(timeout=10.0) as client:
				profile_res = client.get(
					f"{self._finnhub_base}/stock/profile2",
					params={"symbol": mapped_symbol, "token": self._finnhub_key},
				)
				metric_res = client.get(
					f"{self._finnhub_base}/stock/metric",
					params={"symbol": mapped_symbol, "metric": "all", "token": self._finnhub_key},
				)
				profile_res.raise_for_status()
				metric_res.raise_for_status()
				profile = profile_res.json() or {}
				metric_payload = metric_res.json() or {}
		except Exception:
			return None

		metrics = metric_payload.get("metric", {})
		if not profile and not metrics:
			return None
		return FundamentalsResponse(
			symbol=symbol,
			provider="finnhub",
			company_name=profile.get("name"),
			sector=profile.get("finnhubIndustry"),
			industry=profile.get("finnhubIndustry"),
			market_cap=self._to_float(profile.get("marketCapitalization")),
			pe_ratio=self._to_float(metrics.get("peNormalizedAnnual")),
			eps=self._to_float(metrics.get("epsNormalizedAnnual")),
			dividend_yield=self._to_float(metrics.get("dividendYieldIndicatedAnnual")),
			additional_metrics={
				"currency": profile.get("currency", ""),
				"country": profile.get("country", ""),
			},
		)

	def _fetch_fmp_fundamentals(self, symbol: str) -> FundamentalsResponse | None:
		if not self._fmp_key:
			return None
		base_symbol = symbol.split(":", maxsplit=1)[0]
		try:
			with httpx.Client(timeout=10.0) as client:
				profile_res = client.get(
					f"{self._fmp_base}/profile/{base_symbol}",
					params={"apikey": self._fmp_key},
				)
				metric_res = client.get(
					f"{self._fmp_base}/key-metrics-ttm/{base_symbol}",
					params={"apikey": self._fmp_key},
				)
				profile_res.raise_for_status()
				metric_res.raise_for_status()
				profile_payload = profile_res.json()
				metric_payload = metric_res.json()
		except Exception:
			return None

		if not isinstance(profile_payload, list) or not profile_payload:
			return None
		profile = profile_payload[0]
		metrics = metric_payload[0] if isinstance(metric_payload, list) and metric_payload else {}
		return FundamentalsResponse(
			symbol=symbol,
			provider="fmp",
			company_name=profile.get("companyName"),
			sector=profile.get("sector"),
			industry=profile.get("industry"),
			market_cap=self._to_float(profile.get("mktCap")),
			pe_ratio=self._to_float(profile.get("pe")),
			eps=self._to_float(profile.get("eps")),
			dividend_yield=self._to_float(profile.get("lastDiv")),
			additional_metrics={
				"beta": metrics.get("beta"),
				"roe_ttm": metrics.get("roeTTM"),
			},
		)

	def _mock_ohlc(self, symbol: str, interval: str, limit: int) -> OHLCResponse:
		seed_quote = self._mock_quote(symbol)
		candles: list[OHLCCandle] = []
		price = seed_quote.price
		now = datetime.now(UTC)
		for idx in range(limit):
			shift = (idx % 7 - 3) * 0.4
			open_price = max(1.0, price + shift)
			close_price = max(1.0, open_price + (0.8 if idx % 2 == 0 else -0.5))
			high_price = max(open_price, close_price) + 0.7
			low_price = min(open_price, close_price) - 0.7
			candles.append(
				OHLCCandle(
					timestamp=now - timedelta(days=idx),
					open=round(open_price, 2),
					high=round(high_price, 2),
					low=round(low_price, 2),
					close=round(close_price, 2),
					volume=float(1_000_000 + idx * 1200),
				)
			)
		return OHLCResponse(symbol=symbol, interval=interval, provider="mock", candles=candles)

	def _mock_fundamentals(self, symbol: str) -> FundamentalsResponse:
		seed = int(hashlib.md5(symbol.encode("utf-8")).hexdigest()[:8], 16)
		pe = round(8 + (seed % 2200) / 100, 2)
		eps = round(1 + (seed % 1300) / 100, 2)
		market_cap = float(1_000_000_000 + (seed % 9_000_000_000))
		return FundamentalsResponse(
			symbol=symbol,
			provider="mock",
			company_name=f"{symbol} Holdings",
			sector="Technology",
			industry="Software",
			market_cap=market_cap,
			pe_ratio=pe,
			eps=eps,
			dividend_yield=round((seed % 400) / 100, 2),
			additional_metrics={"note": "Mock fundamentals for test mode"},
		)

	def _mock_quote(self, symbol: str) -> MarketQuote:
		# Deterministic pseudo-pricing gives stable test responses per symbol.
		digest = hashlib.md5(symbol.encode("utf-8")).hexdigest()
		seed = int(digest[:8], 16)

		base_price = 50 + (seed % 45000) / 100
		raw_change = ((seed >> 3) % 2001 - 1000) / 100
		percent_change = (raw_change / base_price) * 100

		return MarketQuote(
			symbol=symbol,
			price=round(base_price, 2),
			change=round(raw_change, 2),
			percent_change=round(percent_change, 2),
			as_of=datetime.now(UTC),
		)

	@staticmethod
	def _safe_parse_dt(raw_value: str | None) -> datetime:
		if not raw_value:
			return datetime.now(UTC)
		try:
			return datetime.fromisoformat(raw_value.replace("Z", "+00:00"))
		except ValueError:
			return datetime.now(UTC)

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
