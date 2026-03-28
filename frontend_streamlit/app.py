from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

import httpx
import pandas as pd
import streamlit as st

st.set_page_config(
    page_title="FinSight QA Console",
    page_icon="FS",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.markdown(
    """
<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
    --fs-bg: #f4efe6;
    --fs-panel: #fffdfa;
    --fs-panel-2: #f8f3eb;
    --fs-text: #1f2a2e;
    --fs-accent: #0f766e;
    --fs-accent-soft: #d7f2ef;
    --fs-warn: #c2410c;
    --fs-border: #d7d0c2;
}

html, body, [class*="css"]  {
    font-family: 'Space Grotesk', sans-serif;
}

[data-testid="stAppViewContainer"] {
    background:
        radial-gradient(circle at 8% 5%, #c7efe8 0%, rgba(199, 239, 232, 0.35) 23%, transparent 55%),
        radial-gradient(circle at 95% 0%, #ffd7c2 0%, rgba(255, 215, 194, 0.25) 24%, transparent 60%),
        linear-gradient(140deg, #f8f4ec 0%, #f4efe6 55%, #e9e6df 100%);
    color: var(--fs-text);
}

[data-testid="stHeader"] {
    background: transparent;
}

.block-container {
    padding-top: 1.2rem;
    padding-bottom: 2rem;
}

.fs-hero {
    background: linear-gradient(120deg, #0f766e 0%, #136f63 45%, #3b5f7f 100%);
    color: #fefefe;
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 16px;
    padding: 1.1rem 1.2rem;
    margin-bottom: 0.8rem;
    box-shadow: 0 12px 28px rgba(19, 46, 64, 0.18);
    animation: fsFadeIn 420ms ease-out;
}

.fs-hero h1 {
    margin: 0;
    font-size: 1.55rem;
    line-height: 1.2;
}

.fs-hero p {
    margin: 0.42rem 0 0;
    opacity: 0.93;
}

[data-testid="stMetric"] {
    background: var(--fs-panel);
    border: 1px solid var(--fs-border);
    border-radius: 12px;
    padding: 0.85rem;
    box-shadow: 0 4px 16px rgba(17, 24, 39, 0.05);
}

[data-testid="stSidebar"] {
    background: linear-gradient(180deg, #fff7eb 0%, #f6efe6 100%);
    border-right: 1px solid var(--fs-border);
}

[data-testid="stSidebar"] * {
    color: var(--fs-text);
}

.stTabs [data-baseweb="tab"] {
    font-weight: 600;
}

.stTabs [aria-selected="true"] {
    color: var(--fs-accent) !important;
}

.stCodeBlock pre, code {
    font-family: 'JetBrains Mono', monospace;
}

.fs-note {
    background: var(--fs-accent-soft);
    border: 1px solid #9ed6cf;
    border-radius: 10px;
    padding: 0.65rem 0.8rem;
}

@keyframes fsFadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
}
</style>
""",
    unsafe_allow_html=True,
)


def _init_state() -> None:
    if "chat_history" not in st.session_state:
        st.session_state.chat_history = []
    if "chat_input_value" not in st.session_state:
        st.session_state.chat_input_value = ""


def _to_number(value: Any) -> float | None:
    try:
        if value is None or value == "":
            return None
        return float(value)
    except (TypeError, ValueError):
        return None


def _build_url(base_url: str, path: str) -> str:
    clean = path.strip()
    if clean.startswith("http://") or clean.startswith("https://"):
        return clean
    if not clean.startswith("/"):
        clean = f"/{clean}"
    return f"{base_url.rstrip('/')}{clean}"


def _parse_json_input(raw: str, *, empty_default: Any) -> tuple[Any, str | None]:
    stripped = raw.strip()
    if not stripped:
        return empty_default, None
    try:
        return json.loads(stripped), None
    except json.JSONDecodeError as exc:
        return None, f"Invalid JSON: {exc}"


def _call_api(
    *,
    method: str,
    base_url: str,
    path: str,
    timeout_seconds: int,
    params: dict[str, Any] | None = None,
    payload: dict[str, Any] | None = None,
) -> dict[str, Any]:
    url = _build_url(base_url, path)
    started = datetime.now(timezone.utc)
    try:
        with httpx.Client(timeout=float(timeout_seconds)) as client:
            response = client.request(method=method.upper(), url=url, params=params, json=payload)

        elapsed_ms = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
        parsed_json: Any | None = None
        if response.text:
            try:
                parsed_json = response.json()
            except Exception:
                parsed_json = None

        return {
            "ok": response.is_success,
            "method": method.upper(),
            "url": url,
            "status_code": response.status_code,
            "elapsed_ms": elapsed_ms,
            "json": parsed_json,
            "text": response.text,
            "error": None,
        }
    except Exception as exc:
        elapsed_ms = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
        return {
            "ok": False,
            "method": method.upper(),
            "url": url,
            "status_code": None,
            "elapsed_ms": elapsed_ms,
            "json": None,
            "text": "",
            "error": str(exc),
        }


def _render_result(result: dict[str, Any], title: str) -> None:
    if result.get("ok"):
        st.success(f"{title} succeeded")
    else:
        status = result.get("status_code")
        if status is not None:
            st.error(f"{title} failed with status {status}")
        else:
            st.error(f"{title} failed")

    meta_cols = st.columns(3)
    meta_cols[0].caption(f"Method: {result.get('method', 'NA')}")
    meta_cols[1].caption(f"Status: {result.get('status_code', 'NA')}")
    meta_cols[2].caption(f"Latency: {result.get('elapsed_ms', 'NA')} ms")
    st.caption(f"URL: {result.get('url', '')}")

    if result.get("error"):
        st.warning(result["error"])

    payload = result.get("json")
    if payload is not None:
        st.json(payload)
    elif result.get("text"):
        st.code(str(result["text"]), language="text")


_init_state()

st.markdown(
    """
<section class="fs-hero">
  <h1>FinSight QA Console</h1>
  <p>One place to test every currently implemented backend feature before integrating your production frontend.</p>
</section>
""",
    unsafe_allow_html=True,
)

st.sidebar.header("Connection")
backend_url = st.sidebar.text_input("Backend base URL", value="http://127.0.0.1:8000")
api_prefix = st.sidebar.text_input("API prefix", value="/api/v1")
timeout_seconds = st.sidebar.slider("HTTP timeout (seconds)", min_value=3, max_value=60, value=20)

st.sidebar.markdown("### Quick checks")
if st.sidebar.button("GET /"):
    st.session_state.sidebar_result = _call_api(
        method="GET",
        base_url=backend_url,
        path="/",
        timeout_seconds=timeout_seconds,
    )
if st.sidebar.button("GET /health"):
    st.session_state.sidebar_result = _call_api(
        method="GET",
        base_url=backend_url,
        path="/health",
        timeout_seconds=timeout_seconds,
    )
if st.sidebar.button("Integration health"):
    st.session_state.sidebar_result = _call_api(
        method="GET",
        base_url=backend_url,
        path=f"{api_prefix}/health/integration",
        timeout_seconds=timeout_seconds,
    )

if "sidebar_result" in st.session_state:
    with st.sidebar.expander("Last quick-check response", expanded=False):
        result = st.session_state.sidebar_result
        st.write({
            "ok": result.get("ok"),
            "status_code": result.get("status_code"),
            "latency_ms": result.get("elapsed_ms"),
        })

tabs = st.tabs([
    "System",
    "Chat",
    "Knowledge",
    "Market",
    "News",
    "Portfolio",
    "Macro",
    "Regulatory",
    "API Playground",
])
(
    tab_system,
    tab_chat,
    tab_knowledge,
    tab_market,
    tab_news,
    tab_portfolio,
    tab_macro,
    tab_regulatory,
    tab_playground,
) = tabs

with tab_system:
    st.subheader("Backend status and readiness")
    c1, c2, c3 = st.columns(3)

    with c1:
        if st.button("Check root endpoint", key="system_root_btn"):
            st.session_state.system_root_result = _call_api(
                method="GET",
                base_url=backend_url,
                path="/",
                timeout_seconds=timeout_seconds,
            )

    with c2:
        if st.button("Check /health", key="system_health_btn"):
            st.session_state.system_health_result = _call_api(
                method="GET",
                base_url=backend_url,
                path="/health",
                timeout_seconds=timeout_seconds,
            )

    with c3:
        if st.button("Run integration diagnostic", key="system_integration_btn"):
            st.session_state.system_integration_result = _call_api(
                method="GET",
                base_url=backend_url,
                path=f"{api_prefix}/health/integration",
                timeout_seconds=timeout_seconds,
            )

    if "system_root_result" in st.session_state:
        with st.expander("Root response", expanded=False):
            _render_result(st.session_state.system_root_result, "Root endpoint")

    if "system_health_result" in st.session_state:
        with st.expander("Health response", expanded=False):
            _render_result(st.session_state.system_health_result, "Health endpoint")

    if "system_integration_result" in st.session_state:
        result = st.session_state.system_integration_result
        _render_result(result, "Integration health")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            st.markdown('<div class="fs-note">Live vs mock indicators and backend capabilities.</div>', unsafe_allow_html=True)
            live = payload.get("live_status", {}) if isinstance(payload.get("live_status"), dict) else {}
            rag = payload.get("rag", {}) if isinstance(payload.get("rag"), dict) else {}
            cred = payload.get("credibility", {}) if isinstance(payload.get("credibility"), dict) else {}

            m1, m2, m3, m4 = st.columns(4)
            m1.metric("Market data", "LIVE" if live.get("market") else "MOCK")
            m2.metric("News data", "LIVE" if live.get("news") else "MOCK")
            m3.metric("Macro data", "LIVE" if live.get("macro") else "MOCK")
            m4.metric("RAG backend", str(rag.get("backend", "unknown")).upper())

            n1, n2, n3 = st.columns(3)
            n1.metric("OpenAI configured", "Yes" if payload.get("openai_configured") else "No")
            n2.metric("LLM fallback", "Enabled" if payload.get("llm_fallback") else "Disabled")
            n3.metric(
                "News scraping",
                "Enabled" if cred.get("news_scraping_enabled") else "Disabled",
            )

with tab_chat:
    st.subheader("AI financial assistant test")
    st.caption("Endpoint: POST /chat")

    chat_col1, chat_col2 = st.columns([4, 1])
    with chat_col1:
        use_rag = st.checkbox("Use RAG context", value=True)
    with chat_col2:
        if st.button("Clear history", key="chat_clear_btn"):
            st.session_state.chat_history = []
            st.session_state.chat_last_result = None

    query = st.text_area(
        "Query",
        key="chat_input_value",
        placeholder="Example: Give me latest price and news for AAPL",
        height=90,
    )

    if st.button("Send chat request", key="chat_send_btn"):
        if not query.strip():
            st.warning("Please enter a query.")
        else:
            payload = {
                "query": query.strip(),
                "chat_history": st.session_state.chat_history,
                "use_rag": use_rag,
            }
            with st.spinner("Calling chat endpoint..."):
                result = _call_api(
                    method="POST",
                    base_url=backend_url,
                    path=f"{api_prefix}/chat",
                    timeout_seconds=timeout_seconds,
                    payload=payload,
                )
            st.session_state.chat_last_result = result
            if result.get("ok") and isinstance(result.get("json"), dict):
                response_payload = result["json"]
                answer = str(response_payload.get("answer", ""))
                st.session_state.chat_history.append({"role": "user", "content": query.strip()})
                st.session_state.chat_history.append({"role": "assistant", "content": answer})
                st.session_state.chat_input_value = ""

    if st.session_state.chat_history:
        st.markdown("### Conversation")
        for message in st.session_state.chat_history:
            role = str(message.get("role", "assistant"))
            content = str(message.get("content", ""))
            with st.chat_message("assistant" if role != "user" else "user"):
                st.write(content)

    if st.session_state.get("chat_last_result"):
        result = st.session_state.chat_last_result
        if result.get("ok") and isinstance(result.get("json"), dict):
            payload = result["json"]
            tools_used = payload.get("tools_used", [])
            c1, c2 = st.columns(2)
            c1.metric("Response source", str(payload.get("source", "unknown")))
            c2.metric("Tools used", str(len(tools_used)))
            if tools_used:
                st.caption("Tools: " + ", ".join(str(tool) for tool in tools_used))
        with st.expander("Raw chat response", expanded=False):
            _render_result(result, "Chat request")

with tab_knowledge:
    st.subheader("Knowledge base ingest and query")
    st.caption("Endpoints: POST /chat/knowledge/ingest, POST /chat/knowledge/query")

    ingest_col, query_col = st.columns(2)

    with ingest_col:
        st.markdown("#### Ingest document")
        doc_id = st.text_input("Document ID", value="master-plan", key="knowledge_doc_id")
        doc_text = st.text_area(
            "Document text",
            key="knowledge_doc_text",
            height=170,
            placeholder="Paste text to store in RAG index",
        )
        metadata_raw = st.text_area(
            "Metadata (JSON object)",
            value='{"source": "streamlit-tester"}',
            key="knowledge_metadata_json",
            height=90,
        )
        if st.button("Ingest document", key="knowledge_ingest_btn"):
            metadata, metadata_error = _parse_json_input(metadata_raw, empty_default={})
            if metadata_error:
                st.error(metadata_error)
            elif not isinstance(metadata, dict):
                st.error("Metadata must be a JSON object.")
            else:
                payload = {
                    "document_id": doc_id,
                    "text": doc_text,
                    "metadata": {str(k): str(v) for k, v in metadata.items()},
                }
                st.session_state.knowledge_ingest_result = _call_api(
                    method="POST",
                    base_url=backend_url,
                    path=f"{api_prefix}/chat/knowledge/ingest",
                    timeout_seconds=timeout_seconds,
                    payload=payload,
                )

        if "knowledge_ingest_result" in st.session_state:
            _render_result(st.session_state.knowledge_ingest_result, "Knowledge ingest")

    with query_col:
        st.markdown("#### Query knowledge")
        knowledge_query = st.text_input(
            "Query",
            value="What does FinSight help with?",
            key="knowledge_query_text",
        )
        use_default_top_k = st.checkbox("Use backend default top_k", value=True, key="knowledge_default_topk")
        top_k = st.slider("top_k", min_value=1, max_value=10, value=3, key="knowledge_topk")
        if st.button("Query knowledge", key="knowledge_query_btn"):
            payload: dict[str, Any] = {"query": knowledge_query}
            if not use_default_top_k:
                payload["top_k"] = top_k
            st.session_state.knowledge_query_result = _call_api(
                method="POST",
                base_url=backend_url,
                path=f"{api_prefix}/chat/knowledge/query",
                timeout_seconds=timeout_seconds,
                payload=payload,
            )

        if "knowledge_query_result" in st.session_state:
            result = st.session_state.knowledge_query_result
            _render_result(result, "Knowledge query")
            payload = result.get("json")
            if result.get("ok") and isinstance(payload, dict):
                results = payload.get("results", [])
                if isinstance(results, list) and results:
                    preview_rows = []
                    for item in results:
                        preview_rows.append(
                            {
                                "document_id": item.get("document_id"),
                                "score": item.get("score"),
                                "content_preview": str(item.get("content", ""))[:180],
                            }
                        )
                    st.dataframe(pd.DataFrame(preview_rows), use_container_width=True)

with tab_market:
    st.subheader("Market data tests")
    st.caption("Endpoints: GET /market/quote/{symbol}, /market/ohlc/{symbol}, /market/fundamentals/{symbol}")

    symbol = st.text_input("Symbol", value="AAPL", key="market_symbol").upper().strip()
    market_subtabs = st.tabs(["Quote", "OHLC", "Fundamentals"])

    with market_subtabs[0]:
        if st.button("Fetch quote", key="market_quote_btn"):
            st.session_state.market_quote_result = _call_api(
                method="GET",
                base_url=backend_url,
                path=f"{api_prefix}/market/quote/{symbol}",
                timeout_seconds=timeout_seconds,
            )

        if "market_quote_result" in st.session_state:
            result = st.session_state.market_quote_result
            _render_result(result, "Market quote")
            payload = result.get("json")
            if result.get("ok") and isinstance(payload, dict):
                quote = payload.get("quote", {}) if isinstance(payload.get("quote"), dict) else {}
                price = _to_number(quote.get("price"))
                pct = _to_number(quote.get("percent_change"))
                delta = _to_number(quote.get("change"))
                d1, d2, d3 = st.columns(3)
                d1.metric("Price", f"${price:,.2f}" if price is not None else "NA")
                d2.metric("Percent change", f"{pct:.2f}%" if pct is not None else "NA")
                d3.metric("Absolute change", f"{delta:.2f}" if delta is not None else "NA")
                st.caption(f"As of: {quote.get('as_of', 'NA')}")

    with market_subtabs[1]:
        interval = st.selectbox(
            "Interval",
            options=["1min", "5min", "15min", "30min", "45min", "1h", "2h", "4h", "1day", "1week", "1month"],
            index=8,
            key="market_ohlc_interval",
        )
        limit = st.slider("Limit", min_value=5, max_value=200, value=60, key="market_ohlc_limit")
        if st.button("Fetch OHLC", key="market_ohlc_btn"):
            st.session_state.market_ohlc_result = _call_api(
                method="GET",
                base_url=backend_url,
                path=f"{api_prefix}/market/ohlc/{symbol}",
                timeout_seconds=timeout_seconds,
                params={"interval": interval, "limit": limit},
            )

        if "market_ohlc_result" in st.session_state:
            result = st.session_state.market_ohlc_result
            _render_result(result, "Market OHLC")
            payload = result.get("json")
            if result.get("ok") and isinstance(payload, dict):
                candles = payload.get("candles", [])
                if isinstance(candles, list) and candles:
                    df = pd.DataFrame(candles)
                    if "timestamp" in df.columns:
                        df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
                        df = df.dropna(subset=["timestamp"]).sort_values("timestamp")
                    if not df.empty and "close" in df.columns:
                        st.line_chart(df.set_index("timestamp")[["close"]])
                        st.caption(
                            f"Provider: {payload.get('provider', 'unknown')} | Returned candles: {len(df)}"
                        )
                    st.dataframe(df, use_container_width=True, height=260)
                else:
                    st.info("No candles returned.")

    with market_subtabs[2]:
        if st.button("Fetch fundamentals", key="market_fundamentals_btn"):
            st.session_state.market_fundamentals_result = _call_api(
                method="GET",
                base_url=backend_url,
                path=f"{api_prefix}/market/fundamentals/{symbol}",
                timeout_seconds=timeout_seconds,
            )

        if "market_fundamentals_result" in st.session_state:
            result = st.session_state.market_fundamentals_result
            _render_result(result, "Market fundamentals")
            payload = result.get("json")
            if result.get("ok") and isinstance(payload, dict):
                f1, f2, f3, f4 = st.columns(4)
                market_cap = _to_number(payload.get("market_cap"))
                pe_ratio = _to_number(payload.get("pe_ratio"))
                eps = _to_number(payload.get("eps"))
                dividend = _to_number(payload.get("dividend_yield"))
                f1.metric("Provider", str(payload.get("provider", "NA")))
                f2.metric("P/E ratio", f"{pe_ratio:.2f}" if pe_ratio is not None else "NA")
                f3.metric("EPS", f"{eps:.2f}" if eps is not None else "NA")
                f4.metric("Dividend", f"{dividend:.2f}" if dividend is not None else "NA")
                st.write(
                    {
                        "symbol": payload.get("symbol"),
                        "company_name": payload.get("company_name"),
                        "sector": payload.get("sector"),
                        "industry": payload.get("industry"),
                        "market_cap": market_cap,
                    }
                )
                extras = payload.get("additional_metrics")
                if isinstance(extras, dict) and extras:
                    st.markdown("Additional metrics")
                    st.dataframe(
                        pd.DataFrame(list(extras.items()), columns=["metric", "value"]),
                        use_container_width=True,
                    )

with tab_news:
    st.subheader("News and credibility tests")
    st.caption("Endpoints: GET /news/{symbol}, POST /news/credibility/score")

    n1, n2, n3 = st.columns(3)
    with n1:
        news_symbol = st.text_input("Symbol", value="AAPL", key="news_symbol").upper().strip()
    with n2:
        news_limit = st.slider("Limit", min_value=1, max_value=20, value=5, key="news_limit")
    with n3:
        from_days = st.slider("From days", min_value=1, max_value=30, value=7, key="news_days")

    if st.button("Fetch news", key="news_fetch_btn"):
        st.session_state.news_result = _call_api(
            method="GET",
            base_url=backend_url,
            path=f"{api_prefix}/news/{news_symbol}",
            timeout_seconds=timeout_seconds,
            params={"limit": news_limit, "from_days": from_days},
        )

    if "news_result" in st.session_state:
        result = st.session_state.news_result
        _render_result(result, "News feed")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            items = payload.get("items", [])
            if isinstance(items, list) and items:
                table_rows = []
                for item in items:
                    table_rows.append(
                        {
                            "headline": item.get("headline"),
                            "source": item.get("source"),
                            "credibility_score": item.get("credibility_score"),
                            "credibility_label": item.get("credibility_label"),
                            "published_at": item.get("published_at"),
                        }
                    )
                st.dataframe(pd.DataFrame(table_rows), use_container_width=True)

                for index, item in enumerate(items, start=1):
                    headline = str(item.get("headline", "Untitled"))
                    source = str(item.get("source", "unknown"))
                    with st.expander(f"{index}. {headline} ({source})"):
                        st.write(str(item.get("summary", "")))
                        link = item.get("url")
                        if link:
                            st.markdown(f"[Open article]({link})")
                        c1, c2, c3 = st.columns(3)
                        c1.metric("Credibility score", str(item.get("credibility_score", "NA")))
                        c2.metric("Credibility label", str(item.get("credibility_label", "NA")))
                        c3.metric("Sentiment", str(item.get("sentiment_label", "NA")))
                        reasons = item.get("credibility_reasons", [])
                        if reasons:
                            st.markdown("Reasons")
                            for reason in reasons:
                                st.write(f"- {reason}")
            else:
                st.info("No news items returned.")

    st.divider()
    st.markdown("#### Standalone credibility scoring")
    cs_headline = st.text_input(
        "Headline",
        value="AAPL announces expanded AI roadmap for enterprise clients",
        key="cred_score_headline",
    )
    cs_summary = st.text_area(
        "Summary",
        value="The company announced a staged rollout and included revenue guidance details.",
        key="cred_score_summary",
        height=90,
    )
    cs_source = st.text_input("Source", value="Reuters", key="cred_score_source")
    cs_url = st.text_input("URL (optional)", value="https://www.reuters.com", key="cred_score_url")
    cs_peer_count = st.number_input("Peer count", min_value=0, max_value=20, value=2, step=1, key="cred_score_peer")

    if st.button("Score credibility", key="credibility_score_btn"):
        payload: dict[str, Any] = {
            "headline": cs_headline,
            "summary": cs_summary,
            "source": cs_source,
            "peer_count": int(cs_peer_count),
        }
        if cs_url.strip():
            payload["url"] = cs_url.strip()
        st.session_state.credibility_result = _call_api(
            method="POST",
            base_url=backend_url,
            path=f"{api_prefix}/news/credibility/score",
            timeout_seconds=timeout_seconds,
            payload=payload,
        )

    if "credibility_result" in st.session_state:
        result = st.session_state.credibility_result
        _render_result(result, "Credibility score")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            c1, c2, c3 = st.columns(3)
            c1.metric("Score", str(payload.get("credibility_score", "NA")))
            c2.metric("Label", str(payload.get("credibility_label", "NA")))
            c3.metric("Sentiment", str(payload.get("sentiment_label", "NA")))
            reasons = payload.get("credibility_reasons", [])
            if isinstance(reasons, list) and reasons:
                st.markdown("Reasoning")
                for reason in reasons:
                    st.write(f"- {reason}")

with tab_portfolio:
    st.subheader("Portfolio snapshot test")
    st.caption("Endpoint: POST /portfolio/snapshot")

    default_positions = [
        {"symbol": "AAPL", "quantity": 10, "average_cost": 180},
        {"symbol": "MSFT", "quantity": 5, "average_cost": 370},
    ]
    positions_raw = st.text_area(
        "Positions JSON (array of objects)",
        value=json.dumps(default_positions, indent=2),
        key="portfolio_positions_json",
        height=180,
    )

    if st.button("Run snapshot", key="portfolio_snapshot_btn"):
        positions, parse_error = _parse_json_input(positions_raw, empty_default=[])
        if parse_error:
            st.error(parse_error)
        elif not isinstance(positions, list):
            st.error("Positions JSON must be an array.")
        else:
            st.session_state.portfolio_result = _call_api(
                method="POST",
                base_url=backend_url,
                path=f"{api_prefix}/portfolio/snapshot",
                timeout_seconds=timeout_seconds,
                payload={"positions": positions},
            )

    if "portfolio_result" in st.session_state:
        result = st.session_state.portfolio_result
        _render_result(result, "Portfolio snapshot")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            p1, p2, p3, p4 = st.columns(4)
            p1.metric("Market value", f"${payload.get('total_market_value', 0):,.2f}")
            p2.metric("Cost basis", f"${payload.get('total_cost_basis', 0):,.2f}")
            p3.metric("Unrealized P/L", f"${payload.get('unrealized_pnl', 0):,.2f}")
            p4.metric("P/L %", f"{payload.get('unrealized_pnl_pct', 0):,.2f}%")

with tab_macro:
    st.subheader("Macro indicators test")
    st.caption("Endpoint: GET /macro/indicators")

    macro_country = st.text_input("Country code", value="IN", key="macro_country_input").upper().strip()
    if st.button("Fetch macro indicators", key="macro_fetch_btn"):
        st.session_state.macro_result = _call_api(
            method="GET",
            base_url=backend_url,
            path=f"{api_prefix}/macro/indicators",
            timeout_seconds=timeout_seconds,
            params={"country": macro_country},
        )

    if "macro_result" in st.session_state:
        result = st.session_state.macro_result
        _render_result(result, "Macro indicators")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            indicators = payload.get("indicators", [])
            if isinstance(indicators, list) and indicators:
                st.dataframe(pd.DataFrame(indicators), use_container_width=True)
            else:
                st.info("No macro indicators returned.")

with tab_regulatory:
    st.subheader("Regulatory CSV ingest test")
    st.caption("Endpoint: POST /regulatory/rbi/ingest-csv")

    csv_url = st.text_input(
        "CSV URL",
        value="https://raw.githubusercontent.com/plotly/datasets/master/finance-charts-apple.csv",
        key="regulatory_csv_url",
    )
    max_rows = st.number_input("Max rows", min_value=1, max_value=5000, value=100, step=10, key="regulatory_max_rows")

    if st.button("Ingest CSV", key="regulatory_ingest_btn"):
        st.session_state.regulatory_result = _call_api(
            method="POST",
            base_url=backend_url,
            path=f"{api_prefix}/regulatory/rbi/ingest-csv",
            timeout_seconds=timeout_seconds,
            payload={"csv_url": csv_url, "max_rows": int(max_rows)},
        )

    if "regulatory_result" in st.session_state:
        result = st.session_state.regulatory_result
        _render_result(result, "Regulatory CSV ingest")
        payload = result.get("json")
        if result.get("ok") and isinstance(payload, dict):
            d1, d2 = st.columns(2)
            d1.metric("Rows loaded", str(payload.get("rows_loaded", 0)))
            d2.metric("Column count", str(len(payload.get("columns", []))))
            preview = payload.get("preview", [])
            if isinstance(preview, list) and preview:
                st.dataframe(pd.DataFrame(preview), use_container_width=True)

with tab_playground:
    st.subheader("Raw API playground")
    st.caption("Use this for direct ad-hoc endpoint testing.")

    method = st.selectbox("Method", options=["GET", "POST", "PUT", "PATCH", "DELETE"], key="play_method")
    default_path = f"{api_prefix}/health/integration"
    path = st.text_input("Path", value=default_path, key="play_path")
    params_raw = st.text_area("Query params JSON", value="{}", key="play_params", height=100)
    body_raw = st.text_area("Request body JSON", value="{}", key="play_body", height=120)

    if st.button("Send request", key="play_send_btn"):
        params, params_error = _parse_json_input(params_raw, empty_default={})
        body, body_error = _parse_json_input(body_raw, empty_default={})

        if params_error:
            st.error(f"Params error: {params_error}")
        elif body_error:
            st.error(f"Body error: {body_error}")
        elif not isinstance(params, dict):
            st.error("Params must be a JSON object.")
        elif not isinstance(body, dict):
            st.error("Body must be a JSON object.")
        else:
            payload = body if method in {"POST", "PUT", "PATCH", "DELETE"} else None
            st.session_state.play_result = _call_api(
                method=method,
                base_url=backend_url,
                path=path,
                timeout_seconds=timeout_seconds,
                params=params,
                payload=payload,
            )

    if "play_result" in st.session_state:
        _render_result(st.session_state.play_result, "Playground request")
