"""
FinSight AI — Terminal REPL Entry Point
AI-CSPARC | Union Bank of India Hackathon

Run: python main.py

Workflow:
  1. Select your role (Retail Investor / Financial Adviser / Portfolio Manager)
  2. Regulatory knowledge base loads into ChromaDB
  3. Agent is initialised with Groq LLM + 6 tools
  4. Ask questions interactively
  5. External data fetched → shown → user approves to store in RAG
"""

import os
import sys
import json
import time
import re
from datetime import date

# Ensure project root is on the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from rich.console import Console
from rich.panel import Panel
from rich.text import Text
from rich.prompt import Prompt, Confirm
from rich.markdown import Markdown
from rich.rule import Rule
from rich.table import Table
from rich import box

import config
from rag.knowledge_base import (
    init_vectorstore,
    add_user_approved_documents,
    retrieve_with_metadata_filter,
)
from agent.finsight_agent import build_agent, run_query_with_trace
from agent.intent_router import route_intent_to_api

console = Console()

# ─── Banner ───────────────────────────────────────────────────────────────────

BANNER = """
███████╗██╗███╗   ██╗███████╗██╗ ██████╗ ██╗  ██╗████████╗     █████╗ ██╗
██╔════╝██║████╗  ██║██╔════╝██║██╔════╝ ██║  ██║╚══██╔══╝    ██╔══██╗██║
█████╗  ██║██╔██╗ ██║███████╗██║██║  ███╗███████║   ██║       ███████║██║
██╔══╝  ██║██║╚██╗██║╚════██║██║██║   ██║██╔══██║   ██║       ██╔══██║██║
██║     ██║██║ ╚████║███████║██║╚██████╔╝██║  ██║   ██║       ██║  ██║██║
╚═╝     ╚═╝╚═╝  ╚═══╝╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═╝   ╚═╝       ╚═╝  ╚═╝╚═╝
"""

ROLES = {
    "1": ("retail_investor",    "Retail Investor"),
    "2": ("financial_advisor",  "Financial Adviser (SEBI Registered)"),
    "3": ("portfolio_manager",  "Portfolio Manager (SEBI Registered)"),
}

COMMANDS = {
    "/help":    "Show available commands",
    "/role":    "Switch your role",
    "/reload":  "Reload & re-embed the knowledge base",
    "/store":   "Manually store text into the RAG knowledge base",
    "/history": "Show this session's conversation turns",
    "/exit":    "Exit FinSight AI",
    "/quit":    "Exit FinSight AI",
}


# ─── Helpers ──────────────────────────────────────────────────────────────────

def print_banner():
    console.print(Text(BANNER, style="bold cyan"))
    console.print(Panel(
        "[bold yellow]Aggregate. Verify. Optimize.[/bold yellow]\n"
        "[dim]Compliance-First AI Investment Intelligence | AI-CSPARC × Union Bank of India[/dim]",
        border_style="cyan", expand=False
    ))

def select_role() -> tuple[str, str]:
    console.print(Rule("[bold cyan]Select Your Role[/bold cyan]"))
    table = Table(box=box.SIMPLE, show_header=False)
    table.add_column("Key", style="bold yellow", width=4)
    table.add_column("Role", style="white")
    for key, (_, label) in ROLES.items():
        table.add_row(f"[{key}]", label)
    console.print(table)

    choice = Prompt.ask("[cyan]Enter role number[/cyan]", choices=["1","2","3"], default="1")
    role_key, role_label = ROLES[choice]
    console.print(f"[green]✔ Role set:[/green] [bold]{role_label}[/bold]\n")
    return role_key, role_label


def show_help():
    console.print(Rule("[bold cyan]Available Commands[/bold cyan]"))
    table = Table(box=box.SIMPLE)
    table.add_column("Command", style="bold yellow")
    table.add_column("Description", style="white")
    for cmd, desc in COMMANDS.items():
        table.add_row(cmd, desc)
    console.print(table)


def print_response(response: str, role_label: str):
    console.print(Rule(f"[cyan]FinSight AI → {role_label}[/cyan]"))
    console.print(Markdown(response))
    console.print()


