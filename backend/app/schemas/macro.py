from datetime import datetime

from pydantic import BaseModel, Field


class MacroIndicator(BaseModel):
    name: str
    value: str
    unit: str | None = None
    country: str = "IN"
    provider: str
    as_of: datetime


class MacroIndicatorResponse(BaseModel):
    country: str
    indicators: list[MacroIndicator] = Field(default_factory=list)

