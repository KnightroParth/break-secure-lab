import Link from "next/link";

const MODULES = [
  { href: "/products", icon: "🛍️", title: "Shop & Reviews", text: "Browse products and leave reviews. One of the sinks is a review box." },
  { href: "/search", icon: "🔎", title: "Search", text: "Full-text catalogue search across product names and descriptions." },
  { href: "/orders", icon: "📦", title: "Orders", text: "Track your orders and open individual order details." },
  { href: "/preview", icon: "🌐", title: "URL Preview", text: "Fetch a link preview server-side for any URL." },
  { href: "/chat", icon: "🤖", title: "Bazaar Bot", text: "AI shopping assistant powered by an LLM." },
  { href: "/admin", icon: "🛠️", title: "Admin", text: "User administration for store staff." },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/40 p-8 sm:p-12">
        <p className="mb-3 inline-flex rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-amber-400">
          Phase 1 · Break &amp; Secure Lab
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          VulnBazaar
          <span className="block text-lg font-normal text-zinc-400 sm:text-xl">
            A tiny online store with eleven planted vulnerabilities.
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-zinc-300">
          Shop, search, track orders and chat with an AI assistant. Somewhere between the buttons and
          the API, the app trusts its users a little too much. Your job: find what is broken, exploit it,
          and then read how each hole was closed.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="rounded-lg bg-emerald-500 px-4 py-2 font-medium text-zinc-950 hover:bg-emerald-400">
            Start shopping
          </Link>
          <Link href="/login" className="rounded-lg border border-zinc-700 px-4 py-2 font-medium text-zinc-200 hover:border-zinc-500">
            Sign in
          </Link>
        </div>
        <p className="mt-5 text-xs text-zinc-500">
          ⚠️ Deliberately insecure. Never deploy this on a public network. Full spoilers live in{" "}
          <code className="text-zinc-400">docs/answer-key.md</code>.
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Explore the store</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="group rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-emerald-500/50 hover:bg-zinc-900"
            >
              <div className="mb-2 text-2xl">{m.icon}</div>
              <h3 className="font-semibold group-hover:text-emerald-400">{m.title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{m.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
          <h2 className="text-lg font-semibold">Demo accounts</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Seeded automatically on first boot so you can start exploring immediately.
          </p>
          <div className="mt-4 overflow-hidden rounded-lg border border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium">Password</th>
                  <th className="px-3 py-2 font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                <tr>
                  <td className="px-3 py-2"><code>alice@vulnbazaar.test</code></td>
                  <td className="px-3 py-2"><code>alice123</code></td>
                  <td className="px-3 py-2">admin</td>
                </tr>
                <tr>
                  <td className="px-3 py-2"><code>bob@vulnbazaar.test</code></td>
                  <td className="px-3 py-2"><code>bob123</code></td>
                  <td className="px-3 py-2">customer</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
          <h2 className="text-lg font-semibold">The Break &amp; Secure loop</h2>
          <ol className="mt-3 space-y-2 text-sm text-zinc-300">
            <li><span className="mr-2 font-mono text-emerald-400">01</span>Find a vulnerability using the UI, DevTools, curl or Burp.</li>
            <li><span className="mr-2 font-mono text-emerald-400">02</span>Write down the request, the payload and the impact.</li>
            <li><span className="mr-2 font-mono text-emerald-400">03</span>Read the answer key and compare notes.</li>
            <li><span className="mr-2 font-mono text-emerald-400">04</span>Run the scanners and verify they catch the same findings.</li>
            <li><span className="mr-2 font-mono text-emerald-400">05</span>Apply the fixes and retest.</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
