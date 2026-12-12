"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import ArticleCard from "./article-card"
import { searchArticles, type Article } from "@/lib/api"
import { features } from "@/lib/edition"

export default function SearchClient() {
  const params = useSearchParams()
  const [query, setQuery] = useState(params.get("q") || "")
  const [sort, setSort] = useState("relevance")
  const [source, setSource] = useState("")
  const [results, setResults] = useState<Article[]>([])
  const [loading, setLoading] = useState(false)
  const [offline, setOffline] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const term = query.trim()

  useEffect(() => {
    if (!term) {
      setResults([])
      setLoading(false)
      setOffline(false)
      return
    }
    const controller = new AbortController()
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const articles = await searchArticles(term, sort, controller.signal)
        if (!controller.signal.aborted) {
          setResults(articles)
          setOffline(false)
        }
      } catch {
        if (!controller.signal.aborted) {
          setOffline(true)
          setResults(features.filter(a => [a.title, a.source, a.description, a.category].join(" ").toLowerCase().includes(term.toLowerCase())))
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term, sort])

  function change(value: string) {
    setQuery(value)
    setSource("")
    window.history.replaceState(null, "", value ? "/search?q=" + encodeURIComponent(value) : "/search")
  }

  const sources = [...new Set(results.map(a => a.source))].sort()
  const filtered = source ? results.filter(a => a.source === source) : results
  return (
    <>
      <div className="query">
        <Search size={21} />
        <input ref={input} autoFocus value={query} onChange={e => change(e.target.value)} aria-label="Search articles"
          placeholder="Search by keyword or topic" />
        {query && <button aria-label="Clear search" onClick={() => { change(""); input.current?.focus() }}><X size={20} /></button>}
      </div>
      {term ? (
        <>
          <div className="filters">
            <select aria-label="Sort by" value={sort} onChange={e => { setSort(e.target.value); setSource("") }}>
              <option value="relevance">Most relevant</option>
              <option value="date">Most recent</option>
            </select>
            <select aria-label="Source" value={source} onChange={e => setSource(e.target.value)}>
              <option value="">All sources</option>
              {sources.map(name => <option key={name}>{name}</option>)}
            </select>
            <span role="status">{loading ? "Searching…" : filtered.length + (filtered.length === 1 ? " result" : " results")}</span>
          </div>
          {loading ? <div className="loading-line" /> : (
            <>
              {offline && <div className="notice">Live search unavailable. Showing matches from selected reads.</div>}
              {!filtered.length && <p className="empty">No matching stories. Try a different keyword.</p>}
              <div className="story-list">
                {filtered.map((article, i) => <ArticleCard key={article.id} article={article} index={i} />)}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="suggestions">
          <h2>Explore topics</h2>
          {["Space", "AI", "Energy", "Olympics", "Film", "Health"].map(topic => (
            <button key={topic} className="outline-button" onClick={() => change(topic)}>{topic}</button>
          ))}
        </div>
      )}
    </>
  )
}
