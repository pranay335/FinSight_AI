from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, List, Any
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
    aum_managed: Optional[Decimal] = None # For Advisors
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
    
    metrics: dict = Field(default_factory=dict)
    holdings: List[dict] = Field(default_factory=list)
    sector_allocation: List[dict] = Field(default_factory=list)
    equity_curve: List[dict] = Field(default_factory=list)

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
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "alerts"

class NewsSignal(Document):
    published_at: datetime
    source: str
    headline: str
    summary: str
    verification: str # "verified", "unverified", "suspicious"
    credibility_score: int
    category: str
    tags: List[str] = Field(default_factory=list)
    related_tickers: List[str] = Field(default_factory=list)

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
    compliance_flag: bool = False

    class Settings:
        name = "advisor_clients"

class ComplianceRecord(Document):
    user_id: Any
    user_role: str
    audit_date: datetime = Field(default_factory=datetime.utcnow)
    score: int = 0
    status: str = "compliant"
    checklist: List[dict] = Field(default_factory=list)
    deadlines: List[dict] = Field(default_factory=list)

    class Settings:
        name = "compliance_records"
