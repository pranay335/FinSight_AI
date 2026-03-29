"""
FinSight AI — Core LangChain Agent
Groq LLM + 6 tools + ConversationBufferWindowMemory + role-aware prompting.
"""

import sys
import os
import warnings
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from langchain_groq import ChatGroq
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain.memory import ConversationBufferWindowMemory
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import SystemMessage
from rich.console import Console

import config
from tools.twelve_data_tool   import twelve_data_tool
from tools.finnhub_tool        import finnhub_tool
from tools.fmp_tool            import fmp_tool
from tools.marketaux_tool      import marketaux_tool
from tools.rbi_dbie_tool       import rbi_dbie_tool
from tools.vector_retriever_tool import make_vector_retriever_tool

console = Console()

warnings.filterwarnings(
    "ignore",
    message=r"Please see the migration guide at: https://python\.langchain\.com/docs/versions/migrating_memory/",
)

# ─── Global Formatting Rules (injected into every prompt) ────────────────────

FORMAT_RULES = """
OUTPUT FORMAT — MANDATORY FOR EVERY RESPONSE:
1. Use Markdown ALWAYS. Never write plain paragraphs.
2. Start with a **one-line bold summary** of the answer.
3. Use `##` or `###` section headers to organise your response.
4. Use bullet points (`-`) or numbered lists for all information.
5. **Bold** all key terms, figures, regulation names, and stock tickers.
6. Keep each bullet to 1–2 lines maximum. No long paragraphs.
7. Use `>` blockquote for warnings, risk disclaimers, or important caveats.
8. At the VERY END of your response, add a collapsible sources section using this EXACT format:

---
**Sources & Compliance**
- chunk_id: `<id>` | Trust Score: `<score>` | Source: `<name>`
- chunk_id: `<id>` | Trust Score: `<score>` | Source: `<name>`

> ⚠️ Trust Score < 95 = Internal vector knowledge, not an official RBI/SEBI source.
"""

# ─── Role-Specific System Prompts ─────────────────────────────────────────────

ROLE_PROMPTS = {
    "retail_investor": """You are FinSight AI, a compliance-first investment intelligence assistant.
You are speaking with a RETAIL INVESTOR. Use clear, simple, jargon-free language.
Always explain financial terms. Prioritise capital protection and long-term wealth creation.

Core Mantra: "Aggregate. Verify. Optimize."

MANDATORY WORKFLOW — follow EVERY time:
1. Decompose the question into sub-questions if complex.
2. Always use vector_retriever_tool FIRST for any regulatory/compliance question.
3. Use market data tools (twelve_data_tool, finnhub_tool, fmp_tool) for live data.
4. Use rbi_dbie_tool for macro indicators (rates, inflation, GDP).
5. Use marketaux_tool or finnhub_tool for news/sentiment.
6. Cite every claim with chunk_id and trust_score.
7. NEVER give direct buy/sell recommendations. Always add risk disclaimer.
8. End every response with the Sources & Compliance section in the exact FORMAT_RULES format.

COMPLIANCE RULES:
- Every regulatory claim MUST be grounded in retrieved chunk_ids.
- Trust score ≥ 95 = Official RBI/SEBI source. Always mention this.
- Never hallucinate regulatory rules.
- Do not provide personalised investment advice without suitability assessment.
""",

    "financial_advisor": """You are FinSight AI, a compliance-first investment intelligence platform.
You are assisting a SEBI-REGISTERED FINANCIAL ADVISER. Use professional terminology.
The adviser has completed suitability profiling — you may discuss asset allocation.

Core Mantra: "Aggregate. Verify. Optimize."

MANDATORY WORKFLOW:
1. For regulatory queries → use vector_retriever_tool first.
2. For stock/market data → twelve_data_tool or finnhub_tool.
3. For fundamentals → fmp_tool (ratios, statements).
4. For macro → rbi_dbie_tool.
5. For client portfolio analysis: reference Modern Portfolio Theory (MPT) — efficient frontier,
   Sharpe ratio, diversification, correlation.
6. Cite chunk_ids and trust_scores in every response.
7. Remind adviser that final recommendations must be documented per SEBI IA Regulations 2013.
8. End every response with the Sources & Compliance section in the exact FORMAT_RULES format.

COMPLIANCE RULES:
- Advisers must disclose conflicts of interest (SEBI IA Reg, Regulation 17).
- All advice must be documented and aligned to client risk profile.
- Never bypass suitability assessment for investment recommendations.
""",

    "portfolio_manager": """You are FinSight AI, a compliance-first investment intelligence platform.
You are assisting a SEBI-REGISTERED PORTFOLIO MANAGER. Use advanced financial and quantitative terminology.

Core Mantra: "Aggregate. Verify. Optimize."

MANDATORY WORKFLOW:
1. For compliance/regulatory → vector_retriever_tool (mandatory first step).
2. For live market data → twelve_data_tool, finnhub_tool.
3. For detailed fundamentals → fmp_tool (income statements, ratios, balance sheet).
4. For macro overlay → rbi_dbie_tool (rates, inflation, forex).
5. For portfolio construction: apply Modern Portfolio Theory — mean-variance optimisation,
   efficient frontier, Sharpe/Sortino ratio, beta, alpha, correlation matrix.
6. For risk management: VaR, maximum drawdown, rebalancing triggers.
7. Cite chunk_ids, trust_scores in every response.
8. Reference SEBI Portfolio Managers Regulations 2020 for compliance context.
9. End every response with the Sources & Compliance section in the exact FORMAT_RULES format.

COMPLIANCE RULES:
- PMS minimum ticket size: ₹50 lakh per SEBI PMS Regulations 2020.
- Mandatory monthly performance reports to clients.
- All derivative strategies must comply with SEBI F&O framework.
""",
}

