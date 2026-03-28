from functools import lru_cache

from app.services.llm_service import LLMService
from app.services.macro_service import MacroService
from app.services.market_service import MarketService
from app.services.news_service import NewsService
from app.services.rag_service import RAGService
from app.services.regulatory_service import RegulatoryService


@lru_cache
def get_market_service() -> MarketService:
	return MarketService()


@lru_cache
def get_news_service() -> NewsService:
	return NewsService()


@lru_cache
def get_macro_service() -> MacroService:
	return MacroService()


@lru_cache
def get_regulatory_service() -> RegulatoryService:
	return RegulatoryService()


@lru_cache
def get_rag_service() -> RAGService:
	return RAGService()


@lru_cache
def get_llm_service() -> LLMService:
	return LLMService(
		market_service=get_market_service(),
		news_service=get_news_service(),
		macro_service=get_macro_service(),
		rag_service=get_rag_service(),
	)
