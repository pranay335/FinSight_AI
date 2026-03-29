from __future__ import annotations

import csv
import io

import httpx

from app.core.config import settings


class RegulatoryService:
    def __init__(self) -> None:
        self._use_mock = settings.use_mock_regulatory_data

    def ingest_rbi_csv(self, csv_url: str, max_rows: int = 100) -> tuple[int, list[str], list[dict[str, str]]]:
        try:
            with httpx.Client(timeout=20.0) as client:
                response = client.get(csv_url)
                response.raise_for_status()
                # Decode explicitly and preserve universal-newline handling for csv module.
                content = response.content.decode("utf-8", errors="replace")
        except Exception:
            if self._use_mock:
                return self._mock_result()
            return 0, [], []

        try:
            reader = csv.DictReader(io.StringIO(content, newline=""))
        except csv.Error:
            if self._use_mock:
                return self._mock_result()
            return 0, [], []
        rows: list[dict[str, str]] = []
        try:
            columns = reader.fieldnames or []
            for idx, row in enumerate(reader):
                if idx >= max_rows:
                    break
                rows.append({str(k): str(v) for k, v in row.items()})
        except csv.Error:
            if self._use_mock:
                return self._mock_result()
            return 0, [], []

        if not rows and self._use_mock:
            return self._mock_result()
        return len(rows), columns, rows[:10]

    @staticmethod
    def _mock_result() -> tuple[int, list[str], list[dict[str, str]]]:
        preview = [
            {
                "date": "2026-03-01",
                "series": "Repo Rate",
                "value": "6.50",
                "source": "RBI DBIE mock",
            },
            {
                "date": "2026-03-01",
                "series": "CPI Inflation",
                "value": "5.10",
                "source": "RBI DBIE mock",
            },
        ]
        return len(preview), ["date", "series", "value", "source"], preview
