"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { api, getToken, inr } from "@/lib/api";

type Review = {
  id: number;
  author_name: string;
  body: string;
  rating: number;
  created_at: string | null;
};

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  emoji: string;
  stock: number;
  reviews: Review[];
};

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [rating, setRating] = useState(5);
  const [signedIn, setSignedIn] = useState(false);

  const load = useCallback(() => {
    api<Product>(`/api/products/${id}`)
      .then((data) => {
        setProduct(data);
        setError("");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load product"));
  }, [id]);

  useEffect(() => {
    setSignedIn(Boolean(getToken()));
    load();
  }, [load]);

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    try {
      await api(`/api/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ body: reviewBody, rating }),
      });
      setReviewBody("");
      setRating(5);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post review");
    }
  }

  if (!product) {
    return (
      <div className="text-zinc-400">
        {error ? <span className="text-red-300">{error}</span> : "Loading product…"}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link href="/products" className="text-sm text-zinc-400 hover:text-white">
        ← Back to shop
      </Link>

      <section className="grid gap-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 md:grid-cols-3">
        <div className="flex h-40 items-center justify-center rounded-lg bg-zinc-950 text-7xl md:h-full">
          {product.emoji}
        </div>
        <div className="md:col-span-2">
          <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-3 text-zinc-300">{product.description}</p>
          <div className="mt-4 flex items-center gap-4">
            <span className="text-xl font-semibold text-emerald-400">{inr(product.price)}</span>
            <span className="text-sm text-zinc-500">{product.stock} in stock</span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Customer reviews</h2>
        {error && (
          <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
        )}

        <div className="space-y-3">
          {product.reviews.length === 0 && <p className="text-sm text-zinc-500">No reviews yet.</p>}
          {product.reviews.map((r) => (
            <article key={r.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <header className="mb-2 flex items-center gap-2 text-sm">
                <span className="font-medium">{r.author_name}</span>
                <span className="text-amber-400">{"★".repeat(Math.max(1, Math.min(5, r.rating)))}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-xs text-zinc-500">{r.created_at?.slice(0, 10)}</span>
              </header>
              {/* Review bodies are stored as HTML and rendered raw. */}
              <div className="text-sm text-zinc-300" dangerouslySetInnerHTML={{ __html: r.body }} />
            </article>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          {signedIn ? (
            <form onSubmit={submitReview} className="space-y-3">
              <h3 className="text-sm font-semibold">Write a review</h3>
              <textarea
                className="h-24 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                placeholder="Share your thoughts…"
                required
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-sm text-zinc-400">
                  Rating{" "}
                  <select
                    className="ml-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} ★
                      </option>
                    ))}
                  </select>
                </label>
                <button className="rounded-lg bg-emerald-500 px-4 py-1.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400">
                  Post review
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              <Link href="/login" className="text-emerald-400 hover:underline">
                Sign in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
