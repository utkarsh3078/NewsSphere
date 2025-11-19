import React, { Suspense } from "react";
import Header from "@/components/header";
import SearchClient from "@/components/search-client";

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <Suspense
          fallback={<div className="text-center py-12">Loading search…</div>}
        >
          {/* Client component uses `useSearchParams()` and must be wrapped in Suspense */}
          <SearchClient />
        </Suspense>
      </main>
    </div>
  );
}
