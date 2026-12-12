"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Bookmark, Moon, Search, Sun, LogOut } from "lucide-react"

export default function Header() {
  const input = useRef<HTMLInputElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const router = useRouter()
  const path = usePathname()
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    setSignedIn(!!localStorage.getItem("newsphere_user"))
    if (input.current) input.current.value = ""
    function shortcut(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey ||
        (e.target instanceof HTMLElement && e.target.matches("input, textarea, select, [contenteditable]"))) return
      e.preventDefault()
      if (input.current?.offsetWidth) input.current.focus()
      else if (path !== "/search") router.push("/search")
      else document.querySelector<HTMLInputElement>("main input")?.focus()
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [path, router])

  return (
    <header className="masthead">
      <div className="wrap mast-row">
        <Link href="/" className="brand" aria-label="NewsSphere home">
          <img src="/icon.svg" width="38" height="38" alt="" />NewsSphere
        </Link>
        {path !== "/search" && (
          <form className="mast-search" role="search" onSubmit={event => {
            event.preventDefault()
            const query = input.current?.value.trim()
            router.push(query ? "/search?q=" + encodeURIComponent(query) : "/search")
          }}>
            <button aria-label="Search"><Search size={19} /></button>
            <input ref={input} aria-label="Search news" placeholder="Search news, topics, sources..." />
            <kbd>/</kbd>
          </form>
        )}
        <nav className="mast-actions" aria-label="Main">
          <Link href="/search" className="icon-button mobile-search" aria-label="Search"><Search /></Link>
          <Link className="bookmarks-link" aria-label="Bookmarks" href="/bookmarks" aria-current={path === "/bookmarks" ? "page" : undefined}>
            <Bookmark size={20} /><span>Bookmarks</span>
          </Link>
          <button className="icon-button theme-toggle" aria-label="Toggle dark mode"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <Moon className="moon" /><Sun className="sun" />
          </button>
          {signedIn ? (
            <button className="primary-button" onClick={() => {
              localStorage.removeItem("newsphere_user")
              setSignedIn(false)
            }}><LogOut size={15} />Sign out</button>
          ) : <Link href="/login" className="primary-button">Sign in</Link>}
        </nav>
      </div>
    </header>
  )
}
