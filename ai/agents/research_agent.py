from graph.portfolio_state import PortfolioState
from utils.llm import llm
from tools.finance_tools import fetch_stock_snapshot, fetch_geopolitical_news
from tools.risk_tools import simple_risk_flagger


def research_agent(state: PortfolioState) -> dict:
    symbol = state["stock_symbol"]
    question = state["user_question"].strip()

    if not question:
        question = f"What are the key factors that affect {symbol}'s performance?"
    
    snapshot = fetch_stock_snapshot(symbol)
    news = fetch_geopolitical_news(symbol, question)
    risk_tags = simple_risk_flagger(question)

    prompt = f"""
You are a junior equity research analyst.

User question (fallback applied if user provided none):
\"\"\"{question}\"\"\"

Stock symbol: {symbol}

Raw tool outputs:
- Snapshot: {snapshot}
- News: {news}
- Risk tags: {risk_tags}

Write a concise research note (3–6 sentences).
No recommendations; only neutral analysis.
"""

    analysis = llm.invoke(prompt).content

    notes = list(state.get("research_notes", []))
    notes.append(analysis)

    return {"research_notes": notes}