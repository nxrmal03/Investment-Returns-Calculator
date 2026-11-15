"use client";

import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Category = "general" | "forex" | "crypto" | "merger";

interface NewsArticle {
  id: number;
  headline: string;
  summary: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
  category: string;
  related: string;
}

interface MarketStatus {
  exchange: string;
  holiday: string | null;
  isOpen: boolean;
  session: string;
  t: number;
  timezone: string;
}

interface IndianQuote {
  symbol: string;
  shortName: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketPreviousClose: number;
}

const CATEGORIES: { label: string; value: Category }[] = [
  { label: "General", value: "general" },
  { label: "Forex", value: "forex" },
  { label: "Crypto", value: "crypto" },
  { label: "M&A", value: "merger" },
];

function timeAgo(unix: number) {
  const diff = Math.floor(Date.now() / 1000) - unix;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NewsPage() {
  const { isSignedIn } = useAuth();
  const [category, setCategory] = useState<Category>("general");
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [marketStatus, setMarketStatus] = useState<{ US: MarketStatus; IN: MarketStatus } | null>(null);
  const [indices, setIndices] = useState<IndianQuote[]>([]);
  const [movers, setMovers] = useState<IndianQuote[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async (cat: Category) => {
    setLoadingNews(true);
    setError(null);
    try {
      const res = await fetch(`/api/news?type=${cat}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setArticles(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load news");
    } finally {
      setLoadingNews(false);
    }
  }, []);

  useEffect(() => { fetchNews(category); }, [category, fetchNews]);

  useEffect(() => {
    async function fetchMeta() {
      setLoadingMeta(true);
      try {
        const [statusRes, indianRes] = await Promise.all([
          fetch("/api/news?type=market-status"),
          fetch("/api/news?type=indian-market"),
        ]);
        const [statusData, indianData] = await Promise.all([statusRes.json(), indianRes.json()]);
        if (!statusData.error) setMarketStatus(statusData);
        if (!indianData.error) {
          setIndices(indianData.indices ?? []);
          setMovers(indianData.movers ?? []);
        }
      } finally {
        setLoadingMeta(false);
      }
    }
    fetchMeta();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>

      {/* Nav */}
      <nav className="border-b sticky top-0 z-50 backdrop-blur-md" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-7">
            <Link href="/" className="text-sm font-semibold transition hover:opacity-70" style={{ color: "var(--text)" }}>
              InvestIQ
            </Link>
            <div className="hidden items-center gap-5 text-sm md:flex" style={{ color: "var(--text-muted)" }}>
              <Link href="/#calculator" className="transition hover:text-[var(--text)]">Calculator</Link>
              <Link href="/capital-planner" className="transition hover:text-[var(--text)]">Capital Planner</Link>
              <span style={{ color: "var(--text)" }}>Daily Read</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg px-3 py-1.5 text-sm transition" style={{ color: "var(--text-muted)" }}>Sign in</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg px-4 py-1.5 text-sm font-medium" style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>Sign up</button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Page header */}
      <div className="border-b px-5 py-8" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Trading Daily Read</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Market news, Indian indices, and exchange status.
          </p>

          {/* Market status badges */}
          <div className="mt-4 flex flex-wrap gap-2">
            {loadingMeta ? (
              <div className="h-7 w-48 animate-pulse rounded-full" style={{ background: "var(--border)" }} />
            ) : marketStatus ? (
              <>
                <MarketBadge label="NYSE / NASDAQ" status={marketStatus.US} />
                <MarketBadge label="NSE / BSE" status={marketStatus.IN} />
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">

          {/* News feed */}
          <div>
            {/* Category tabs */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className="rounded-lg border px-3.5 py-1.5 text-xs font-medium transition"
                  style={
                    category === c.value
                      ? { background: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-fg)" }
                      : { background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }
                  }
                >
                  {c.label}
                </button>
              ))}
              <button
                onClick={() => fetchNews(category)}
                className="ml-auto rounded-lg border px-3 py-1.5 text-xs transition"
                style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
              >
                ↻ Refresh
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border px-4 py-3 text-sm" style={{ background: "#fef2f2", borderColor: "#fecaca", color: "#991b1b" }}>
                {error.includes("FINNHUB_API_KEY") ? (
                  <>Add <code className="font-mono text-xs">FINNHUB_API_KEY=your_key</code> to <code className="font-mono text-xs">.env.local</code>. Free key at <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer" className="underline">finnhub.io</a>.</>
                ) : error}
              </div>
            )}

            {loadingNews ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="space-y-3">
                {articles.map((a) => <NewsCard key={a.id} article={a} />)}
                {articles.length === 0 && !error && (
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>No articles found.</p>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Indian Indices */}
            <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Indian Indices</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Nifty 50 · Sensex · Bank Nifty · IT</p>
              <div className="mt-4 space-y-2">
                {loadingMeta
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-10 animate-pulse rounded-lg" style={{ background: "var(--bg-subtle)" }} />
                    ))
                  : indices.length > 0
                  ? indices.map((q) => <IndexRow key={q.symbol} quote={q} />)
                  : <p className="text-xs" style={{ color: "var(--text-muted)" }}>Could not load data.</p>}
              </div>
            </div>

            {/* Top movers */}
            <div className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Nifty 50 Stocks</h2>
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Sorted by biggest move</p>
              <div className="mt-4">
                {loadingMeta
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="my-1.5 h-6 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
                    ))
                  : movers.length > 0
                  ? [...movers]
                      .sort((a, b) => Math.abs(b.regularMarketChangePercent) - Math.abs(a.regularMarketChangePercent))
                      .map((q) => <StockRow key={q.symbol} quote={q} />)
                  : <p className="text-xs" style={{ color: "var(--text-muted)" }}>Could not load data.</p>}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t px-5 py-8" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-sm font-semibold" style={{ color: "var(--text)" }}>InvestIQ</Link>
          <p className="text-xs" style={{ color: "var(--text-faint)" }}>
            Data by <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer" className="underline">Finnhub</a> &amp; Yahoo Finance. Not financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

function MarketBadge({ label, status }: { label: string; status: MarketStatus }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium" style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}>
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: status.isOpen ? "#10b981" : "var(--text-faint)", boxShadow: status.isOpen ? "0 0 6px #10b981" : "none" }}
      />
      {label}
      <span style={{ color: status.isOpen ? "#10b981" : "var(--text-faint)", fontWeight: 600 }}>
        {status.isOpen ? "Open" : "Closed"}
      </span>
    </div>
  );
}

function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-3 rounded-xl border p-3 transition hover:shadow-sm"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          className="h-16 w-24 flex-shrink-0 rounded-lg object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]" style={{ color: "var(--text-faint)" }}>
          <span className="font-medium" style={{ color: "var(--text-muted)" }}>{article.source}</span>
          <span>·</span>
          <span>{timeAgo(article.datetime)}</span>
          {article.related && (
            <>
              <span>·</span>
              <span className="rounded px-1 py-0.5 font-mono" style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>{article.related}</span>
            </>
          )}
        </div>
        <p className="mt-1 text-sm font-medium leading-snug transition-colors group-hover:text-[var(--accent)]" style={{ color: "var(--text)" }}>
          {article.headline}
        </p>
        {article.summary && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-5" style={{ color: "var(--text-muted)" }}>
            {article.summary}
          </p>
        )}
      </div>
    </a>
  );
}

function IndexRow({ quote }: { quote: IndianQuote }) {
  const up = quote.regularMarketChange >= 0;
  return (
    <div className="flex items-center justify-between rounded-lg px-3 py-2" style={{ background: "var(--bg-subtle)" }}>
      <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>{quote.shortName}</span>
      <div className="text-right">
        <p className="text-xs font-semibold tabular-nums" style={{ color: "var(--text)" }}>
          {quote.regularMarketPrice?.toLocaleString("en-IN")}
        </p>
        <p className="text-[10px] font-medium tabular-nums" style={{ color: up ? "#10b981" : "#ef4444" }}>
          {up ? "▲" : "▼"} {Math.abs(quote.regularMarketChangePercent).toFixed(2)}%
        </p>
      </div>
    </div>
  );
}

function StockRow({ quote }: { quote: IndianQuote }) {
  const up = quote.regularMarketChange >= 0;
  const ticker = quote.symbol.replace(".NS", "").replace(".BO", "");
  return (
    <div className="flex items-center justify-between border-b py-1.5 last:border-0" style={{ borderColor: "var(--border)" }}>
      <span className="font-mono text-xs font-semibold" style={{ color: "var(--text)" }}>{ticker}</span>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
          ₹{quote.regularMarketPrice?.toLocaleString("en-IN")}
        </span>
        <span className="w-14 text-right text-[11px] font-medium tabular-nums" style={{ color: up ? "#10b981" : "#ef4444" }}>
          {up ? "+" : ""}{quote.regularMarketChangePercent?.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex gap-3 rounded-xl border p-3" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="h-16 w-24 flex-shrink-0 animate-pulse rounded-lg" style={{ background: "var(--bg-subtle)" }} />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-2.5 w-20 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
        <div className="h-3.5 w-full animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
        <div className="h-3.5 w-4/5 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
      </div>
    </div>
  );
}
