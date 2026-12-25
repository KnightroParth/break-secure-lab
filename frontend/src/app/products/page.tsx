"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { api, inr } from "@/lib/api";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  emoji: string;
  stock: number;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Product[]>("/api/products")
      .then(setProducts)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load products"));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Shop</h1>
        <p className="mt-1 text-sm text-zinc-400">Six carefully curated gadgets. Reviews are open to signed-in customers.</p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.id}`}
            className="group flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-emerald-500/50 hover:bg-zinc-900"
          >
            <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-zinc-950 text-5xl">{p.emoji}</div>
            <h2 className="font-semibold group-hover:text-emerald-400">{p.name}</h2>
            <p className="mt-1 line-clamp-3 flex-1 text-sm text-zinc-400">{p.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold text-emerald-400">{inr(p.price)}</span>
              <span className="text-xs text-zinc-500">{p.stock} in stock</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
