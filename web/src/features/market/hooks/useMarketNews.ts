import { useState, useEffect } from "react";
import { fetchMarketNews, NewsArticle } from "../api/alphaVantage";

const shuffleNewsByPublisher = (articles: NewsArticle[]) => {
  if (articles.length < 2) return articles;

  const sourceBuckets = articles.reduce<Map<string, NewsArticle[]>>(
    (map, article) => {
      const bucket = map.get(article.source) ?? [];
      bucket.push(article);
      map.set(article.source, bucket);
      return map;
    },
    new Map()
  );

  // Locally shuffle each publisher bucket so we don't always pull the latest first
  for (const bucket of sourceBuckets.values()) {
    for (let i = bucket.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bucket[i], bucket[j]] = [bucket[j], bucket[i]];
    }
  }

  const activeBuckets = Array.from(sourceBuckets.entries()).filter(
    ([, bucket]) => bucket.length > 0
  );
  const shuffled: NewsArticle[] = [];

  // Randomly rotate through publishers to avoid clustering by source
  while (activeBuckets.length > 0) {
    const idx = Math.floor(Math.random() * activeBuckets.length);
    const [, bucket] = activeBuckets[idx];
    const nextArticle = bucket.shift();
    if (nextArticle) {
      shuffled.push(nextArticle);
    }
    if (!bucket.length) {
      activeBuckets.splice(idx, 1);
    }
  }

  return shuffled;
};

export const useMarketNews = (tickers?: string, topics?: string) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);
        const data = await fetchMarketNews(tickers, topics);
        setNews(shuffleNewsByPublisher(data));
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
