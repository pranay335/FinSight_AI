from datetime import datetime, date
from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict
from beanie import Document
from decimal import Decimal

class User(Document):
    email: str
    password_hash: str
    name: str
    role: str # "retail_investor", "financial_advisor", "portfolio_manager"
    avatar_initials: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    
    # Optional greeting caches
    greeting_name: Optional[str] = None
    portfolio_summary: Optional[Dict[str, Any]] = None # {"total_value": Decimal, "daily_change_pct": Float, "currency": String}
    aum_managed: Optional[Decimal] = None # For Advisors
    client_count: Optional[int] = None # For Advisors
    total_aum: Optional[Decimal] = None # For PMs
    ai_health_score: Optional[int] = None # For PMs

    class Settings:
        name = "users"

class Portfolio(Document):
    user_id: Any # Link to User
    owner_role: str
    portfolio_name: str = "Main Portfolio"
    benchmark: str = "NIFTY 500"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    total_value: Decimal = Decimal("0.0")
    daily_pnl: Decimal = Decimal("0.0")
    daily_pnl_pct: float = 0.0
    total_pnl: Decimal = Decimal("0.0")
    total_pnl_pct: float = 0.0
    
    metrics: dict = Field(default_factory=dict)
    holdings: List[dict] = Field(default_factory=list)
    sector_allocation: List[dict] = Field(default_factory=list)
    equity_curve: List[dict] = Field(default_factory=list)
    
    compliance_status: Optional[str] = None # "compliant", "tech_overweight", "rebalance_available"
    health_score: Optional[int] = None

    class Settings:
        name = "portfolios"

class ChatSession(Document):
    user_id: Any
    role: str
    title: str = "New Conversation"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    messages: List[dict] = Field(default_factory=list)
    quick_suggestions: List[str] = Field(default_factory=list)

    class Settings:
        name = "chat_sessions"

class Alert(Document):
    user_id: Any
    type: str # "portfolio_risk", "news_verified", etc.
    severity: str # "critical", "warning", etc.
    title: str
    body: str
    ticker: Optional[str] = None
    action_url: Optional[str] = None
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    user_alert_prefs: Optional[Any] = None # Link to settings

    class Settings:
        name = "alerts"

class NewsSignal(Document):
    published_at: datetime
    source: str
    headline: str
    summary: str
    full_text_url: Optional[str] = None
    image_url: Optional[str] = None
    verification: str # "verified", "unverified", "suspicious"
    credibility_score: int
    category: str
    tags: List[str] = Field(default_factory=list)
    related_tickers: List[str] = Field(default_factory=list)
    flag_reason: Optional[str] = None
    do_not_trade: Optional[bool] = None
    views: Optional[int] = 0
    sources_count: Optional[int] = 1

    class Settings:
        name = "news_signals"

class AdvisorClient(Document):
    advisor_id: Any
    client_name: str
    client_email: str
    risk_profile: str
    portfolio_id: Optional[Any] = None
    aum: Decimal = Decimal("0.0")
    ytd_return: float = 0.0
    health_score: Optional[int] = None
    compliance_flag: bool = False
    rebalance_flag: bool = False
    onboarded_at: Optional[datetime] = None
    last_review: Optional[datetime] = None
    suitability: Optional[dict] = None # {"risk_score": int, "objectives": List[str], "horizon_yrs": int, "kyc_verified": bool}
    contact: Optional[dict] = None # {"phone": str, "dob": date, "pan": str}

    class Settings:
        name = "advisor_clients"

class ComplianceRecord(Document):
    user_id: Any
    user_role: str
    audit_date: datetime = Field(default_factory=datetime.utcnow)
    score: int = 0
    status: str = "compliant"
    checklist: List[dict] = Field(default_factory=list)
    audit_trail: List[dict] = Field(default_factory=list)
    deadlines: List[dict] = Field(default_factory=list)

    class Settings:
        name = "compliance_records"

class FundUniverse(Document):
    fund_name: str
    fund_house: str
    category: str # "large_cap", "mid_cap", "small_cap", "debt", "hybrid", "thematic"
    aum_cr: Decimal
    nav: Decimal
    inception_date: Optional[date] = None
    performance: dict = Field(default_factory=dict) # return_1y, return_3y, etc.
    top_holdings: List[dict] = Field(default_factory=list)
    risk_level: str
    ratings: dict = Field(default_factory=dict)
    manager_name: Optional[str] = None
    last_nav_date: Optional[date] = None

    class Settings:
        name = "fund_universe"

class StressScenario(Document):
    user_id: Any
    portfolio_id: Any
    scenario_name: str
    is_preset: bool = False
    run_at: datetime = Field(default_factory=datetime.utcnow)
    params: dict = Field(default_factory=dict)
    result: dict = Field(default_factory=dict)

    class Settings:
        name = "stress_scenarios"

class AppSettings(Document):
    user_id: Any
    notifications: dict = Field(default_factory=lambda: {
        "portfolio_risk": True,
        "new_rbi_sebi": True,
        "suspicious_stocks": True,
        "portfolio_rebalancing": True,
        "email_digest": False,
        "push_notifications": True
    })
    display: dict = Field(default_factory=lambda: {
        "currency": "INR",
        "date_format": "DD MMM YYYY",
        "theme": "light"
    })
    security: dict = Field(default_factory=lambda: {
        "two_factor_enabled": False,
        "last_password_change": None,
        "active_sessions": 1
    })

    class Settings:
        name = "settings"
