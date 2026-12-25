"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { api } from "@/lib/api";

type Preview = {
  url: string;
  status_code: number | null;
  content_type?: string;
  body: string;
  error?: string;
};

export default function PreviewPage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function fetchPreview(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const data = await api<Preview>(`/api/preview?url=${encodeURIComponent(url)}`);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">URL Preview</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Paste any link and the server will fetch it for you and show the first part of the response.
      </p>

      <form onSubmit={fetchPreview} className="mt-5 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          disabled={busy}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          {busy ? "Fetching…" : "Preview"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
      )}

      {result && (
        <div className="mt-5 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-zinc-800 px-4 py-2 text-xs text-zinc-400">
            <span>
              Status:{" "}
              <span className="font-medium text-zinc-200">{result.status_code ?? "network error"}</span>
            </span>
            {result.content_type && (
              <span>
                Content-Type: <span className="text-zinc-200">{result.content_type}</span>
              </span>
            )}
          </div>
          {result.error && <p className="px-4 pt-3 text-sm text-red-300">{result.error}</p>}
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words p-4 text-xs text-zinc-300">
            {result.body || "(empty body)"}
          </pre>
        </div>
      )}
    </div>
  );
}
