"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import {
  addBookmark,
  removeBookmark,
  isBookmarked as checkIsBookmarked,
} from "@/lib/bookmarks";

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    description: string;
    image: string;
    source: string;
    category: string;
    date: string;
    url: string;
    author?: string;
  };
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Toggle persisted bookmark
    if (checkIsBookmarked(article.id)) {
      removeBookmark(article.id);
      setIsBookmarked(false);
    } else {
      addBookmark(article);
      setIsBookmarked(true);
    }
  };

  // initialize bookmark state from localStorage
  useEffect(() => {
    try {
      const bookmarked = checkIsBookmarked(article.id);
      setIsBookmarked(bookmarked);
    } catch {
      setIsBookmarked(false);
    }
  }, [article.id]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Encode the full article into the URL so the detail page can render it
  // Unicode-safe base64 encode the article JSON and then URL-encode it
  function base64EncodeUnicode(str: string) {
    if (typeof window === "undefined") {
      return Buffer.from(str, "utf8").toString("base64");
    }
    const encoder = new TextEncoder();
    const bytes = encoder.encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++)
      binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  const encoded = encodeURIComponent(
    base64EncodeUnicode(JSON.stringify(article))
  );

  return (
    <Link href={`/article/${encoded}`}>
      <article className="group cursor-pointer h-full">
        <div className="bg-card rounded-lg overflow-hidden border border-border hover:border-accent transition-colors h-full flex flex-col hover:shadow-lg">
          {/* Image */}
          <div className="relative w-full h-48 bg-muted overflow-hidden">
            <Image
              src={
                article.image ||
                "/placeholder.svg?height=192&width=400&query=news article"
              }
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-3 left-3">
              <span className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-medium capitalize">
                {article.category}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col grow">
            <h3 className="font-bold text-foreground line-clamp-2 group-hover:text-accent transition-colors mb-2">
              {article.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 grow">
              {article.description}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground">
                  {article.source}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(article.date)}
                </span>
              </div>
              <button
                onClick={handleBookmark}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-5 h-5 text-accent" />
                ) : (
                  <Bookmark className="w-5 h-5 text-muted-foreground hover:text-accent" />
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
