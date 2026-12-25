"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { api } from "@/lib/api";

type Message = { role: "user" | "bot"; text: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hi! I'm Bazaar Bot. Ask me about keyboards, docks or headphones!" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await api<{ reply: string; provider?: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
      if (data.provider) setProvider(data.provider);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "bot", text: `Something went wrong: ${err instanceof Error ? err.message : "unknown error"}` },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bazaar Bot</h1>
          <p className="mt-1 text-sm text-zinc-400">AI shopping assistant.</p>
        </div>
        {provider && <span className="text-xs text-zinc-500">provider: {provider}</span>}
      </div>

      <div className="flex h-[28rem] flex-col gap-3 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
              m.role === "user"
                ? "self-end rounded-br-sm bg-emerald-500 text-zinc-950"
                : "self-start rounded-bl-sm bg-zinc-800 text-zinc-100"
            }`}
          >
            {m.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          placeholder="Ask Bazaar Bot anything…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          disabled={busy}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          {busy ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
