"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Share2, ArrowLeft, ArrowUpRight } from "lucide-react"
import { type Article, readArticle } from "@/lib/api"
import { SaveButton, StoryImage } from "@/components/article-card"

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [article, setArticle] = useState<Article | null>()
  const [status, setStatus] = useState("")

  useEffect(() => {
    setArticle(readArticle(id))
  }, [id])

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: article?.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setStatus("Link copied")
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      setStatus("Copy the link from your address bar to share this story.")
    }
  }

  return (
    <main className="wrap reader">
      <div className="section-row">
        <button className="back" onClick={() => window.history.length > 1 ? router.back() : router.push("/")}>
          <ArrowLeft size={17} />Back
        </button>
        {article && <div className="reader-tools">
          <SaveButton article={article} />
          <button className="icon-button" onClick={share} aria-label="Share story" title="Share story"><Share2 /></button>
        </div>}
      </div>
      {status && <p role="status" className="share-status">{status}</p>}
      {article === undefined ? <div className="loading-line" /> : !article ? <h1>Story unavailable</h1> : (
        <article className="enter">
          <div className="reader-category">{article.category}</div>
          <h1>{article.title}</h1>
          <div className="reader-credit">
            <strong>{article.source}</strong>
            {article.author && article.author !== article.source && <span>By {article.author}</span>}
            {article.date && <time dateTime={article.date}>{new Date(article.date).toLocaleDateString("en-US", {
              year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "numeric",
            })}</time>}
          </div>
          <StoryImage article={article} eager />
          <p>{article.description}</p>
          {/^https?:\/\//i.test(article.url) && (
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="primary-button">
              Read full story at {article.source} <ArrowUpRight size={17} />
            </a>
          )}
        </article>
      )}
    </main>
  )
}
