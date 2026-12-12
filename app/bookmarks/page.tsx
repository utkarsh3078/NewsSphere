"use client"

import { useState, useEffect } from "react"
import { Bookmark, ArrowRight } from "lucide-react"
import Link from "next/link"
import ArticleCard from "@/components/article-card"
import { getBookmarks, type BookmarkedArticle } from "@/lib/bookmarks"

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[] | null>(null)
  const [category, setCategory] = useState("all")
  const [sort, setSort] = useState("recent")

  useEffect(() => {
    const sync = () => setBookmarks(getBookmarks())
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener("bookmarks-change", sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener("bookmarks-change", sync)
    }
  }, [])

  const categories = [...new Set(bookmarks?.map(b => b.category))]
  const selected = categories.includes(category) ? category : "all"
  const items = bookmarks?.filter(b => selected === "all" || b.category === selected)
    .sort((a, b) => (sort === "recent" ? -1 : 1) * a.bookmarkedAt.localeCompare(b.bookmarkedAt))

  return (
    <main className="wrap subpage">
      <h1>Your bookmarks</h1>
      {!items ? <div className="loading-line" /> : items.length ? (
        <>
          <div className="filters">
            <select aria-label="Category" value={selected} onChange={e => setCategory(e.target.value)}>
              <option value="all">All categories</option>
              {categories.map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="recent">Recently saved</option>
              <option value="oldest">Oldest first</option>
            </select>
            <span>{items.length} {items.length === 1 ? "bookmark" : "bookmarks"}</span>
          </div>
          <div className="story-list">
            {items.map((article, i) => <ArticleCard key={article.id} article={article} index={i} />)}
          </div>
        </>
      ) : (
        <section className="empty enter">
          <Bookmark />
          <h2>No bookmarks yet</h2>
          <p>Tap the bookmark on a story to keep it here on this device.</p>
          <Link className="primary-button" href="/">Explore news <ArrowRight size={17} /></Link>
        </section>
      )}
    </main>
  )
}
