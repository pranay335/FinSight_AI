from fastapi import APIRouter, Depends

from app.core.dependencies import get_llm_service, get_rag_service
from app.schemas.chat import (
	ChatRequest,
	ChatResponse,
	KnowledgeIngestRequest,
	KnowledgeIngestResponse,
	KnowledgeQueryRequest,
	KnowledgeQueryResponse,
)
from app.services.llm_service import LLMService
from app.services.rag_service import RAGService

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest, llm_service: LLMService = Depends(get_llm_service)) -> ChatResponse:
	return llm_service.chat(
		query=payload.query,
		chat_history=payload.chat_history,
		use_rag=payload.use_rag,
	)


@router.post("/knowledge/ingest", response_model=KnowledgeIngestResponse)
def ingest_knowledge(
	payload: KnowledgeIngestRequest,
	rag_service: RAGService = Depends(get_rag_service),
) -> KnowledgeIngestResponse:
	added = rag_service.ingest_text(
		document_id=payload.document_id,
		text=payload.text,
		metadata=payload.metadata,
	)
	return KnowledgeIngestResponse(document_id=payload.document_id, chunks_added=added)


@router.post("/knowledge/query", response_model=KnowledgeQueryResponse)
def query_knowledge(
	payload: KnowledgeQueryRequest,
	rag_service: RAGService = Depends(get_rag_service),
) -> KnowledgeQueryResponse:
	results = rag_service.query(query=payload.query, top_k=payload.top_k)
	return KnowledgeQueryResponse(query=payload.query, results=results)
