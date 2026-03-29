"""
Tool: vector_retriever_tool
Queries ChromaDB with the RBI/SEBI regulatory knowledge base.
This tool is injected as a closure so the vectorstore instance is shared.
"""

import json
from langchain.tools import tool
from langchain.schema import Document


def make_vector_retriever_tool(vectorstore):
    """
    Factory function that creates the vector_retriever_tool with a live vectorstore.
    Call this once during agent initialisation and pass the returned tool to the agent.
    """

    @tool
    def vector_retriever_tool(query: str) -> str:
        """
        Query the internal FinSight AI regulatory knowledge base (ChromaDB).
        Use this tool for ANY question involving:
          - RBI regulations, monetary policy, KYC/AML, FEMA, NBFC norms
          - SEBI regulations, LODR, mutual fund rules, insider trading, IA regulations
          - Compliance requirements, trust scores, official regulatory sources

        Input: A natural language question about regulations or compliance.
        Examples:
          - "What are the SEBI rules for investment advisers?"
          - "What is the RBI repo rate and how does it affect investments?"
          - "Explain SEBI LODR disclosure requirements"
          - "What are KYC norms for high-risk customers?"

        Returns JSON with matched regulatory chunks including chunk_id, source, trust_score.
        """
        from rag.knowledge_base import retrieve_with_metadata_filter

        # Detect category hints in the query
        q_lower = query.lower()
        category = None
        if any(k in q_lower for k in ["sebi", "investment adviser", "lodr", "mutual fund",
                                       "insider trading", "pit regulation", "listed entity"]):
            category = None  # let similarity search handle it; SEBI chunks dominate anyway
        if any(k in q_lower for k in ["rbi", "repo rate", "crr", "kyc", "aml", "nbfc",
                                       "monetary policy", "fema", "forex reserve"]):
            category = None

        try:
            docs: list[Document] = retrieve_with_metadata_filter(
                vectorstore=vectorstore,
                query=query,
                category_filter=category,
                min_trust_score=0,
                k=3,
            )
        except Exception as e:
            return json.dumps({"error": f"Retrieval failed: {str(e)}"})

        if not docs:
            return json.dumps({
                "result": "No matching regulatory documents found.",
                "suggestion": "Try rephrasing or use a more specific regulatory term.",
            })

        results = []
        for doc in docs:
            meta = doc.metadata
            results.append({
                "chunk_id":            meta.get("chunk_id", "unknown"),
                "title":               meta.get("title", ""),
                "source":              meta.get("source", ""),
                "source_url":          meta.get("source_url", ""),
                "category":            meta.get("category", ""),
                "trust_score":         meta.get("trust_score", 0),
                "date":                meta.get("date", ""),
                "keywords":            meta.get("keywords", ""),
                "content_excerpt":     doc.page_content[:600] + ("..." if len(doc.page_content) > 600 else ""),
            })

        return json.dumps({
            "query":            query,
            "retrieved_chunks": results,
            "total_retrieved":  len(results),
            "source":           "FinSight AI ChromaDB — RBI/SEBI Regulatory Knowledge Base",
            "trust_score":      max(r["trust_score"] for r in results),
        }, indent=2)

    return vector_retriever_tool
