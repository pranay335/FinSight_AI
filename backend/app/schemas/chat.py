from datetime import datetime

from pydantic import BaseModel, Field


class ChatHistoryItem(BaseModel):
	role: str = Field(description="chat role, usually user or assistant")
	content: str = Field(min_length=1, description="message content")


class ChatRequest(BaseModel):
	query: str = Field(min_length=1, description="user query")
	chat_history: list[ChatHistoryItem] = Field(default_factory=list)
	use_rag: bool = Field(default=True)


class ChatResponse(BaseModel):
	answer: str
	source: str = Field(description="llm or fallback")
	tools_used: list[str] = Field(default_factory=list)
	timestamp: datetime = Field(default_factory=datetime.utcnow)


class KnowledgeIngestRequest(BaseModel):
	document_id: str = Field(min_length=1)
	text: str = Field(min_length=1)
	metadata: dict[str, str] = Field(default_factory=dict)


class KnowledgeIngestResponse(BaseModel):
	document_id: str
	chunks_added: int


class KnowledgeQueryRequest(BaseModel):
	query: str = Field(min_length=1)
	top_k: int | None = Field(default=None, ge=1, le=10)


class KnowledgeQueryItem(BaseModel):
	document_id: str
	score: float
	content: str
	metadata: dict[str, str] = Field(default_factory=dict)


class KnowledgeQueryResponse(BaseModel):
	query: str
	results: list[KnowledgeQueryItem]
