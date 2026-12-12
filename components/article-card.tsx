"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Bookmark, BookmarkCheck, Clock3 } from "lucide-react"
import { addBookmark, getBookmarks, removeBookmark } from "@/lib/bookmarks"
import { type Article, articlePath, fallbackImage } from "@/lib/api"

export function StoryImage({ article, eager = false }: { article: Article, eager?: boolean }) {
  const fallback = fallbackImage(article.category, article.title)
  return (
    <img src={article.image || fallback} alt="" loading={eager ? "eager" : "lazy"}
      referrerPolicy="no-referrer" onError={event => {
        if (event.currentTarget.getAttribute("src") !== fallback) event.currentTarget.src = fallback
      }} />
  )
}

export function SaveButton({ article }: { article: Article }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(false)
  function findSaved() {
    return getBookmarks().find(item => item.id === article.id || item.url === article.url)
  }
  useEffect(() => {
    const sync = () => setSaved(!!findSaved())
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener("bookmarks-change", sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener("bookmarks-change", sync)
    }
  }, [article.id, article.url])

  function toggle() {
    try {
      const existing = findSaved()
      if (existing) removeBookmark(existing.id)
      else addBookmark(article)
      setError(false)
      window.dispatchEvent(new Event("bookmarks-change"))
    } catch {
      setError(true)
    }
  }
  const label = saved ? "Remove bookmark" : "Save for later"
  return (
    <button className="icon-button save" title={label} aria-label={label} aria-pressed={saved} onClick={toggle}>
      {saved ? <BookmarkCheck /> : <Bookmark />}
      {error && <span role="alert">Unable to save changes</span>}
    </button>
  )
}

export function StoryDate({ date }: { date: string }) {
  if (!date) return null
  const stamp = new Date(date)
  if (isNaN(stamp.getTime())) return null
  const minutes = Math.max(0, Math.floor((Date.now() - stamp.getTime()) / 60000))
  const label = minutes < 1 ? "Just now" : minutes < 60 ? minutes + "m ago" :
    minutes < 1440 ? Math.floor(minutes / 60) + "h ago" :
    stamp.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  return <time dateTime={date} title={stamp.toLocaleString()}>{label}</time>
}

export function Byline({ article }: { article: Article }) {
  return (
    <div className="byline">
      <span>{article.source}</span>
      {article.date && <><i /><StoryDate date={article.date} /></>}
    </div>
  )
}

export default function ArticleCard({ article, index }: { article: Article & { bookmarkedAt?: string }, index: number }) {
  return (
    <article className="story enter" style={{ animationDelay: Math.min(index, 5) * 45 + "ms" }}>
      <Link href={articlePath(article)} prefetch={false}>
        <div className="story-photo"><StoryImage article={article} /></div>
        <div className="story-text">
          <Byline article={article} />
          <h3>{article.title}</h3>
          {article.description && <p>{article.description}</p>}
          {article.bookmarkedAt && <small><Clock3 size={13} />Saved <StoryDate date={article.bookmarkedAt} /></small>}
        </div>
      </Link>
      <SaveButton article={article} />
    </article>
  )
}
