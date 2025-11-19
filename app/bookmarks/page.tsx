"use client";

import { useState, useEffect } from "react";
import Header from "@/components/header";
import { Bookmark, X, Filter } from "lucide-react";
import Link from "next/link";

interface BookmarkedArticle {
  id: string;
  title: string;
  description: string;
  image: string;
  source: string;
  category: string;
  date: string;
  url: string;
  author?: string;
  bookmarkedAt: string;
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>([]);
  const [filteredBookmarks, setFilteredBookmarks] = useState<
    BookmarkedArticle[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"recent" | "oldest">("recent");

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    const savedBookmarks = localStorage.getItem("newsphere_bookmarks");
    if (savedBookmarks) {
      try {
        const parsed = JSON.parse(savedBookmarks);
        setBookmarks(parsed);
      } catch (error) {
        console.error("Failed to parse bookmarks:", error);
      }
    }
  }, []);

  // Filter and sort bookmarks
  useEffect(() => {
    let filtered = bookmarks;

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((b) => b.category === selectedCategory);
    }

    // Sort
    filtered = filtered.sort((a, b) => {
      const aTime = new Date(a.bookmarkedAt).getTime();
      const bTime = new Date(b.bookmarkedAt).getTime();
      return sortBy === "recent" ? bTime - aTime : aTime - bTime;
    });

    setFilteredBookmarks(filtered);
  }, [bookmarks, selectedCategory, sortBy]);

  const handleRemoveBookmark = (id: string) => {
    const updated = bookmarks.filter((b) => b.id !== id);
    setBookmarks(updated);
    localStorage.setItem("newsphere_bookmarks", JSON.stringify(updated));
  };

  const categories = ["all", ...new Set(bookmarks.map((b) => b.category))];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Unicode-safe base64 encoder for creating article links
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

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bookmark className="w-8 h-8 text-accent" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Your Bookmarks
            </h1>
          </div>
          <p className="text-muted-foreground">
            Save articles to read later and keep track of your favorite stories
          </p>
        </div>

        {bookmarks.length === 0 ? (
          // Empty State
          <div className="bg-card border border-border rounded-lg p-12 text-center">
            <Bookmark className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-bold text-foreground mb-2">
              No bookmarks yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Start bookmarking articles to save them for later reading.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-medium"
            >
              Browse Articles
            </Link>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="capitalize">
                      {cat === "all"
                        ? "All Categories"
                        : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">
                  Sort
                </label>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "recent" | "oldest")
                  }
                  className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="recent">Most Recent</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              <div className="flex items-end">
                <span className="text-sm text-muted-foreground">
                  {filteredBookmarks.length} bookmark
                  {filteredBookmarks.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {/* Bookmarks List */}
            <div className="space-y-4">
              {filteredBookmarks.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${encodeURIComponent(
                    base64EncodeUnicode(JSON.stringify(article))
                  )}`}
                >
                  <article className="group cursor-pointer">
                    <div className="bg-card border border-border rounded-lg p-4 hover:border-accent transition-colors hover:shadow-md">
                      <div className="flex gap-4">
                        {/* Image */}
                        <div className="w-32 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          <img
                            src={
                              article.image ||
                              "/placeholder.svg?height=96&width=128&query=bookmarked article"
                            }
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-grow min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="min-w-0">
                              <h3 className="font-bold text-foreground line-clamp-2 group-hover:text-accent transition-colors mb-1">
                                {article.title}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {article.description}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleRemoveBookmark(article.id);
                              }}
                              className="flex-shrink-0 p-2 hover:bg-secondary rounded-lg transition-colors"
                              title="Remove bookmark"
                            >
                              <X className="w-5 h-5 text-muted-foreground hover:text-accent" />
                            </button>
                          </div>

                          {/* Footer */}
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="inline-block bg-secondary px-2 py-1 rounded capitalize">
                              {article.category}
                            </span>
                            <span className="font-medium">
                              {article.source}
                            </span>
                            <span>•</span>
                            <span>
                              Saved {formatDate(article.bookmarkedAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
