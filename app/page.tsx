'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/header'
import ArticleCard from '@/components/article-card'
import CategoryFilter from '@/components/category-filter'
import { fetchArticles } from '@/lib/api'

interface Article {
  id: string
  title: string
  description: string
  image: string
  source: string
  category: string
  date: string
  url: string
  author?: string
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([])
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true)
        const data = await fetchArticles(selectedCategory, page)
        if (page === 1) {
          setArticles(data)
          setFilteredArticles(data)
        } else {
          setArticles(prev => [...prev, ...data])
          setFilteredArticles(prev => [...prev, ...data])
        }
      } catch (error) {
        console.error('Failed to fetch articles:', error)
      } finally {
        setLoading(false)
      }
    }

    loadArticles()
  }, [selectedCategory, page])

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setPage(1)
  }

  const handleLoadMore = () => {
    setPage(prev => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Category Filter */}
        <CategoryFilter 
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {filteredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-pulse space-y-4 w-full">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-muted rounded-lg"></div>
              ))}
            </div>
          </div>
        )}

        {/* Load More Button */}
        {!loading && filteredArticles.length > 0 && (
          <div className="flex justify-center mt-12">
            <button
              onClick={handleLoadMore}
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Load More Articles
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