def is_live_data_request(query: str) -> bool:
    """Heuristic: detect explicit intent for fresh/live market data."""
    q = query.lower()
    live_markers = [
        "live", "latest", "current", "today", "now", "real-time", "realtime",
        "price", "quote", "intraday", "market open", "market close", "breaking news",
    ]
    return any(marker in q for marker in live_markers)


def is_followup_reference(query: str) -> bool:
    """Detect referential follow-up queries that depend on previous context."""
    q = query.lower().strip()
    if len(q.split()) <= 8 and any(t in q for t in ["this", "that", "it", "them", "those", "these"]):
        return True
    referential_patterns = [
        r"\bthis company\b", r"\bthese compan", r"\bthat stock\b", r"\babout it\b",
        r"\bregarding that\b", r"\babout this\b", r"\btell about\b",
    ]
    return any(re.search(p, q) for p in referential_patterns)


def classify_query_scenario(query: str, history: list[tuple[str, str]]) -> tuple[str, str]:
    """
    Return (scenario, reason):
      - live_data: explicit current/latest/live request
      - context_only: follow-ups, conceptual, explanatory, planning, compliance, business overviews
    """
    q = query.lower().strip()

    if is_live_data_request(query):
        return "live_data", "explicit live/current/latest intent"

    context_keywords = [
        "explain", "why", "how", "summary", "summarize", "business", "model",
        "compare", "analysis", "risk", "regulation", "sebi", "rbi", "compliance",
    ]
    if is_followup_reference(query):
        return "context_only", "follow-up reference depends on previous context"
    if any(k in q for k in context_keywords):
        return "context_only", "knowledge/context query without explicit live intent"
    if history:
        return "context_only", "defaulting to context-first due to existing conversation"

    return "context_only", "default context-first mode"


def route_to_single_api_plan(user_input: str) -> dict:
    """Deterministic intent->data->single-api routing output."""
    return route_intent_to_api(user_input)


def build_effective_query(user_input: str, history: list[tuple[str, str]]) -> str:
    """Route prompts context-first unless user explicitly asks for live/current data."""
    if is_live_data_request(user_input):
        return user_input

    context_hint = (
        "Instruction: Prefer chat_history and local vector knowledge base first. "
        "Use live APIs only if the user explicitly asks for current/latest/live data "
        "or if context is insufficient."
    )

    if is_followup_reference(user_input) and history:
        prev_q, prev_a = history[-1]
        prev_a_short = prev_a[:1400]
        return (
            f"{user_input}\n\n"
            "Previous conversation context:\n"
            f"- Previous user query: {prev_q}\n"
            f"- Previous assistant answer: {prev_a_short}\n\n"
            f"{context_hint}"
        )

    return f"{user_input}\n\n{context_hint}"


def _summarize_tool_steps(intermediate_steps, max_items: int = 4) -> list[dict]:
    """Extract tool/action/observation snippets from LangChain intermediate steps."""
    summaries = []
    for step in intermediate_steps[:max_items]:
        try:
            action, observation = step
            tool_name = getattr(action, "tool", "unknown_tool")
            tool_input = getattr(action, "tool_input", "")
            summaries.append({
                "tool": str(tool_name),
                "tool_input": str(tool_input)[:400],
                "observation": str(observation)[:1200],
            })
        except Exception:
            continue
    return summaries


def auto_store_turn(vectorstore, role_label: str, user_input: str, response: str, intermediate_steps=None):
    """Persist each conversation turn (user + assistant + tool/API outputs) to ChromaDB."""
    intermediate_steps = intermediate_steps or []
    tool_summaries = _summarize_tool_steps(intermediate_steps)

    payload = {
        "role": role_label,
        "user_query": user_input,
        "assistant_response": response,
        "tool_api_trace": tool_summaries,
    }
    content = json.dumps(payload, ensure_ascii=False, indent=2)

    # Prevent overlong chunks while keeping recent conversational memory searchable.
    if len(content) > 6000:
        content = content[:6000] + "\n... [truncated]"

    metadata = {
        "source": "FinSight Conversation Memory",
        "source_url": "",
        "category": "USER_INPUT",
        "trust_score": 65,
        "date": date.today().isoformat(),
        "chunk_id": f"chat_{int(time.time() * 1000) % 100000000}",
        "title": "User + Assistant + Tool Trace",
    }

    try:
        add_user_approved_documents(vectorstore, content, metadata)
    except Exception as e:
        console.print(f"[dim]Auto-store skipped: {e}[/dim]")


