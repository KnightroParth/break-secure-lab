"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";

type AdminUser = {
  id: number;
  email: string;
  name: string;
  role: string;
  bio: string;
  created_at: string | null;
};

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminUser[]>("/api/admin/users")
      .then(setUsers)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load users"));
  }, []);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold tracking-tight">Admin · Users</h1>
      <p className="mt-1 text-sm text-zinc-400">Staff-only view of all registered accounts.</p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}{" "}
          {error === "Not authenticated" && (
            <Link href="/login" className="text-emerald-400 hover:underline">
              Sign in
            </Link>
          )}
        </div>
      )}

      {users && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-xs uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Bio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 bg-zinc-900/60">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 text-zinc-500">{u.id}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs ${
                        u.role === "admin"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-zinc-700 text-zinc-300"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-zinc-400">{u.bio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
