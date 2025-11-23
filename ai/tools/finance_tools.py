def fetch_stock_snapshot(symbol: str) -> str:
    """Financial tool – API call that gives analysis of the given stock"""
    return (
        f"Snapshot for {symbol}: price ~ $120, P/E ~ 35, "
        "high growth, but sensitive to global supply chain + geopolitics."
    )

def fetch_geopolitical_news(symbol: str, question: str) -> dict:
    """
    News API response.
    Returns structured JSON about news relating to user question and ticker symbol
    Args:
        symbol: str - ticker
        question: str - user question
    """

    return {
        "query": question,
        "symbol": symbol,
        "retrieved_at": "2025-02-13T14:32:10Z",

        "articles": [
            {
                "title": f"{symbol} Supply Chains Face Risk Amid Middle East Tensions",
                "source": "Reuters",
                "published_at": "2025-02-12T09:15:00Z",
                "summary": (
                    "Analysts warn that escalating conflict in the Middle East could "
                    "disrupt semiconductor manufacturing logistics and increase volatility "
                    "for chip suppliers like Nvidia."
                ),
                "url": "https://www.reuters.com/markets/nvidia-middle-east-tension-risk",
                "sentiment": "negative",
                "tags": ["geopolitics", "supply chain", "semiconductors"],
            },
            {
                "title": "Energy Prices Surge As Regional Conflict Intensifies",
                "source": "Bloomberg",
                "published_at": "2025-02-11T21:40:00Z",
                "summary": (
                    "Crude oil prices jumped 7% as conflict escalates, pushing logistics "
                    "and manufacturing costs higher for energy-intensive industries, "
                    "including silicon wafer fabrication."
                ),
                "url": "https://www.bloomberg.com/energy-price-spike-conflict-2025",
                "sentiment": "neutral",
                "tags": ["energy markets", "macro risk", "global conflict"],
            },
            {
                "title": "Analysts Downplay Long-Term Impact On U.S. Chip Giants",
                "source": "CNBC",
                "published_at": "2025-02-12T16:55:00Z",
                "summary": (
                    "Despite short-term turbulence, analysts believe long-term AI trend "
                    "remains intact and major U.S. chipmakers maintain strong fundamentals."
                ),
                "url": "https://www.cnbc.com/analysis-chipmakers-2025",
                "sentiment": "positive",
                "tags": ["market outlook", "AI chips", "long-term fundamentals"],
            }
        ],

        "metadata": {
            "total_results": 3,
            "regions_covered": ["Middle East", "Global"],
            "relevance_score": 0.92,
        }
    }
