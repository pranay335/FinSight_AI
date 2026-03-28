from __future__ import annotations

import re

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

from app.core.config import settings
from app.schemas.chat import ChatHistoryItem, ChatResponse
from app.services.macro_service import MacroService
from app.services.market_service import MarketService
from app.services.news_service import NewsService
from app.services.rag_service import RAGService


class LLMService:
	def __init__(
		self,
		market_service: MarketService,
		news_service: NewsService,
		macro_service: MacroService,
		rag_service: RAGService,
	) -> None:
		self.market_service = market_service
		self.news_service = news_service
		self.macro_service = macro_service
		self.rag_service = rag_service
		self._llm = self._build_llm_client()

	def chat(self, query: str, chat_history: list[ChatHistoryItem], use_rag: bool = True) -> ChatResponse:
		tools_used: list[str] = []
		context_parts: list[str] = []

		symbol = self._extract_symbol(query)
		lowered_query = query.lower()

		if any(token in lowered_query for token in ["price", "quote", "stock", "market"]):
			quote = self.market_service.get_quote(symbol)
			tools_used.append("market_quote")
			context_parts.append(
				f"Market quote for {quote.symbol}: price={quote.price}, change={quote.change}, "
				f"percent_change={quote.percent_change}%."
			)

		if any(token in lowered_query for token in ["pe", "eps", "fundamental", "valuation", "ratio"]):
			fundamentals = self.market_service.get_fundamentals(symbol)
			tools_used.append("fundamentals_lookup")
			context_parts.append(
				f"Fundamentals for {fundamentals.symbol} from {fundamentals.provider}: "
				f"PE={fundamentals.pe_ratio}, EPS={fundamentals.eps}, "
				f"MarketCap={fundamentals.market_cap}, Sector={fundamentals.sector}."
			)

		if any(token in lowered_query for token in ["news", "headline", "latest"]):
			headlines = self.news_service.get_news(symbol, limit=3)
			tools_used.append("news_lookup")
			if headlines:
				formatted_headlines = "\n".join(
					f"- {item.headline} ({item.source})" for item in headlines
				)
				context_parts.append(f"Latest headlines for {symbol}:\n{formatted_headlines}")

		if any(token in lowered_query for token in ["macro", "inflation", "gdp", "repo", "rbi"]):
			indicators = self.macro_service.get_macro_indicators(country="IN")
			tools_used.append("macro_indicators")
			macro_blob = "\n".join(
				f"- {indicator.name}: {indicator.value} {indicator.unit or ''} ({indicator.provider})"
				for indicator in indicators[:5]
			)
			context_parts.append(f"Macro indicators:\n{macro_blob}")

		if use_rag:
			rag_hits = self.rag_service.query(query, top_k=settings.rag_top_k)
			if rag_hits:
				tools_used.append("rag_retrieval")
				rag_context = "\n".join(
					f"- [{hit.document_id}] {hit.content}" for hit in rag_hits
				)
				context_parts.append(f"Knowledge context:\n{rag_context}")

		history_blob = self._history_to_text(chat_history)
		context_blob = "\n\n".join(context_parts) if context_parts else "No external context gathered."

		if self._llm and not settings.use_llm_fallback:
			answer = self._run_langchain(query=query, history=history_blob, context=context_blob)
			return ChatResponse(answer=answer, source="llm", tools_used=tools_used)

		fallback_answer = self._fallback_answer(query=query, context=context_blob)
		return ChatResponse(answer=fallback_answer, source="fallback", tools_used=tools_used)

	@staticmethod
	def _extract_symbol(query: str) -> str:
		symbols = re.findall(r"\b[A-Z]{1,5}\b", query)
		if symbols:
			return symbols[0]
		return "SPY"

	@staticmethod
	def _history_to_text(chat_history: list[ChatHistoryItem]) -> str:
		if not chat_history:
			return ""
		return "\n".join(f"{item.role}: {item.content}" for item in chat_history)

	@staticmethod
	def _build_llm_client() -> ChatOpenAI | None:
		if not settings.openai_api_key:
			return None
		return ChatOpenAI(api_key=settings.openai_api_key, model=settings.openai_model, temperature=0.2)

	def _run_langchain(self, query: str, history: str, context: str) -> str:
		prompt = ChatPromptTemplate.from_messages(
			[
				(
					"system",
					"You are FinSight, a concise financial assistant. Use provided context and be explicit when data is mock or estimated.",
				),
				(
					"human",
					"Conversation history:\n{history}\n\nExternal context:\n{context}\n\nUser question:\n{query}",
				),
			]
		)
		chain = prompt | self._llm | StrOutputParser()
		return chain.invoke({"history": history, "context": context, "query": query})

	@staticmethod
	def _fallback_answer(query: str, context: str) -> str:
		return (
			"Fallback mode is active (no paid LLM call). "
			"Here is the best available answer from internal tools and knowledge context.\n\n"
			f"Question: {query}\n\n"
			f"Context:\n{context}"
		)
