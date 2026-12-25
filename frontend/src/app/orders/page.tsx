"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { api, inr } from "@/lib/api";

type Order = {
  id: number;
  product_name: string | null;
  quantity: number;
  total: number;
  status: string;
  created_at: string | null;
};

const STATUS_STYLES: Record<string, string> = {
  delivered: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  shipped: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  processing: "border-amber-500/40 bg-amber-500/10 text-amber-300",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Order[]>("/api/orders")
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load orders"));
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Your orders</h1>
      <p className="mt-1 text-sm text-zinc-400">Orders placed with your account.</p>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}{" "}
          {error === "Not authenticated" && (
            <Link href="/login" className="text-emerald-400 hover:underline">
              Sign in
            </Link>
          )}
        </p>
      )}

      {orders && (
        <div className="mt-5 space-y-3">
          {orders.length === 0 && <p className="text-sm text-zinc-500">You have no orders yet.</p>}
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-emerald-500/50"
            >
              <div>
                <p className="font-medium">
                  <span className="mr-2 text-zinc-500">#{o.id}</span>
                  {o.product_name} × {o.quantity}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">{o.created_at?.slice(0, 10)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium text-emerald-400">{inr(o.total)}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs capitalize ${
                    STATUS_STYLES[o.status] ?? "border-zinc-700 text-zinc-300"
                  }`}
                >
                  {o.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
