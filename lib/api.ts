interface Article {
  id: string;
  title: string;
  description: string;
  image: string;
  source: string;
  category: string;
  date: string;
  url: string;
  author?: string;
}

const NEWS_API_BASE = "https://newsapi.org/v2";

const categoryMap: Record<string, string> = {
  technology: "technology",
  business: "business",
  health: "health",
  science: "science",
  entertainment: "entertainment",
  sports: "sports",
  all: "general",
};

function transformArticle(article: any, index: number): Article {
  return {
    id: `${Date.now()}-${index}`,
    title: article.title || "Untitled",
    description:
      article.description || article.content || "No description available",
    image: article.urlToImage || "/news-collage.png",
    source: article.source?.name || "Unknown Source",
    category: "general",
    date: article.publishedAt || new Date().toISOString(),
    url: article.url || "#",
    author: article.author || undefined,
  };
}

export async function fetchArticles(
  category: string,
  page: number = 1
): Promise<Article[]> {
  try {
    const newsCategory = categoryMap[category] || "general";
    const pageSize = 6;

    const response = await fetch(
      `/api/news?action=top-headlines&category=${newsCategory}&pageSize=${pageSize}&page=${page}`
    );

    if (!response.ok) {
      console.error(
        "[v0] Backend error:",
        response.status,
        response.statusText
      );
      return [];
    }

    const data = await response.json();

    if (data.error) {
      console.error("[v0] NewsAPI error:", data.error);
      return [];
    }

    return data.articles.map((article: any, index: number) =>
      transformArticle(article, index)
    );
  } catch (error) {
    console.error("[v0] Error fetching articles:", error);
    return [];
  }
}

export async function fetchArticleDetail(id: string): Promise<Article | null> {
  // Decode base64-encoded JSON id into an Article, handling Unicode safely.
  function base64DecodeUnicode(b64: string) {
    if (typeof window === "undefined") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  }

  try {
    const decoded = decodeURIComponent(id);
    const jsonString = base64DecodeUnicode(decoded);
    const parsed = JSON.parse(jsonString);

    if (parsed && parsed.title && parsed.url) {
      return {
        id: parsed.id || `${Date.now()}-0`,
        title: parsed.title || "Untitled",
        description:
          parsed.description || parsed.content || "No description available",
        image: parsed.image || parsed.urlToImage || "/news-collage.png",
        source: parsed.source || parsed.source?.name || "Unknown Source",
        category: parsed.category || "general",
        date: parsed.date || parsed.publishedAt || new Date().toISOString(),
        url: parsed.url || "#",
        author: parsed.author || undefined,
      };
    }

    return null;
  } catch (error) {
    // If decoding fails, try to find a bookmarked article by id in localStorage
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("newsphere_bookmarks");
        if (raw) {
          const list = JSON.parse(raw);
          const found = list.find((b: any) => b.id === id);
          if (found) return found as Article;
        }
      }
    } catch (e) {
      /* ignore */
    }

    console.error("[v0] Error decoding article detail:", error);
    return null;
  }
}

export async function searchArticles(
  query: string,
  sortBy: "relevance" | "date" = "relevance",
  filterSource: string = "all"
): Promise<Article[]> {
  try {
    const pageSize = 20;

    const response = await fetch(
      `/api/news?action=everything&q=${encodeURIComponent(
        query
      )}&sortBy=${sortBy}&pageSize=${pageSize}`
    );

    if (!response.ok) {
      console.error(
        "[v0] Backend error:",
        response.status,
        response.statusText
      );
      return [];
    }

    const data = await response.json();

    if (data.error) {
      console.error("[v0] NewsAPI error:", data.error);
      return [];
    }

    let articles = data.articles.map((article: any, index: number) =>
      transformArticle(article, index)
    );

    // Apply source filter if needed
    if (filterSource === "news") {
      articles = articles.filter((a) =>
        a.source.toLowerCase().includes("news")
      );
    } else if (filterSource === "tech") {
      articles = articles.filter((a) =>
        a.source.toLowerCase().includes("tech")
      );
    }

    return articles;
  } catch (error) {
    console.error("[v0] Error searching articles:", error);
    return [];
  }
}
