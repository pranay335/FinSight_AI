"""
FinSight AI — /chat HTTP endpoint
Wraps the LangChain agent for web access.
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))))))

import config
from rag.knowledge_base import init_vectorstore, add_user_approved_documents
from agent.finsight_agent import build_agent, run_query_with_trace
from agent.intent_router import route_intent_to_api
from datetime import date
import time, json

router = APIRouter()

# Lazy-load vectorstore once at startup
_vectorstore = None
_agents = {}   # role -> AgentExecutor

class ChatRequest(BaseModel):
    message: str
    role: str = "retail_investor"
    history: List[dict] = []

class ChatResponse(BaseModel):
    reply: str
    citations: List[str] = []
    tool_trace: List[dict] = []
    route: Optional[str] = None

def _get_vectorstore():
    global _vectorstore
    if _vectorstore is None:
        _vectorstore = init_vectorstore()
    return _vectorstore

def _get_agent(role: str, key_index: int = 0):
    global _agents
    cache_key = f"{role}_{key_index}"
    if cache_key not in _agents:
        vs = _get_vectorstore()
        api_key_to_use = config.GROQ_API_KEYS[key_index] if key_index < len(config.GROQ_API_KEYS) else None
        _agents[cache_key] = build_agent(role, vs, mode="context_only", api_key=api_key_to_use)
    return _agents[cache_key]

@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    vs = _get_vectorstore()
    route_plan = route_intent_to_api(req.message)
    selected_api = route_plan.get("selected_api", {}).get("api_name", "")

    live_markers = ["live", "latest", "current", "today", "now", "price", "quote"]
    is_live = any(m in req.message.lower() for m in live_markers)

    keys = getattr(config, "GROQ_API_KEYS", [])
    if not keys:
        return ChatResponse(reply="Agent error: No GROQ_API_KEYS configured.", route="error")

    last_error = None
    for i, current_key in enumerate(keys):
        try:
            if is_live and selected_api:
                agent = build_agent(req.role, vs, mode="live_data", selected_api=selected_api, api_key=current_key)
                route_label = f"live_data:{selected_api} (key_{i})"
            else:
                agent = _get_agent(req.role, i)
                route_label = f"context_only (key_{i})"

            history_lines = []
            for turn in req.history[-6:]:
                r = turn.get("role", "")
                c = str(turn.get("content", ""))[:600]
                if r == "user":
                    history_lines.append(f"User: {c}")
                elif r in ("ai", "assistant"):
                    history_lines.append(f"Assistant: {c}")

            effective_query = req.message
            if history_lines:
                effective_query = (
                    f"{req.message}\n\nRecent conversation:\n"
                    + "\n".join(history_lines)
                    + "\n\nInstruction: Use chat history as context."
                )

            result = run_query_with_trace(agent, effective_query)
            reply = result.get("output", "No response generated.")
            steps = result.get("intermediate_steps", [])

            tool_trace = []
            for step in steps[:4]:
                try:
                    action, obs = step
                    tool_trace.append({
                        "tool": str(getattr(action, "tool", "")),
                        "observation": str(obs)[:400],
                    })
                except Exception:
                    pass

            payload = json.dumps({
                "role": req.role,
                "user_query": req.message,
                "assistant_response": reply,
            }, ensure_ascii=False)[:5000]
            add_user_approved_documents(vs, payload, {
                "source": "FinSight Web Chat",
                "source_url": "",
                "category": "USER_INPUT",
                "trust_score": 65,
                "date": date.today().isoformat(),
                "chunk_id": f"web_{int(time.time()*1000)%100000000}",
                "title": "Web Chat Turn",
            })

            return ChatResponse(reply=reply, tool_trace=tool_trace, route=route_label)

        except Exception as e:
            last_error = e
            err_str = str(e).lower()
            # If rate limit or invalid key is hit, try the next key
            if "rate limit" in err_str or "429" in err_str or "unauthorized" in err_str or "invalid_api_key" in err_str or "key" in err_str:
                print(f"[Warning] Key {i} failed ({err_str[:40]}), trying next key...")
                continue
            else:
                # Other error, drop out and return
                break

    return ChatResponse(
        reply=f"Agent error after trying all {len(keys)} keys: {str(last_error)[:200]}. Please try again.",
        route="error"
    )
