from langgraph.graph import StateGraph, START, END

from graph.portfolio_state import PortfolioState
from agents.research_agent import research_agent
from agents.portfolio_manager import manager_agent


def build_graph():
    builder = StateGraph(PortfolioState)

    builder.add_node("research_agent", research_agent)
    builder.add_node("manager_agent", manager_agent)

    builder.add_edge(START, "research_agent")
    builder.add_edge("research_agent", "manager_agent")
    builder.add_edge("manager_agent", END)

    return builder.compile()
