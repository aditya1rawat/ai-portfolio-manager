import { useState, useEffect } from "react";
import { fetchMarketNews, NewsArticle } from "../api/alphaVantage";

export const useMarketNews = (tickers?: string, topics?: string) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);
        const data = await fetchMarketNews(tickers, topics);
        setNews(data);
        setError(null);
      } catch (err) {
        setError("Failed to load market news");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, [tickers, topics]);

  return { news, loading, error };
};
