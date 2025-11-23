from graph.build import build_graph
from graph.portfolio_state import PortfolioState

def get_user_input():
    print("\n=== AI Portfolio Manager ===")

    symbol = input("Enter the stock ticker symbol (e.g., NVDA): ").strip().upper()
    if not symbol:
        print("No stock symbol provided. Exiting...")
        return None

    question = input("Ask a question about this stock (optional): ").strip()

    return symbol, question


if __name__ == "__main__":
    user_input = get_user_input()
    if user_input is None:
        exit(0)

    stock_symbol, user_question = user_input

    app = build_graph()

    init_state: PortfolioState = {
        "user_question": user_question,  # MAY BE EMPTY
        "stock_symbol": stock_symbol,
        "research_notes": [],
        "final_advice": "",
    }

    final = app.invoke(init_state)

    print("\n===== FINAL PORTFOLIO ADVICE =====\n")
    print(final["final_advice"])