def build_offline_fallback_response(query: str, vectorstore, history: list[tuple[str, str]] | None = None) -> str:
    """
    Build a deterministic fallback response when LLM/network calls fail.
    Uses local ChromaDB retrieval so the user still gets guidance.
    """
    history = history or []
    docs = []
    retrieval_query = query
    if is_followup_reference(query) and history:
        retrieval_query = f"{query}\nPrevious context: {history[-1][0]}\n{history[-1][1][:1000]}"

    try:
        docs = retrieve_with_metadata_filter(
            vectorstore=vectorstore,
            query=retrieval_query,
            category_filter=None,
            min_trust_score=0,
            k=2,
        )
    except Exception:
        docs = []

    q = query.lower()
    is_investing_query = any(
        k in q for k in ["invest", "stock", "sip", "mutual fund", "share", "portfolio"]
    )

    lines = [
        "⚠ Network issue detected. Switched to offline fallback mode for this response.",
        "",
    ]

    if is_followup_reference(query) and history:
        prev_q, prev_a = history[-1]
        lines.extend([
            "Using previous conversation context, here is the follow-up context:",
            "",
            f"Previous query: {prev_q}",
            "Relevant prior answer excerpt:",
            prev_a[:1200],
            "",
            "You can ask a narrower follow-up (for example: 'summarize business model of company X from above context') for a more precise context-only answer.",
        ])
    elif is_investing_query:
        lines.extend([
            "I cannot provide a direct buy/sell stock call in fallback mode, but here is a safer starter plan for ₹10,000:",
            "",
            "1. ₹5,000 in a Nifty 50 index fund/ETF (core allocation)",
            "2. ₹3,000 in a short-duration debt fund or liquid fund (stability)",
            "3. ₹2,000 kept as cash buffer for staggered entry (2-4 tranches)",
            "",
            "If you want a stock-specific shortlist, retry once connectivity is stable so live market and news tools can run.",
            "",
            "Risk Note: Markets are volatile. Allocate based on risk profile and time horizon, not a single tip.",
        ])
    else:
        lines.extend([
            "I can continue in offline mode with local regulatory context.",
            "For live quotes/news/fundamentals, retry when network is stable.",
        ])

    if docs:
        lines.append("")
        lines.append("Sources & Compliance:")
        for d in docs:
            m = d.metadata
            lines.append(
                f"- {m.get('chunk_id', 'unknown')} | {m.get('source', 'Local KB')} | trust_score={m.get('trust_score', 'N/A')}"
            )
    else:
        lines.append("")
        lines.append("Sources & Compliance: No local regulatory chunks matched this exact query.")

    return "\n".join(lines)


def handle_store(vectorstore):
    """Interactive flow to store user-approved external data into ChromaDB."""
    console.print(Rule("[yellow]Store in Regulatory RAG[/yellow]"))
    try:
        content = Prompt.ask("[cyan]Paste the content/data to store[/cyan]")
        if not content.strip():
            console.print("[red]Empty content. Aborted.[/red]")
            return

        source     = Prompt.ask("[cyan]Source name[/cyan]", default="User Input")
        source_url = Prompt.ask("[cyan]Source URL (optional)[/cyan]", default="")
        category   = Prompt.ask("[cyan]Category[/cyan]",
                                choices=["RBI_MONETARY_POLICY","RBI_KYC_AML","RBI_FEMA",
                                         "RBI_PRUDENTIAL","SEBI_REGULATION","MARKET_DATA",
                                         "NEWS","USER_INPUT"],
                                default="USER_INPUT")
        trust_score = int(Prompt.ask("[cyan]Trust score (0-100)[/cyan]", default="70"))
    except KeyboardInterrupt:
        console.print("\n[dim]Storage cancelled by user.[/dim]")
        return

    metadata = {
        "source":      source,
        "source_url":  source_url,
        "category":    category,
        "trust_score": trust_score,
        "date":        "2026-03-28",
        "chunk_id":    f"user_{hash(content) & 0xFFFF:04x}",
    }

    try:
        confirmed = Confirm.ask(
            f"[yellow]Store this {len(content)}-char document with trust_score={trust_score} into ChromaDB?[/yellow]"
        )
    except KeyboardInterrupt:
        console.print("\n[dim]Storage cancelled by user.[/dim]")
        return
    if confirmed:
        doc_id = add_user_approved_documents(vectorstore, content, metadata)
        console.print(f"[green]✅ Stored! Document ID: {doc_id}[/green]")
    else:
        console.print("[dim]Storage cancelled.[/dim]")


