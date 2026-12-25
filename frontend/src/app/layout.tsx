import type { Metadata } from "next";
import type { ReactNode } from "react";

import Navbar from "@/components/Navbar";

import "./globals.css";

export const metadata: Metadata = {
  title: "VulnBazaar — Break & Secure Lab",
  description: "An intentionally vulnerable e-commerce app for hands-on AppSec practice.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-8">{children}</main>
        <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
          VulnBazaar is intentionally vulnerable — run it locally only. Answer key:{" "}
          <code className="text-zinc-400">docs/answer-key.md</code>
        </footer>
      </body>
    </html>
  );
}
