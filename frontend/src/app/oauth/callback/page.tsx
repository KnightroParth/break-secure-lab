"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { api, setToken } from "@/lib/api";

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const code = params.get("code");
    if (!code) {
      setError("Missing authorization code in the callback URL.");
      return;
    }
    api<{ access_token: string }>("/api/oauth/google/token", {
      method: "POST",
      body: JSON.stringify({ code }),
    })
      .then((data) => {
        setToken(data.access_token);
        router.replace("/account");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Sign-in failed"));
  }, [params, router]);

  return (
    <div className="mx-auto max-w-md rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
      {error ? (
        <>
          <h1 className="text-lg font-semibold text-red-300">OAuth sign-in failed</h1>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
        </>
      ) : (
        <p className="text-zinc-300">Completing sign-in…</p>
      )}
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-zinc-300">
          Completing sign-in…
        </div>
      }
    >
      <CallbackInner />
    </Suspense>
  );
}
