from __future__ import annotations

from datetime import UTC, datetime

import httpx

from app.core.config import settings
from app.schemas.macro import MacroIndicator


class MacroService:
    def __init__(self) -> None:
        self._use_mock = settings.use_mock_macro_data
        self._finnhub_base = settings.finnhub_base_url.rstrip("/")
        self._finnhub_key = settings.finnhub_api_key
        self._fmp_base = settings.fmp_base_url.rstrip("/")
        self._fmp_key = settings.fmp_api_key

    def get_macro_indicators(self, country: str = "IN") -> list[MacroIndicator]:
        clean_country = country.upper().strip() or "IN"
        if self._use_mock:
            return self._mock_indicators(clean_country)

        indicators = self._fetch_finnhub_economic_calendar(clean_country)
        if indicators:
            return indicators

        indicators = self._fetch_fmp_economic_calendar(clean_country)
        if indicators:
            return indicators

        return self._mock_indicators(clean_country)

    def _fetch_finnhub_economic_calendar(self, country: str) -> list[MacroIndicator]:
        if not self._finnhub_key:
            return []

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.get(
                    f"{self._finnhub_base}/calendar/economic",
                    params={"token": self._finnhub_key},
                )
                response.raise_for_status()
                payload = response.json()
        except Exception:
            return []

        events = payload.get("economicCalendar", []) if isinstance(payload, dict) else []
        indicators: list[MacroIndicator] = []
        for event in events[:20]:
            event_country = str(event.get("country", "")).upper()
            if country and event_country and event_country != country:
                continue
            name = event.get("event")
            if not name:
                continue
            indicators.append(
                MacroIndicator(
                    name=str(name),
                    value=str(event.get("actual") or event.get("forecast") or "n/a"),
                    unit=event.get("unit"),
                    country=event_country or country,
                    provider="finnhub",
                    as_of=self._safe_parse_dt(event.get("time")),
                )
            )
        return indicators

    def _fetch_fmp_economic_calendar(self, country: str) -> list[MacroIndicator]:
        if not self._fmp_key:
            return []

        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.get(
                    f"{self._fmp_base}/economic_calendar",
                    params={"apikey": self._fmp_key},
                )
                response.raise_for_status()
                payload = response.json()
        except Exception:
            return []

        events = payload if isinstance(payload, list) else []
        indicators: list[MacroIndicator] = []
        for event in events[:20]:
            event_country = str(event.get("country", "")).upper()
            if country and event_country and event_country != country:
                continue
            name = event.get("event") or event.get("indicator")
            if not name:
                continue
            indicators.append(
                MacroIndicator(
                    name=str(name),
                    value=str(event.get("actual") or event.get("estimate") or "n/a"),
                    unit=event.get("unit"),
                    country=event_country or country,
                    provider="fmp",
                    as_of=self._safe_parse_dt(event.get("date")),
                )
            )
        return indicators

    @staticmethod
    def _mock_indicators(country: str) -> list[MacroIndicator]:
        now = datetime.now(UTC)
        return [
            MacroIndicator(
                name="Policy Repo Rate",
                value="6.50",
                unit="%",
                country=country,
                provider="mock-rbi",
                as_of=now,
            ),
            MacroIndicator(
                name="CPI Inflation",
                value="5.10",
                unit="% YoY",
                country=country,
                provider="mock-macro",
                as_of=now,
            ),
            MacroIndicator(
                name="GDP Growth",
                value="7.00",
                unit="%",
                country=country,
                provider="mock-macro",
                as_of=now,
            ),
        ]

    @staticmethod
    def _safe_parse_dt(raw_value: str | None) -> datetime:
        if not raw_value:
            return datetime.now(UTC)
        try:
            return datetime.fromisoformat(str(raw_value).replace("Z", "+00:00"))
        except ValueError:
            return datetime.now(UTC)
