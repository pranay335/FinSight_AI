from __future__ import annotations

import math
import re
from dataclasses import dataclass

from app.core.config import settings
from app.schemas.chat import KnowledgeQueryItem


@dataclass
class _Chunk:
	document_id: str
	content: str
	metadata: dict[str, str]


class RAGService:
	def __init__(self) -> None:
		self._chunks: list[_Chunk] = []

	def ingest_text(self, document_id: str, text: str, metadata: dict[str, str] | None = None) -> int:
		metadata = metadata or {}
		chunks = self._chunk_text(text)
		for chunk in chunks:
			self._chunks.append(_Chunk(document_id=document_id, content=chunk, metadata=metadata))
		return len(chunks)

	def query(self, query: str, top_k: int | None = None) -> list[KnowledgeQueryItem]:
		if not self._chunks:
			return []

		k = top_k or settings.rag_top_k
		query_tokens = self._tokenize(query)
		if not query_tokens:
			return []

		scored: list[tuple[float, _Chunk]] = []
		for chunk in self._chunks:
			score = self._token_overlap_score(query_tokens, self._tokenize(chunk.content))
			if score > 0:
				scored.append((score, chunk))

		scored.sort(key=lambda item: item[0], reverse=True)
		return [
			KnowledgeQueryItem(
				document_id=chunk.document_id,
				score=round(score, 4),
				content=chunk.content,
				metadata=chunk.metadata,
			)
			for score, chunk in scored[:k]
		]

	@staticmethod
	def _chunk_text(text: str, chunk_size: int = 500, overlap: int = 75) -> list[str]:
		if not text.strip():
			return []
		slices: list[str] = []
		cursor = 0
		while cursor < len(text):
			stop = min(len(text), cursor + chunk_size)
			chunk = text[cursor:stop].strip()
			if chunk:
				slices.append(chunk)
			if stop == len(text):
				break
			cursor = max(0, stop - overlap)
		return slices

	@staticmethod
	def _tokenize(text: str) -> set[str]:
		return set(re.findall(r"[a-zA-Z0-9]{2,}", text.lower()))

	@staticmethod
	def _token_overlap_score(query_tokens: set[str], chunk_tokens: set[str]) -> float:
		common = len(query_tokens.intersection(chunk_tokens))
		if common == 0:
			return 0.0
		# Mild length penalty keeps concise matches near the top.
		return common / math.sqrt(max(1, len(chunk_tokens)))
