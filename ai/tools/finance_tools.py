def fetch_stock_snapshot(symbol: str) -> str:
    """Mock finance tool – replace with real API later."""
    return (
        f"Snapshot for {symbol}: price ~ $120, P/E ~ 35, "
        "high growth, but sensitive to global supply chain + geopolitics."
    )


def fetch_geopolitical_news(symbol: str, question: str) -> str:
    """Mock news tool – replace with Tavily, SerpAPI, custom scraper."""
    return (
        f"Recent articles mention rising tensions impacting chip exports "
        f"for {symbol}, focusing on Middle East instability and energy prices."
    )