# ─── Main REPL ────────────────────────────────────────────────────────────────

def main():
    print_banner()

    # ── Step 1: Check Groq key ────────────────────────────────────────────────
    if not config.GROQ_API_KEY:
        console.print(Panel(
            "[red bold]❌ GROQ_API_KEY not found![/red bold]\n\n"
            "Create a [yellow].env[/yellow] file in this directory:\n"
            "  [cyan]GROQ_API_KEY=your_key_here[/cyan]\n\n"
            "Get your free key at: [link=https://console.groq.com]https://console.groq.com[/link]",
            title="Configuration Error", border_style="red"
        ))
        sys.exit(1)

    # ── Step 2: Role selection ────────────────────────────────────────────────
    role_key, role_label = select_role()

    # ── Step 3: Load knowledge base ───────────────────────────────────────────
    console.print(Rule("[bold cyan]Initialising FinSight AI[/bold cyan]"))
    console.print("[cyan]📂 Loading regulatory knowledge base (ChromaDB)...[/cyan]")
    vectorstore = init_vectorstore()

    # ── Step 4: Build base agent ──────────────────────────────────────────────
    console.print("[cyan]🤖 Building LangChain agents (context mode + single-api live mode)...[/cyan]")
    agent_context = build_agent(role_key, vectorstore, mode="context_only")

    console.print(Panel(
        f"[bold green]✅ FinSight AI is ready![/bold green]\n"
        f"Role: [bold]{role_label}[/bold]\n"
        f"LLM:  [bold]{config.GROQ_MODEL}[/bold]\n"
        f"Tools: vector_retriever | rbi_dbie | twelve_data | finnhub | fmp | marketaux\n\n"
        f"Type your question or [yellow]/help[/yellow] for commands. [yellow]/exit[/yellow] to quit.",
        border_style="green"
    ))

    # API key status summary
    api_table = Table(title="API Key Status", box=box.SIMPLE)
    api_table.add_column("Service",    style="cyan")
    api_table.add_column("Status",     style="bold")
    api_table.add_column("Mode",       style="dim")
    checks = [
        ("Groq LLM",       bool(config.GROQ_API_KEY),        "Live"),
        ("Twelve Data",    bool(config.TWELVE_DATA_API_KEY),  "Live quotes"),
        ("Finnhub",        bool(config.FINNHUB_API_KEY),      "Live data"),
        ("FMP",            bool(config.FMP_API_KEY),          "Live financials"),
        ("Marketaux",      bool(config.MARKETAUX_API_KEY),    "Live news"),
        ("RBI DBIE",       True,                              "Always live (public)"),
        ("ChromaDB RAG",   True,                              "Always live"),
    ]
    for svc, has_key, live_label in checks:
        status = f"[green]✅ {live_label}[/green]" if has_key else "[yellow]⚠ DEMO mode[/yellow]"
        api_table.add_row(svc, status, "" if has_key else "Set in .env")
    console.print(api_table)

    console.print()

    # ── Step 5: REPL loop ─────────────────────────────────────────────────────
    turn_count = 0
    history    = []

    while True:
        try:
            user_input = Prompt.ask(f"[bold yellow]You[/bold yellow]").strip()
        except (EOFError, KeyboardInterrupt):
            console.print("\n[dim]Session ended.[/dim]")
            break

        if not user_input:
            continue

        # ── Built-in commands ─────────────────────────────────────────────────
        if user_input.lower() in ("/exit", "/quit"):
            console.print("[dim]👋 Thank you for using FinSight AI. Goodbye![/dim]")
            break

        elif user_input.lower() == "/help":
            show_help()
            continue

        elif user_input.lower() == "/role":
            role_key, role_label = select_role()
            agent_context = build_agent(role_key, vectorstore, mode="context_only")
            console.print(f"[green]✔ Switched to {role_label}. Context agent rebuilt.[/green]")
            continue

        elif user_input.lower() == "/reload":
            console.print("[yellow]♻ Reloading knowledge base...[/yellow]")
            vectorstore = init_vectorstore(force_reload=True)
            agent_context = build_agent(role_key, vectorstore, mode="context_only")
            console.print("[green]✅ Knowledge base reloaded and context agent rebuilt.[/green]")
            continue

        elif user_input.lower() == "/store":
            handle_store(vectorstore)
            continue

        elif user_input.lower() == "/history":
            if not history:
                console.print("[dim]No conversation history yet.[/dim]")
            else:
                for i, (q, _) in enumerate(history, 1):
                    console.print(f"[dim]{i}.[/dim] {q[:80]}{'...' if len(q)>80 else ''}")
            continue

        # ── Agent query ───────────────────────────────────────────────────────
        turn_count += 1
        console.print(f"\n[dim]🔄 Processing... (turn {turn_count})[/dim]")
        route_plan = route_to_single_api_plan(user_input)
        selected_api = route_plan.get("selected_api", {}).get("api_name", "")
        primary_intent = route_plan.get("intent_analysis", {}).get("primary_intent", "")

        scenario, scenario_reason = classify_query_scenario(user_input, history)
        if scenario == "live_data" and selected_api:
            active_agent = build_agent(
                role_key,
                vectorstore,
                mode="live_data",
                selected_api=selected_api,
            )
            console.print(
                f"[dim]🧭 Route: live_data | primary={primary_intent} | selected_api={selected_api}[/dim]"
            )
            suggestions = route_plan.get("additional_suggestions", [])
            if suggestions:
                suggested = ", ".join(s.get("api_name", "") for s in suggestions)
                console.print(
                    f"[dim]ℹ Secondary intents detected. Suggested (confirmation required): {suggested}[/dim]"
                )
        else:
            active_agent = agent_context
            console.print(f"[dim]🧭 Route: context_only ({scenario_reason})[/dim]")
        effective_query = build_effective_query(user_input, history)

        query_trace = None
        try:
            query_trace = run_query_with_trace(active_agent, effective_query)
            response = query_trace.get("output", "No response generated.")
        except Exception as e:
            err_text = str(e)
            is_transient_or_limit = any(
                k in err_text.lower()
                for k in ["connection error", "max retries exceeded", "rate limit", "429", "tokens", "tpm", "tpm", "tps", "limit reached"]
            )
            if is_transient_or_limit:
                console.print("[yellow]⚠ Transient network error. Retrying once...[/yellow]")
                time.sleep(1.5)
                try:
                    query_trace = run_query_with_trace(active_agent, effective_query)
                    response = query_trace.get("output", "No response generated.")
                except Exception as retry_err:
                    console.print(f"[red]❌ Agent error after retry: {retry_err}[/red]")
                    if "rate limit" in str(retry_err).lower() or "429" in str(retry_err):
                        console.print(
                            "[yellow]⚠ LLM rate limit reached for current key/model. Switching to offline fallback.[/yellow]"
                        )
                    fallback_response = build_offline_fallback_response(user_input, vectorstore, history)
                    print_response(fallback_response, role_label)
                    history.append((user_input, fallback_response))
                    auto_store_turn(
                        vectorstore=vectorstore,
                        role_label=role_label,
                        user_input=user_input,
                        response=fallback_response,
                        intermediate_steps=[],
                    )
                    continue
            else:
                console.print(f"[red]❌ Agent error: {e}[/red]")
                continue

        print_response(response, role_label)
        history.append((user_input, response))
        auto_store_turn(
            vectorstore=vectorstore,
            role_label=role_label,
            user_input=user_input,
            response=response,
            intermediate_steps=(query_trace or {}).get("intermediate_steps", []),
        )


if __name__ == "__main__":
    main()
