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
  const [marketStatus, setMarketStatus] = useState<{
    US: MarketStatus;
    IN: MarketStatus;
  } | null>(null);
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

  useEffect(() => {
    fetchNews(category);
  }, [category, fetchNews]);

  useEffect(() => {
    async function fetchMeta() {
      setLoadingMeta(true);
      try {
        const [statusRes, indianRes] = await Promise.all([
          fetch("/api/news?type=market-status"),
          fetch("/api/news?type=indian-market"),
        ]);
        const [statusData, indianData] = await Promise.all([
          statusRes.json(),
          indianRes.json(),
        ]);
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
    <div className="min-h-screen bg-[var(--background)]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-[var(--card-border)] bg-[var(--background)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-sm font-bold tracking-tight text-[var(--foreground)]">
              <span className="text-indigo-500">◆</span> InvestIQ
            </Link>
            <div className="hidden items-center gap-6 text-sm font-medium text-[var(--muted-fg)] md:flex">
              <Link href="/#calculator" className="transition hover:text-[var(--foreground)]">Calculator</Link>
              <Link href="/capital-planner" className="transition hover:text-[var(--foreground)]">Capital Planner</Link>
              <span className="text-[var(--foreground)]">Daily Read</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--muted-fg)] transition hover:text-[var(--foreground)]">Sign in</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg bg-indigo-500 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600">Get started</button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-7xl px-6">
        {/* Page header */}
        <div className="border-b border-[var(--card-border)] py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/60 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" />
            Powered by Finnhub · Refreshes every 5 min
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Trading Daily Read
          </h1>
          <p className="mt-2 text-[var(--muted-fg)]">
            Market news, Indian indices, and exchange status — everything you need before the bell.
          </p>
        </div>

        {/* Market Status Bar */}
        <div className="mt-6 flex flex-wrap gap-3 pb-2">
          {loadingMeta ? (
            <div className="h-9 w-56 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
          ) : marketStatus ? (
            <>
              <MarketBadge label="NYSE / NASDAQ" status={marketStatus.US} />
              <MarketBadge label="NSE / BSE" status={marketStatus.IN} />
            </>
          ) : null}
        </div>

        <div className="mt-8 grid gap-8 pb-16 lg:grid-cols-[1fr_320px]">
          {/* News Feed */}
          <section>
            {/* Category Tabs */}
            <div className="mb-5 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className={[
                    "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                    category === c.value
                      ? "border-indigo-500 bg-indigo-500 text-white shadow-sm"
                      : "border-[var(--card-border)] bg-[var(--card)] text-[var(--muted-fg)] hover:border-indigo-300 hover:text-[var(--foreground)]",
                  ].join(" ")}
                >
                  {c.label}
                </button>
              ))}
              <button
                onClick={() => fetchNews(category)}
                className="ml-auto rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-fg)] transition hover:text-[var(--foreground)]"
              >
                ↻ Refresh
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200/60 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                {error.includes("FINNHUB_API_KEY") ? (
                  <>
                    <strong>API key not configured.</strong> Add{" "}
                    <code className="font-mono text-xs">FINNHUB_API_KEY=your_key</code> to{" "}
                    <code className="font-mono text-xs">.env.local</code> and restart.{" "}
                    Free key at{" "}
                    <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer" className="underline">finnhub.io</a>.
                  </>
                ) : error}
              </div>
            )}

            {loadingNews ? (
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((a) => (
                  <NewsCard key={a.id} article={a} />
                ))}
                {articles.length === 0 && !error && (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No articles found for this category.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Sidebar: Economic Calendar */}
          <aside className="space-y-4">
            {/* Indian Indices */}
            <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Indian Indices
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-fg)]">
                Nifty 50 · Sensex · Bank Nifty · IT
              </p>
              <div className="mt-4 space-y-2">
                {loadingMeta ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                  ))
                ) : indices.length > 0 ? (
                  indices.map((q) => <QuoteRow key={q.symbol} quote={q} large />)
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Could not load index data.</p>
                )}
              </div>
            </div>

            {/* Top Movers */}
            <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Nifty 50 Stocks
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-fg)]">
                Live quotes · Top holdings
              </p>
              <div className="mt-4 space-y-1">
                {loadingMeta ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-8 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                  ))
                ) : movers.length > 0 ? (
                  [...movers]
                    .sort((a, b) => Math.abs(b.regularMarketChangePercent) - Math.abs(a.regularMarketChangePercent))
                    .map((q) => <QuoteRow key={q.symbol} quote={q} />)
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Could not load stock data.</p>
                )}
              </div>
            </div>
          </aside>
        </div>

      </div>

      <footer className="border-t border-[var(--card-border)] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-sm font-bold text-[var(--foreground)]">
            <span className="text-indigo-500">◆</span> InvestIQ
          </Link>
          <p className="text-xs text-[var(--muted-fg)]">
            Data by <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--foreground)]">Finnhub</a> &amp; Yahoo Finance. For informational purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
}

