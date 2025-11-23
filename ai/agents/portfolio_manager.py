from graph.portfolio_state import PortfolioState
from utils.llm import llm

def manager_agent(state: PortfolioState) -> dict:
    symbol = state["stock_symbol"]
    question = state["user_question"].strip()

    if not question:
        question = f"Provide a general investment outlook for {symbol}."

    notes = state.get("research_notes", [])
    research_blob = "\n\n---\n\n".join(notes) if notes else "No research notes available."

    prompt = f"""
You are a senior portfolio manager.

User question (may be inferred):
\"\"\"{question}\"\"\"

Stock: {symbol}

Research notes:
{research_blob}

Task:
- Give a clear recommendation: BUY, HOLD, TRIM, or SELL
- Provide rationale and base them off of the research notes
- State explicit risk factors
"""

    advice = llm.invoke(prompt).content
    return {"final_advice": advice}
