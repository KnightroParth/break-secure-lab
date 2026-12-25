"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { api, getToken } from "@/lib/api";

type Claims = { id: number; email: string; name: string; role: string };
type Profile = { id: number; email: string; name: string; role: string; bio: string };

export default function AccountPage() {
  const [claims, setClaims] = useState<Claims | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(true);

  const load = useCallback(async () => {
    try {
      const [c, p] = await Promise.all([api<Claims>("/api/auth/me"), api<Profile>("/api/me")]);
      setClaims(c);
      setProfile(p);
      setName(p.name);
      setBio(p.bio);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load account");
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      setSignedIn(false);
      return;
    }
    load();
  }, [load]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const updated = await api<Profile>("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ name, bio }),
      });
      setProfile(updated);
      setMessage("Profile saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    }
  }

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
        <p className="text-zinc-300">You are not signed in.</p>
        <Link href="/login" className="mt-4 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Account</h1>
      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
      )}

      {claims && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">Token claims</h2>
          <p className="mt-1 text-xs text-zinc-500">What the API reads out of your JWT (the token is the source of truth here).</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-emerald-300">
            {JSON.stringify(claims, null, 2)}
          </pre>
        </section>
      )}

      {profile && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">Profile</h2>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-400">Name</label>
              <input
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-400">Bio</label>
              <textarea
                className="h-24 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400">
                Save profile
              </button>
              {message && <span className="text-sm text-emerald-300">{message}</span>}
            </div>
          </form>
          <p className="mt-4 text-xs text-zinc-500">
            Role: <span className="text-zinc-300">{profile.role}</span> · Email: <span className="text-zinc-300">{profile.email}</span>
          </p>
        </section>
      )}
    </div>
  );
}
