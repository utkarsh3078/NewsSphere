"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/header";
import { fetchArticleDetail } from "@/lib/api";
import { Bookmark, BookmarkCheck, Share2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  addBookmark,
  removeBookmark,
  isBookmarked as checkIsBookmarked,
} from "@/lib/bookmarks";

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

export default function ArticlePage({ params }: { params: any }) {
  const router = useRouter();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        const resolvedParams = await params;
        const id = resolvedParams?.id;
        const data = await fetchArticleDetail(id);
        setArticle(data);
      } catch (error) {
        console.error("Failed to fetch article:", error);
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [params]);

  // initialize bookmark state when article loads
  useEffect(() => {
    if (!article) return;
    try {
      setIsBookmarked(checkIsBookmarked(article.id));
    } catch {
      setIsBookmarked(false);
    }
  }, [article]);

  const handleBookmark = () => {
    if (!article) return;

    if (checkIsBookmarked(article.id)) {
      removeBookmark(article.id);
      setIsBookmarked(false);
    } else {
      addBookmark(article);
      setIsBookmarked(true);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article?.title,
        text: article?.description,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-96 bg-muted rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded w-5/6"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Article not found</p>
            <Link href="/" className="text-accent hover:text-accent/80">
              Return to home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Article Header */}
        <article>
          {/* Category and Meta */}
          <div className="mb-4 flex items-center gap-3">
            <span className="bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-medium capitalize">
              {article.category}
            </span>
            <span className="text-sm text-muted-foreground">
              {formatDate(article.date)}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            {article.title}
          </h1>

          {/* Author and Source */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
            <div>
              {article.author && (
                <p className="font-medium text-foreground">{article.author}</p>
              )}
              <p className="text-sm text-muted-foreground">{article.source}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleBookmark}
                className="p-3 hover:bg-secondary rounded-lg transition-colors"
                title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-5 h-5 text-accent" />
                ) : (
                  <Bookmark className="w-5 h-5 text-muted-foreground hover:text-accent" />
                )}
              </button>
              <button
                onClick={handleShare}
                className="p-3 hover:bg-secondary rounded-lg transition-colors"
                title="Share article"
              >
                <Share2 className="w-5 h-5 text-muted-foreground hover:text-accent" />
              </button>
            </div>
          </div>

          {/* Featured Image */}
          <div className="relative w-full h-96 mb-8 rounded-lg overflow-hidden bg-muted">
            <Image
              src={
                article.image ||
                "/placeholder.svg?height=384&width=768&query=article featured image"
              }
              alt={article.title}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Article Content */}
          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              {article.description}
            </p>

            {/* Extended content sections */}
            <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">
              Overview
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              {article.description} This section provides deeper context and
              background information relevant to the story. The article explores
              various angles and perspectives to give readers a comprehensive
              understanding of the topic at hand.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">
              Key Points
            </h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-6">
              <li>Primary finding or development related to the story</li>
              <li>Secondary impact or consequence of the news</li>
              <li>Expert opinion or analysis on the matter</li>
              <li>Future implications or expected outcomes</li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">
              Analysis
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              In-depth analysis of the situation, including expert commentary
              and historical context. This section breaks down the complexities
              and provides reader insights into the broader implications of the
              news story.
            </p>
          </div>

          {/* Source Link */}
          <div className="bg-secondary rounded-lg p-4 mb-8 border border-border">
            <p className="text-sm text-muted-foreground mb-2">
              Read full article on {article.source}
            </p>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent/80 font-medium inline-flex items-center gap-2"
            >
              Visit original article
              <span>→</span>
            </a>
          </div>

          {/* Related Actions */}
          <div className="border-t border-border pt-8">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Found this helpful?
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleShare}
                className="flex-1 px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Share This Story
              </button>
              <button
                onClick={handleBookmark}
                className="flex-1 px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-medium"
              >
                {isBookmarked ? "Remove Bookmark" : "Save for Later"}
              </button>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
