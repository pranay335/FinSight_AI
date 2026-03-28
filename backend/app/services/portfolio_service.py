from __future__ import annotations

from app.schemas.portfolio import PortfolioOverviewResponse, RiskMetrics


class PortfolioService:
    def get_overview(self, role: str) -> PortfolioOverviewResponse:
        return PortfolioOverviewResponse(
            role=role,
            holdings=[
                {
                    "ticker": "RELIANCE",
                    "name": "Reliance Industries",
                    "sector": "Energy",
                    "weight": 14.2,
                    "targetWeight": 12,
                    "currentValue": 852000,
                    "pnl": 112000,
                    "pnlPct": 15.1,
                },
                {
                    "ticker": "HDFCBANK",
                    "name": "HDFC Bank",
                    "sector": "Financials",
                    "weight": 12.8,
                    "targetWeight": 12,
                    "currentValue": 768000,
                    "pnl": -28000,
                    "pnlPct": -3.5,
                },
                {
                    "ticker": "INFY",
                    "name": "Infosys",
                    "sector": "IT",
                    "weight": 10.4,
                    "targetWeight": 10,
                    "currentValue": 624000,
                    "pnl": 94000,
                    "pnlPct": 17.7,
                },
            ],
            riskMetrics=RiskMetrics(
                sharpe=1.42,
                beta=0.87,
                var95=240000,
                maxDrawdown=-8.3,
            ),
            rebalancingSuggestions=[
                {
                    "sector": "Technology/IT",
                    "type": "overweight",
                    "deviation": 12.4,
                    "action": "Reduce",
                    "amount": 410000,
                    "urgency": "high",
                },
                {
                    "sector": "Healthcare",
                    "type": "underweight",
                    "deviation": -5.8,
                    "action": "Add",
                    "amount": 230000,
                    "urgency": "medium",
                },
            ],
            alerts=[
                {
                    "id": 1,
                    "severity": "high",
                    "message": "HDFC Bank exceeds single-stock threshold.",
                    "timestamp": "2h ago",
                },
                {
                    "id": 2,
                    "severity": "medium",
                    "message": "IT sector concentration above target band.",
                    "timestamp": "5h ago",
                },
            ],
        )

