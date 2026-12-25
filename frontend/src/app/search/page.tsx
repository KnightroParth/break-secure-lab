"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { api, inr } from "@/lib/api";

type SearchResult = {
  id: number;
  name: string;
  description: string;
  price: number;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function runSearch(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<SearchResult[]>(`/api/search?q=${encodeURIComponent(query)}`);
      setResults(data);
    } catch (err) {
      setResults(null);
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Search products</h1>
      <p className="mt-1 text-sm text-zinc-400">Searches product names and descriptions.</p>

      <form onSubmit={runSearch} className="mt-5 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          placeholder="Try: keyboard, dock, headphones…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          disabled={busy}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          {busy ? "Searching…" : "Search"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
      )}

      {results !== null && (
        <div className="mt-6 space-y-3">
          {results.length === 0 && <p className="text-sm text-zinc-500">No products matched.</p>}
          {results.map((r) => (
            <div key={r.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{r.name}</h2>
                  <p className="mt-1 text-sm text-zinc-400">{r.description}</p>
                </div>
                <span className="whitespace-nowrap font-medium text-emerald-400">
                  {typeof r.price === "number" ? inr(r.price) : String(r.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
