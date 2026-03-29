import time
from threading import Lock

from fastapi import APIRouter

from app.schemas.chat import ChatRequest, ChatResponse
from agent.finsight_agent import build_agent, run_query_with_trace
from agent.intent_router import route_intent_to_api
from rag.knowledge_base import init_vectorstore
import config

router = APIRouter()

_ROLE_MAP = {
    "retail": "retail_investor",
    "advisor": "financial_advisor",
    "pm": "portfolio_manager",
}

_LIVE_MARKERS = (
    "live",
    "latest",
    "current",
    "today",
    "now",
    "real-time",
    "realtime",
    "price",
    "quote",
    "intraday",
)

_state_lock = Lock()
_vectorstore = None
_session_context_agents = {}


def _get_vectorstore():
    global _vectorstore
    with _state_lock:
        if _vectorstore is None:
            _vectorstore = init_vectorstore(force_reload=False)
        return _vectorstore


def _is_live_request(message: str) -> bool:
    q = message.lower()
    return any(marker in q for marker in _LIVE_MARKERS)


def _context_agent_for(session_id: str, role_key: str):
    cache_key = (session_id, role_key)
    with _state_lock:
        cached = _session_context_agents.get(cache_key)
    if cached is not None:
        return cached

    # Build outside lock to avoid lock contention/deadlocks during vector init.
    agent = build_agent(role_key, _get_vectorstore(), mode="context_only")

    with _state_lock:
        _session_context_agents[cache_key] = agent
        return _session_context_agents[cache_key]


def _extract_tool_calls(trace: dict):
    tool_calls = []
    for step in trace.get("intermediate_steps", [])[:3]:
        try:
            action, _observation = step
            tool_name = getattr(action, "tool", "")
            if tool_name:
                tool_calls.append(str(tool_name))
        except Exception:
            continue
    return tool_calls


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    start = time.perf_counter()

    session_id = payload.session_id or "default"
    role_key = _ROLE_MAP.get(payload.role, "retail_investor")
    message = payload.user_message.strip()

    if not message:
        return ChatResponse(
            assistant_message="Please enter a question.",
            fallback_used=True,
            citations=[],
            latency_ms=int((time.perf_counter() - start) * 1000),
            error="empty_message",
        )

    if not config.GROQ_API_KEY:
        return ChatResponse(
            assistant_message=(
                "LLM backend key is not configured. Please set GROQ_API_KEY in backend/.env "
                "and restart the backend."
            ),
            fallback_used=True,
            citations=[],
            latency_ms=int((time.perf_counter() - start) * 1000),
            error="missing_groq_api_key",
        )

    try:
        used_fallback_mode = False

        if _is_live_request(message):
            try:
                route_plan = route_intent_to_api(message)
                selected_api = route_plan.get("selected_api", {}).get("api_name")
                agent = build_agent(
                    role_key,
                    _get_vectorstore(),
                    mode="live_data",
                    selected_api=selected_api if selected_api else None,
                )
                trace = run_query_with_trace(agent, message)
            except Exception:
                # If live tools are unavailable, degrade gracefully to context mode.
                used_fallback_mode = True
                agent = _context_agent_for(session_id, role_key)
                trace = run_query_with_trace(agent, message)
        else:
            agent = _context_agent_for(session_id, role_key)
            trace = run_query_with_trace(agent, message)

        output = trace.get("output", "No response generated.")
        tool_calls = _extract_tool_calls(trace)

        return ChatResponse(
            assistant_message=output,
            fallback_used=used_fallback_mode,
            citations=tool_calls,
            latency_ms=int((time.perf_counter() - start) * 1000),
            error=None,
        )
    except Exception as exc:
        return ChatResponse(
            assistant_message=(
                "I could not reach the intelligence engine right now. "
                "Please try again in a moment."
            ),
            fallback_used=True,
            citations=[],
            latency_ms=int((time.perf_counter() - start) * 1000),
            error=str(exc),
        )
