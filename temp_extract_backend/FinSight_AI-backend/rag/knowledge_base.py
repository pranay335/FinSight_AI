"""
FinSight AI — ChromaDB Knowledge Base Loader & Retriever
Loads rag_001 to rag_008 from the official JSON and provides hybrid retrieval.
"""

import json
import os
import sys
import hashlib

import chromadb
from chromadb.config import Settings
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain.schema import Document
from langchain_core.embeddings import Embeddings
from rich.console import Console
from rich.progress import track

import config

console = Console()


class DeterministicFallbackEmbeddings(Embeddings):
    """Offline-safe deterministic embeddings (384-dim) for degraded-mode retrieval."""

    def __init__(self, dim: int = 384):
        self.dim = dim

    def _embed_text(self, text: str) -> list[float]:
        vec = [0.0] * self.dim
        if not text:
            return vec

        # Simple hashed token accumulator; deterministic and dependency-free.
        tokens = text.lower().split()
        for token in tokens:
            digest = hashlib.sha256(token.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:2], "big") % self.dim
            sign = 1.0 if digest[2] % 2 == 0 else -1.0
            vec[idx] += sign

        norm = sum(v * v for v in vec) ** 0.5
        if norm > 0:
            vec = [v / norm for v in vec]
        return vec

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self._embed_text(t) for t in texts]

    def embed_query(self, text: str) -> list[float]:
        return self._embed_text(text)


def _patch_posthog_capture_compat() -> None:
    """Patch posthog.capture signature for newer posthog versions used with Chroma 0.6.x."""
    try:
        import posthog  # type: ignore
    except Exception:
        return

    # Telemetry is disabled for this app; make capture a no-op to avoid noisy non-fatal warnings.
    def _noop_capture(*args, **kwargs):
        return None

    posthog.capture = _noop_capture


def _load_json_kb() -> list[dict]:
    """Load the raw JSON knowledge base chunks."""
    if not os.path.exists(config.KB_PATH):
        console.print(f"[red]❌ Knowledge base not found at: {config.KB_PATH}[/red]")
        sys.exit(1)

    with open(config.KB_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    return data["chunks"]


def _build_documents(chunks: list[dict]) -> list[Document]:
    """Convert JSON chunks into LangChain Document objects."""
    docs = []
    for chunk in chunks:
        doc = Document(
            page_content=chunk["content"],
            metadata={
                "chunk_id":    chunk["chunk_id"],
                "title":       chunk["title"],
                "source":      chunk["source"],
                "source_url":  chunk.get("source_url", ""),
                "category":    chunk["category"],
                "trust_score": chunk["trust_score"],
                "date":        chunk["date"],
                "keywords":    ", ".join(chunk.get("keywords", [])),
            },
        )
        docs.append(doc)
    return docs


def get_embedding_function():
    """Return embedding function with offline-first behavior."""
    console.print(f"[cyan]⚙  Loading embedding model: {config.EMBEDDING_MODEL}[/cyan]")

    # 1) Preferred path: local files only to avoid startup network retries.
    if config.EMBEDDING_LOCAL_ONLY:
        try:
            return HuggingFaceEmbeddings(
                model_name=config.EMBEDDING_MODEL,
                model_kwargs={"device": "cpu", "local_files_only": True},
                encode_kwargs={"normalize_embeddings": True},
            )
        except Exception as e:
            console.print(
                f"[yellow]⚠ Local embedding cache unavailable ({e}).[/yellow]"
            )
            if not config.EMBEDDING_ALLOW_ONLINE_FALLBACK:
                console.print(
                    "[yellow]⚠ Using offline fallback embeddings (degraded retrieval quality).[/yellow]"
                )
                return DeterministicFallbackEmbeddings()

    # 2) Optional path: online download/load if explicitly allowed.
    if config.EMBEDDING_ALLOW_ONLINE_FALLBACK:
        try:
            return HuggingFaceEmbeddings(
                model_name=config.EMBEDDING_MODEL,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True},
            )
        except Exception as e:
            console.print(
                f"[yellow]⚠ Online embedding load failed ({e}). Using offline fallback embeddings.[/yellow]"
            )
            return DeterministicFallbackEmbeddings()

    # 3) Final fallback.
    console.print(
        "[yellow]⚠ Falling back to offline deterministic embeddings.[/yellow]"
    )
    return DeterministicFallbackEmbeddings()


