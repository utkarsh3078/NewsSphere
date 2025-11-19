'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const router = useRouter()

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchInput.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchInput)}`)
      setSearchInput('')
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xl">NS</span>
          </div>
          <span className="text-xl font-bold text-foreground hidden sm:inline">NewsSphere</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-sm mx-4 hidden sm:block">
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search news..."
              className="w-full px-4 py-2 bg-secondary border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <Search className="absolute right-3 top-2.5 w-5 h-5 text-muted-foreground" />
          </div>
        </form>

        {/* Navigation */}
        <nav className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/search?q=`)}
            className="p-2 hover:bg-secondary rounded-lg transition-colors sm:hidden"
          >
            <Search className="w-5 h-5 text-foreground" />
          </button>
          <Link
            href="/bookmarks"
            className="px-4 py-2 text-foreground hover:bg-secondary rounded-lg transition-colors hidden sm:inline-block"
          >
            Bookmarks
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-medium"
          >
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  )
}