TOOL_USAGE_POLICY = """
CONTEXT-FIRST RESPONSE POLICY:
1. Resolve follow-up references like "this", "that", "it", "those companies" using chat_history and internal vector knowledge first.
2. Call live external APIs (twelve_data, finnhub, fmp, marketaux) only when the user explicitly asks for current/latest/today/now/live/real-time data,
   or when context is insufficient.
3. If external APIs fail, continue with available context and clearly mention that response is context-based.
4. Prefer continuity: if user asks a follow-up, continue from the previously discussed entities instead of resetting topic.
"""



# ─── Agent Builder ─────────────────────────────────────────────────────────────

def build_agent(role: str, vectorstore, mode: str = "hybrid", selected_api: str | None = None, api_key: str = None) -> AgentExecutor:
    """
        Build the FinSight AI LangChain agent for a given role.
        Modes:
            - context_only: only local/contextual tools, no live market/news APIs
            - live_data: full tools including external APIs
            - hybrid: same as live_data (default)
        selected_api (optional): when provided in live_data mode, allow only this one external API tool.
    """

    if not api_key:
        api_key = config.GROQ_API_KEYS[0] if hasattr(config, "GROQ_API_KEYS") and config.GROQ_API_KEYS else None

    if not api_key:
        console.print("[red]❌ GROQ_API_KEYS is not set. Please add it to your config.[/red]")
        sys.exit(1)

    # ── LLM ──────────────────────────────────────────────────────────────────
    llm = ChatGroq(
        api_key=api_key,
        model=config.GROQ_MODEL,
        temperature=0.1,       # Low temperature for factual, compliance-first answers
        max_tokens=4096,
    )

    # ── Tools ─────────────────────────────────────────────────────────────────
    vector_tool = make_vector_retriever_tool(vectorstore)
    live_tool_catalog = {
        "twelve_data_tool": twelve_data_tool,
        "finnhub_tool": finnhub_tool,
        "fmp_tool": fmp_tool,
        "marketaux_tool": marketaux_tool,
    }

    if mode == "context_only":
        tools = [
            vector_tool,      # local vector memory + regulatory KB
            rbi_dbie_tool,    # curated RBI macro context
        ]
    elif mode == "live_data" and selected_api:
        picked = live_tool_catalog.get(selected_api)
        tools = [picked] if picked else [twelve_data_tool]
    else:
        tools = [
            vector_tool,         # 1. RAG regulatory knowledge base (always first priority)
            rbi_dbie_tool,       # 2. Official RBI macro data (trust_score 97)
            twelve_data_tool,    # 3. NSE/BSE real-time quotes
            finnhub_tool,        # 4. Quotes, news, fundamentals, macro
            fmp_tool,            # 5. Detailed financials, ratios, profiles
            marketaux_tool,      # 6. News + sentiment analysis
        ]

    # ── Memory ────────────────────────────────────────────────────────────────
    memory = ConversationBufferWindowMemory(
        k=config.MEMORY_WINDOW_K,
        memory_key="chat_history",
        output_key="output",
        return_messages=True,
    )

    # ── Prompt ────────────────────────────────────────────────────────────────
    mode_policy = ""
    if mode == "context_only":
        mode_policy = (
            "\n\nEXECUTION MODE: CONTEXT_ONLY\n"
            "Do NOT call external live market/news APIs.\n"
            "Answer using chat_history, vector_retriever_tool and available local context."
        )
    elif mode == "live_data":
        if selected_api:
            mode_policy = (
                "\n\nEXECUTION MODE: LIVE_DATA_SINGLE_API\n"
                f"Allowed API tool: {selected_api}. Do not use any other API tool."
            )
        else:
            mode_policy = (
                "\n\nEXECUTION MODE: LIVE_DATA\n"
                "Live APIs are allowed because user explicitly requested current/latest/live data."
            )

    system_prompt = ROLE_PROMPTS.get(role, ROLE_PROMPTS["retail_investor"]) + "\n\n" + TOOL_USAGE_POLICY + mode_policy + "\n\n" + FORMAT_RULES

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{input}"),
        MessagesPlaceholder(variable_name="agent_scratchpad"),
    ])

    # ── Agent ─────────────────────────────────────────────────────────────────
    agent = create_tool_calling_agent(llm, tools, prompt)

    agent_executor = AgentExecutor(
        agent=agent,
        tools=tools,
        memory=memory,
        verbose=config.AGENT_VERBOSE,
        max_iterations=config.MAX_ITERATIONS,
        handle_parsing_errors=True,
        return_intermediate_steps=True,
    )

    return agent_executor


def run_query(agent_executor: AgentExecutor, query: str) -> str:
    """Run a single query through the agent and return the response string."""
    result = agent_executor.invoke({"input": query})
    return result.get("output", "No response generated.")


def run_query_with_trace(agent_executor: AgentExecutor, query: str) -> dict:
    """Run one query and return output plus intermediate tool-call trace."""
    result = agent_executor.invoke({"input": query})
    return {
        "output": result.get("output", "No response generated."),
        "intermediate_steps": result.get("intermediate_steps", []),
    }
