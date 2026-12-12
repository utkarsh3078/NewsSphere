import { Suspense } from "react"
import SearchClient from "@/components/search-client"

export default function SearchPage() {
  return (
    <main className="wrap subpage">
      <h1>Search news</h1>
      <Suspense fallback={<div className="loading-line" />}>
        <SearchClient />
      </Suspense>
    </main>
  )
}
