import traceback
from rag.knowledge_base import init_vectorstore
from agent.finsight_agent import build_agent, run_query_with_trace
import config

def test_langchain():
    print("1. Initializing Vectorstore...")
    try:
        vs = init_vectorstore()
        print("✅ Vectorstore OK")
    except Exception as e:
        print("❌ Vectorstore Failed:", e)
        return

    print("2. Building Agent...")
    try:
        api_key = config.GROQ_API_KEYS[0] if config.GROQ_API_KEYS else None
        agent = build_agent("retail_investor", vs, mode="context_only", api_key=api_key)
        print("✅ Agent Built OK")
    except Exception as e:
        print("❌ Agent Build Failed:")
        traceback.print_exc()
        return

    print("3. Running Query...")
    try:
        result = run_query_with_trace(agent, "What is FinSight AI?")
        print("✅ Agent Response:", result.get('output', 'NO OUTPUT'))
        if result.get('intermediate_steps'):
            print("✅ Tool Usage Trace detected:", len(result['intermediate_steps']), "steps")
    except Exception as e:
        print("❌ Agent Runtime Failed:")
        traceback.print_exc()

if __name__ == "__main__":
    test_langchain()