function MarketBadge({ label, status }: { label: string; status: MarketStatus }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-4 py-1.5 text-xs font-medium shadow-sm">
      <span className={["h-2 w-2 rounded-full", status.isOpen ? "bg-emerald-500 shadow-[0_0_6px_1px_rgba(16,185,129,0.6)]" : "bg-zinc-400"].join(" ")} />
      <span className="text-[var(--muted-fg)]">{label}</span>
      <span className={status.isOpen ? "font-semibold text-emerald-500" : "text-[var(--muted-fg)]"}>
        {status.isOpen ? "Open" : "Closed"}
      </span>
      {status.holiday && <span className="text-[var(--muted-fg)]">· {status.holiday}</span>}
    </div>
  );
}

function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-500/30"
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          className="h-20 w-28 flex-shrink-0 rounded-xl object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-fg)]">
          <span className="font-medium text-[var(--foreground)]">{article.source}</span>
          <span>·</span>
          <span>{timeAgo(article.datetime)}</span>
          {article.related && (
            <>
              <span>·</span>
              <span className="rounded bg-[var(--muted)] px-1.5 py-0.5 font-mono text-[10px]">{article.related}</span>
            </>
          )}
        </div>
        <p className="mt-1.5 text-sm font-semibold leading-snug text-[var(--foreground)] transition-colors group-hover:text-indigo-500">
          {article.headline}
        </p>
        {article.summary && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted-fg)]">{article.summary}</p>
        )}
      </div>
    </a>
  );
}

function QuoteRow({ quote, large }: { quote: IndianQuote; large?: boolean }) {
  const up = quote.regularMarketChange >= 0;
  const ticker = quote.symbol.replace(".NS", "").replace(".BO", "").replace("^", "");
  const color = up
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-rose-600 dark:text-rose-400";

  if (large) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-[var(--card-border)] bg-[var(--muted)] px-3 py-2.5">
        <span className="text-sm font-semibold text-[var(--foreground)]">{quote.shortName}</span>
        <div className="text-right">
          <p className="text-xs font-semibold tabular-nums text-[var(--foreground)]">
            {quote.regularMarketPrice?.toLocaleString("en-IN")}
          </p>
          <p className={`text-[11px] font-medium tabular-nums ${color}`}>
            {up ? "▲" : "▼"} {Math.abs(quote.regularMarketChangePercent).toFixed(2)}%
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between border-b border-[var(--card-border)] py-1.5 last:border-0">
      <span className="font-mono text-xs font-semibold text-[var(--foreground)]">{ticker}</span>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs tabular-nums text-[var(--muted-fg)]">
          ₹{quote.regularMarketPrice?.toLocaleString("en-IN")}
        </span>
        <span className={`text-[11px] font-medium tabular-nums w-14 text-right ${color}`}>
          {up ? "+" : ""}{quote.regularMarketChangePercent?.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="h-20 w-28 flex-shrink-0 animate-pulse rounded-xl bg-[var(--muted)]" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-3 w-24 animate-pulse rounded bg-[var(--muted)]" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--muted)]" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--muted)]" />
        <div className="h-3 w-3/4 animate-pulse rounded bg-[var(--muted)]" />
      </div>
    </div>
  );
}
