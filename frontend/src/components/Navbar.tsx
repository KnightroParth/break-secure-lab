"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api, getToken, setToken } from "@/lib/api";

const LINKS = [
  { href: "/products", label: "Shop" },
  { href: "/search", label: "Search" },
  { href: "/orders", label: "Orders" },
  { href: "/preview", label: "URL Preview" },
  { href: "/chat", label: "Bazaar Bot" },
  { href: "/admin", label: "Admin" },
];

type Me = { name?: string; role?: string };

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let active = true;
    if (!getToken()) {
      setMe(null);
      return;
    }
    api<Me>("/api/auth/me")
      .then((data) => {
        if (active) setMe(data);
      })
      .catch(() => {
        if (active) setMe(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  function logout() {
    setToken(null);
    setMe(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="text-lg">🛡️</span> VulnBazaar
          <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-400 sm:inline">
            deliberately vulnerable
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm text-zinc-300">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-2.5 py-1 hover:bg-zinc-800 hover:text-white ${
                pathname.startsWith(link.href) ? "bg-zinc-800 text-white" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 text-sm">
          {me ? (
            <>
              <Link
                href="/account"
                className="rounded-md px-2 py-1 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                {me.name} <span className="text-zinc-500">({me.role})</span>
              </Link>
              <button
                onClick={logout}
                className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300 hover:border-zinc-500 hover:text-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-emerald-500 px-3 py-1 font-medium text-zinc-950 hover:bg-emerald-400"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
