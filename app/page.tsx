"use client"

import { useState, useEffect } from "react"
import { ArrowDown, LayoutGrid, List, Radio, RefreshCw } from "lucide-react"
import ArticleCard from "@/components/article-card"
import CategoryFilter from "@/components/category-filter"
import { Spotlight, Headlines } from "@/components/spotlight"
import { fetchArticles, type Article } from "@/lib/api"
import { features } from "@/lib/edition"

export default function Home() {
  const [topic, setTopic] = useState("all")
  const [list, setList] = useState(false)
  return (
    <>
      <CategoryFilter selected={topic} onChange={setTopic} />
      <main className="wrap home">
        <Feed key={topic} topic={topic} list={list} setList={setList} />
      </main>
    </>
  )
}

function Feed({ topic, list, setList }: { topic: string, list: boolean, setList: (value: boolean) => void }) {
  const [stories, setStories] = useState<Article[]>([])
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState(false)
  const [more, setMore] = useState(false)
  const [request, setRequest] = useState({ page: 1 })

  useEffect(() => {
    const controller = new AbortController()
    setBusy(true)
    setFailed(false)
    fetchArticles(topic, request.page, controller.signal).then(result => {
      if (controller.signal.aborted) return
      setStories(previous => request.page === 1 ? result.articles :
        [...previous, ...result.articles.filter(a => !previous.some(b => b.id === a.id))])
      setMore(result.hasMore)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    }).finally(() => {
      if (!controller.signal.aborted) setBusy(false)
    })
    return () => controller.abort()
  }, [topic, request])

  const all = topic === "all"
  const offline = !stories.length
  const items = offline ? features.filter(a => all || a.category === topic) : stories
  const showLead = all || items.length >= 9
  const lead = all ? features.slice(0, 4) : items.slice(0, 4)
  const rest = showLead && (!all || offline) ? items.slice(4) : items
  const headlines = showLead && rest.length > 4 ? rest.slice(0, 4) : []
  const latest = rest.slice(headlines.length)
  const refresh = () => setRequest({ page: 1 })

  return (
    <>
      {showLead && (
        <div className="front">
          <Spotlight stories={lead} key={lead[0].id} />
          {headlines.length > 0 && <Headlines stories={headlines} refresh={refresh} busy={busy} offline={offline} />}
        </div>
      )}
      <section className="feed">
        <div className="section-row">
          <h2><Radio />{offline ? (all ? "More Stories" : <span className="capitalize">{topic}</span>) : "Latest News"}</h2>
          <div className="view-switch">
            <button onClick={() => setList(false)} aria-pressed={!list} aria-label="Grid view" title="Grid view"><LayoutGrid /></button>
            <button onClick={() => setList(true)} aria-pressed={list} aria-label="List view" title="List view"><List /></button>
          </div>
        </div>
        {busy && offline && <div className="loading-line" role="status"><span className="sr-only">Loading headlines</span></div>}
        {!busy && (offline || (failed && request.page === 1)) && (
          <div className="notice" role="status">
            {offline ? "Live headlines unavailable. Showing selected reads." : "Couldn’t update headlines."}
            <button onClick={refresh}><RefreshCw size={14} />Retry</button>
          </div>
        )}
        <div className={list ? "story-list" : "story-grid"} key={String(list)}>
          {latest.map((article, i) => <ArticleCard key={article.id} article={article} index={i} />)}
        </div>
        {more && (
          <button className="outline-button load" disabled={busy}
            onClick={() => setRequest({ page: failed && request.page > 1 ? request.page : request.page + 1 })}>
            {busy ? "Loading…" : failed && request.page > 1 ? "Retry loading stories" : "Load more articles"}<ArrowDown size={16} />
          </button>
        )}
      </section>
    </>
  )
}
