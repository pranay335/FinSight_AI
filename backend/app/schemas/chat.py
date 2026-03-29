from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    user_message: str = Field(..., min_length=1, max_length=4000)
    role: Literal["retail", "advisor", "pm"] = "retail"
    session_id: str | None = Field(default=None, max_length=128)


class ChatResponse(BaseModel):
    assistant_message: str
    fallback_used: bool = False
    citations: list[str] = Field(default_factory=list)
    latency_ms: int
    error: str | None = None
