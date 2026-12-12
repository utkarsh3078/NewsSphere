"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Zap, TrendingUp, RefreshCw, ArrowUpRight } from "lucide-react"
import { articlePath, type Article } from "@/lib/api"
import { Byline, SaveButton, StoryImage } from "./article-card"

export function Spotlight({ stories }: { stories: Article[] }) {
  const [index, setIndex] = useState(0)
  const start = useRef<{x: number, y: number} | null>(null)
  const article = stories[index % stories.length]
  const move = (step: number) => setIndex(i => (i + step + stories.length) % stories.length)

  return (
    <section aria-label="Featured stories" aria-roledescription="carousel" className="spotlight"
      onKeyDown={event => {
        if (event.key === "ArrowRight") move(1)
        if (event.key === "ArrowLeft") move(-1)
      }}
      onTouchStart={event => {
        const touch = event.touches[0]
        start.current = { x: touch.clientX, y: touch.clientY }
      }}
      onTouchEnd={event => {
        if (!start.current) return
        const touch = event.changedTouches[0]
        const dx = touch.clientX - start.current.x
        const dy = touch.clientY - start.current.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? -1 : 1)
        start.current = null
      }}>
      <div className="scene" key={article.id}>
        <StoryImage article={article} eager />
        {article.id === "earth" && <div className="sunrise" />}
      </div>
      <div className="spot-top">
        <span className="feature-label"><Zap fill="currentColor" size={14} />Featured</span>
        <SaveButton article={article} key={article.id} />
      </div>
      <Link href={articlePath(article)} className="lead" prefetch={false}>
        <div key={article.id} className="lead-copy" aria-live="polite">
          <div className="lead-meta">
            <span>{article.category}</span><i />{article.source}
          </div>
          <h1>{article.title}</h1>
          <span className="read-link">Read story <ArrowUpRight size={18} /></span>
        </div>
      </Link>
      <div className="slide-tools">
        <div className="indicators">
          {stories.map((story, i) => (
            <button aria-label={"Show story " + (i + 1)} aria-current={i === index} key={story.id}
              onClick={() => setIndex(i)} />
          ))}
        </div>
        <button className="icon-button" aria-label="Previous story" onClick={() => move(-1)}><ChevronLeft /></button>
        <button className="icon-button" aria-label="Next story" onClick={() => move(1)}><ChevronRight /></button>
      </div>
    </section>
  )
}

export function Headlines({ stories, busy, refresh, offline }: {
  stories: Article[], busy: boolean, refresh: () => void, offline: boolean
}) {
  return (
    <aside className="headlines">
      <div className="section-row">
        <h2><TrendingUp />{offline ? "Editor’s Picks" : "Trending Now"}</h2>
        <button className="icon-button refresh" onClick={refresh} disabled={busy} aria-label="Refresh headlines" title="Refresh headlines">
          <RefreshCw className={busy ? "animate-spin" : ""} />
        </button>
      </div>
      <ol>
        {stories.map((article, i) => (
          <li key={article.id} className="enter" style={{ animationDelay: i * 65 + "ms" }}>
            <Link href={articlePath(article)} prefetch={false}>
              <span className="rank" aria-hidden>0{i + 1}</span>
              <div className="headline-copy">
                <h3>{article.title}</h3>
                <Byline article={article} />
              </div>
              <div className="thumb"><StoryImage article={article} eager /></div>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  )
}
