from typing import List, TypedDict


class PortfolioState(TypedDict):
    user_question: str
    stock_symbol: str
    research_notes: List[str]
    final_advice: str