import { getBookmarks, type BookmarkedArticle } from "./bookmarks"

export type Article = Omit<BookmarkedArticle, "bookmarkedAt">

interface NewsItem {
  title: string
  description?: string
  content?: string
  urlToImage?: string
  source?: { name?: string }
  publishedAt?: string
  url: string
  author?: string
}

const topicImages: Record<string, string[]> = {
  technology: ["/edition/chip.jpg", "/ai-technology-breakthrough.jpg"],
  business: ["/stock-market-finance.jpg", "/edition/city.jpg"],
  sports: ["/edition/track.jpg", "/sports-championship-victory.jpg"],
  science: ["/edition/space.jpg", "/edition/earth.jpg"],
  health: ["/edition/run.jpg", "/health-sleep-wellness.jpg"],
  entertainment: ["/edition/concert.jpg", "/movie-cinema-entertainment.jpg"],
}

export function fallbackImage(category: string, title: string) {
  const images = topicImages[category] || ["/edition/city.jpg", "/edition/earth.jpg"]
  return images[title.length % images.length]
}

async function requestNews(params: Record<string, string>, category: string, signal: AbortSignal) {
  const response = await fetch("/api/news?" + new URLSearchParams(params), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  })
  if (!response.ok) throw new Error("News unavailable")
  const data: { articles: NewsItem[], totalResults: number } = await response.json()
  if (!Array.isArray(data.articles)) throw new Error("News unavailable")

  const stories = new Map<string, Article>()
  for (const item of data.articles) {
    if (!item.title || item.title === "[Removed]" || !/^https?:\/\//i.test(item.url)) continue
    // Top Headlines appends a publisher suffix, which can differ from the source name.
    const separator = item.title.lastIndexOf(" - ")
    const hasSuffix = params.action === "top-headlines" && separator > 0
    const source = hasSuffix ? item.title.slice(separator + 3) : item.source?.name || "News"
    stories.set(item.url, {
      id: item.url,
      title: hasSuffix ? item.title.slice(0, separator) : item.title,
      description: item.description || item.content || "",
      image: item.urlToImage || "",
      source, category, date: item.publishedAt || "", url: item.url, author: item.author || undefined,
    })
  }
  return { articles: [...stories.values()], total: data.totalResults, count: data.articles.length }
}

export async function fetchArticles(topic: string, page: number, signal: AbortSignal) {
  const category = topic === "all" ? "general" : topic
  const pageSize = 16
  const result = await requestNews({
    action: "top-headlines", category, pageSize: String(pageSize), page: String(page),
  }, category, signal)
  return { articles: result.articles, hasMore: result.count > 0 && pageSize * page < result.total }
}

export async function searchArticles(query: string, sort: string, signal: AbortSignal) {
  const result = await requestNews({
    action: "everything", q: query, sortBy: sort === "date" ? "publishedAt" : "relevancy", pageSize: "20",
  }, "general", signal)
  return result.articles
}

// Keep shareable article URLs compatible with existing bookmarks, including non-ASCII headlines.
export function articlePath(article: Article) {
  const json = JSON.stringify(article)
  const encoded = typeof window === "undefined"
    ? Buffer.from(json).toString("base64")
    : btoa(Array.from(new TextEncoder().encode(json), byte => String.fromCharCode(byte)).join(""))
  return "/article/" + encodeURIComponent(encoded)
}

export function readArticle(id: string): Article | null {
  try {
    const bytes = Uint8Array.from(atob(decodeURIComponent(id)), c => c.charCodeAt(0))
    const item = JSON.parse(new TextDecoder().decode(bytes))
    if (typeof item.title !== "string" || typeof item.url !== "string" || typeof item.source !== "string") return null
    return item
  } catch {
    return getBookmarks().find(item => item.id === id) || null
  }
}
