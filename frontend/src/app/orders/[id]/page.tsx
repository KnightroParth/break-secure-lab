"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { api, inr } from "@/lib/api";

type Order = {
  id: number;
  user_id: number;
  customer_email: string | null;
  product_name: string | null;
  quantity: number;
  total: number;
  status: string;
  shipping_address: string;
  created_at: string | null;
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Order>(`/api/orders/${params.id}`)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load order"));
  }, [params.id]);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Link href="/orders" className="text-sm text-zinc-400 hover:text-white">
          ← Back to orders
        </Link>
        <p className={error ? "text-red-300" : "text-zinc-400"}>{error || "Loading order…"}</p>
      </div>
    );
  }

  const rows: Array<[string, string]> = [
    ["Order", `#${order.id}`],
    ["Product", `${order.product_name} × ${order.quantity}`],
    ["Total", inr(order.total)],
    ["Status", order.status],
    ["Customer", order.customer_email ?? "—"],
    ["Shipping address", order.shipping_address],
    ["Placed on", order.created_at?.slice(0, 10) ?? "—"],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/orders" className="text-sm text-zinc-400 hover:text-white">
        ← Back to orders
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Order details</h1>
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
        <dl className="divide-y divide-zinc-800 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[160px_1fr] gap-4 px-4 py-3">
              <dt className="text-zinc-400">{label}</dt>
              <dd className="break-words text-zinc-100">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