def init_vectorstore(force_reload: bool = False) -> Chroma:
    """
    Initialize ChromaDB vector store.
    - If the collection already exists and force_reload=False → use existing.
    - Otherwise → embed and persist all regulatory chunks.
    Returns a Chroma instance ready for retrieval.
    """
    _patch_posthog_capture_compat()
    embeddings = get_embedding_function()

    # Check if already populated
    chroma_client = chromadb.PersistentClient(
        path=config.CHROMA_DB_PATH,
        settings=Settings(anonymized_telemetry=False),
    )

    # Chroma v0.6+ returns list[str], older versions may return collection objects.
    existing_collections = [
        c if isinstance(c, str) else c.name
        for c in chroma_client.list_collections()
    ]

    if config.CHROMA_COLLECTION in existing_collections and not force_reload:
        col = chroma_client.get_collection(config.CHROMA_COLLECTION)
        count = col.count()
        if count > 0:
            console.print(
                f"[green]✅ ChromaDB collection '{config.CHROMA_COLLECTION}' "
                f"already loaded ({count} documents).[/green]"
            )
            vectorstore = Chroma(
                client=chroma_client,
                collection_name=config.CHROMA_COLLECTION,
                embedding_function=embeddings,
            )
            return vectorstore

    # Build and ingest documents
    console.print("[yellow]📚 Loading regulatory knowledge base into ChromaDB...[/yellow]")
    chunks = _load_json_kb()
    docs   = _build_documents(chunks)

    console.print(f"[cyan]   Embedding {len(docs)} regulatory chunks...[/cyan]")

    vectorstore = Chroma.from_documents(
        documents=docs,
        embedding=embeddings,
        client=chroma_client,
        collection_name=config.CHROMA_COLLECTION,
        collection_metadata={"hnsw:space": "cosine"},
    )

    console.print(
        f"[green]✅ {len(docs)} regulatory chunks embedded into ChromaDB.[/green]"
    )
    return vectorstore


def get_retriever(vectorstore: Chroma, k: int = 3):
    """
    Return a retriever with MMR (Maximum Marginal Relevance) for diversity.
    k = number of chunks to return per query.
    """
    return vectorstore.as_retriever(
        search_type="mmr",
        search_kwargs={"k": k, "fetch_k": 10, "lambda_mult": 0.7},
    )


def add_user_approved_documents(
    vectorstore: Chroma,
    content: str,
    metadata: dict,
) -> str:
    """
    Store a user-approved external data snippet into ChromaDB.
    Returns the new document ID.
    """
    doc = Document(page_content=content, metadata=metadata)
    ids = vectorstore.add_documents([doc])
    console.print(f"[green]✅ Stored with ID: {ids[0]}[/green]")
    return ids[0]


def retrieve_with_metadata_filter(
    vectorstore: Chroma,
    query: str,
    category_filter: str | None = None,
    min_trust_score: int = 0,
    k: int = 4,
) -> list[Document]:
    """
    Hybrid retrieval: vector similarity + optional metadata filters.
    Supports filtering by RBI/SEBI category and minimum trust score.
    """
    where_clause = {}
    if category_filter:
        where_clause["category"] = {"$eq": category_filter}
    if min_trust_score > 0:
        where_clause["trust_score"] = {"$gte": min_trust_score}

    if where_clause:
        results = vectorstore.similarity_search(
            query=query,
            k=k,
            filter=where_clause,
        )
    else:
        results = vectorstore.similarity_search(query=query, k=k)

    return results
