"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { API_BASE, api, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("bob@vulnbazaar.test");
  const [password, setPassword] = useState("bob123");
  const [name, setName] = useState("");
  const [oauthEmail, setOauthEmail] = useState("bob@vulnbazaar.test");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { email, password, name };
      const data = await api<{ access_token: string }>(path, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(data.access_token);
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  function googleDemo() {
    // Mock identity provider: redirects back to /oauth/callback with a code.
    const redirectUri = `${window.location.origin}/oauth/callback`;
    window.location.href = `${API_BASE}/api/oauth/google/authorize?redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&email=${encodeURIComponent(oauthEmail)}`;
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500";

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
        <div className="mb-5 flex gap-2">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                mode === m ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-300 hover:text-white"
              }`}
            >
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-400">Name</label>
              <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-400">Email</label>
            <input
              className={inputClass}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-zinc-400">Password</label>
            <input
              className={inputClass}
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-xs text-zinc-500">
          Demo users: <code>alice@vulnbazaar.test</code> / <code>alice123</code> (admin),{" "}
          <code>bob@vulnbazaar.test</code> / <code>bob123</code> (customer)
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
        <h2 className="font-semibold">Continue with Google</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Demo OAuth flow served by the backend (no real Google consent screen — it just signs in as the email below).
        </p>
        <div className="mt-4 space-y-3">
          <input
            className={inputClass}
            value={oauthEmail}
            onChange={(e) => setOauthEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <button
            onClick={googleDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm font-medium hover:border-zinc-500"
          >
            <span aria-hidden>🔐</span> Sign in with Google (demo)
          </button>
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Real Google OAuth looks different, but the redirect dance — including the <code>redirect_uri</code> parameter —
          is the same.
        </p>
      </div>
    </div>
  );
}
