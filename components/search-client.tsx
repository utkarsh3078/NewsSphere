"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import ArticleCard from "@/components/article-card";
import { searchArticles } from "@/lib/api";
import { Search, X } from "lucide-react";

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

export default function SearchClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [results, setResults] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [sortBy, setSortBy] = useState<"relevance" | "date">("relevance");
  const [filterSource, setFilterSource] = useState<string>("all");

  const performSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setResults([]);
        setHasSearched(false);
        return;
      }

      try {
        setLoading(true);
        setHasSearched(true);
        const searchResults = await searchArticles(query, sortBy, filterSource);
        setResults(searchResults);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [sortBy, filterSource]
  );

  useEffect(() => {
    performSearch(searchQuery);
  }, [searchQuery, sortBy, filterSource, performSearch]);

  const handleClearSearch = () => {
    setSearchQuery("");
    setResults([]);
    setHasSearched(false);
  };

  return (
    <>
      {/* Search Header */}
      <div className="mb-8">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, author, or keyword..."
            className="w-full pl-12 pr-12 py-3 bg-card border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="absolute right-4 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "relevance" | "date")
              }
              className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="relevance">Most Relevant</option>
              <option value="date">Most Recent</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Source
            </label>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="all">All Sources</option>
              <option value="news">News Sites</option>
              <option value="tech">Tech News</option>
              <option value="blogs">Blogs</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {hasSearched && (
        <div>
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              Found{" "}
              <span className="font-semibold text-foreground">
                {results.length}
              </span>{" "}
              results
              {searchQuery && (
                <span>
                  {" "}
                  for "
                  <span className="font-semibold text-foreground">
                    {searchQuery}
                  </span>
                  "
                </span>
              )}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-muted rounded-lg animate-pulse"
                ></div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              {results.map((article) => (
                <article
                  key={article.id}
                  className="bg-card border border-border rounded-lg p-4 hover:border-accent transition-colors hover:shadow-md cursor-pointer"
                >
                  <div className="flex gap-4">
                    {/* Image */}
                    <div className="w-32 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                      <img
                        src={
                          article.image ||
                          "/placeholder.svg?height=96&width=128&query=article"
                        }
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-grow min-w-0">
                      <h3 className="font-bold text-foreground line-clamp-2 hover:text-accent transition-colors mb-1">
                        {article.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {article.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="font-medium">{article.source}</span>
                        <span>•</span>
                        <span>
                          {new Date(article.date).toLocaleDateString()}
                        </span>
                        {article.author && (
                          <>
                            <span>•</span>
                            <span>{article.author}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No articles found. Try different search terms or filters.
              </p>
            </div>
          )}
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground text-lg">
            Enter a search query to find articles
          </p>
        </div>
      )}
    </>
  );
}
