// Bookmarks utility functions
export interface BookmarkedArticle {
  id: string
  title: string
  description: string
  image: string
  source: string
  category: string
  date: string
  url: string
  author?: string
  bookmarkedAt: string
}

const BOOKMARKS_KEY = 'newsphere_bookmarks'

export function getBookmarks(): BookmarkedArticle[] {
  if (typeof window === 'undefined') return []
  
  try {
    const bookmarks = localStorage.getItem(BOOKMARKS_KEY)
    return bookmarks ? JSON.parse(bookmarks) : []
  } catch {
    return []
  }
}

export function addBookmark(article: Omit<BookmarkedArticle, 'bookmarkedAt'>): void {
  const bookmarks = getBookmarks()
  
  // Check if already bookmarked
  if (bookmarks.some(b => b.id === article.id)) return
  
  bookmarks.push({
    ...article,
    bookmarkedAt: new Date().toISOString(),
  })
  
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks))
}

export function removeBookmark(id: string): void {
  const bookmarks = getBookmarks()
  const filtered = bookmarks.filter(b => b.id !== id)
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(filtered))
}

export function isBookmarked(id: string): boolean {
  const bookmarks = getBookmarks()
  return bookmarks.some(b => b.id === id)
}

export function clearAllBookmarks(): void {
  localStorage.removeItem(BOOKMARKS_KEY)
}
