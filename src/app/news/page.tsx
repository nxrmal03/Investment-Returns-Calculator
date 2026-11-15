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

interface EconomicEvent {
  actual: number | null;
  country: string;
  estimate: number | null;
  event: string;
  impact: string;
  prev: number | null;
  time: string;
  unit: string;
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

function impactColor(impact: string) {
  if (impact === "high")
    return "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300";
  if (impact === "medium")
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
  return "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
}

export default function NewsPage() {
  const { isSignedIn } = useAuth();
  const [category, setCategory] = useState<Category>("general");
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [marketStatus, setMarketStatus] = useState<{
    US: MarketStatus;
    IN: MarketStatus;
  } | null>(null);
  const [calendar, setCalendar] = useState<EconomicEvent[]>([]);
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
        const [statusRes, calRes] = await Promise.all([
          fetch("/api/news?type=market-status"),
          fetch("/api/news?type=calendar"),
        ]);
        const [statusData, calData] = await Promise.all([
          statusRes.json(),
          calRes.json(),
        ]);
        if (!statusData.error) setMarketStatus(statusData);
        if (!calData.error && Array.isArray(calData.economicCalendar)) {
          setCalendar(calData.economicCalendar.slice(0, 10));
        }
      } finally {
        setLoadingMeta(false);
      }
    }
    fetchMeta();
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_20%_0%,rgba(14,165,233,0.18),transparent_40%),radial-gradient(900px_circle_at_80%_10%,rgba(34,197,94,0.16),transparent_42%),linear-gradient(to_bottom,rgba(255,255,255,1),rgba(245,245,245,1))] px-4 py-10 transition-colors dark:bg-[radial-gradient(1200px_circle_at_20%_0%,rgba(14,165,233,0.14),transparent_40%),radial-gradient(900px_circle_at_80%_10%,rgba(34,197,94,0.12),transparent_42%),linear-gradient(to_bottom,rgba(7,7,10,1),rgba(0,0,0,1))] sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs font-medium text-zinc-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-950/40 dark:text-zinc-300">
              Powered by Finnhub · Refreshes every 5 min
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
              Trading Daily Read
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Market news, economic calendar, and exchange status — everything you need before the bell.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-zinc-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              ← Calculator
            </Link>
            <Link
              href="/capital-planner"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-zinc-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              Capital Planner →
            </Link>
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-zinc-600 shadow-sm transition hover:border-blue-400 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-blue-500 dark:hover:text-blue-400">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg border border-blue-500 bg-blue-500 px-3 py-2 font-mono text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600">
                    Sign Up
                  </button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </header>

        {/* Market Status Bar */}
        <div className="mt-6 flex flex-wrap gap-3">
          {loadingMeta ? (
            <div className="h-9 w-56 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
          ) : marketStatus ? (
            <>
              <MarketBadge label="NYSE / NASDAQ" status={marketStatus.US} />
              <MarketBadge label="NSE / BSE" status={marketStatus.IN} />
            </>
          ) : null}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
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
                      ? "border-blue-500 bg-blue-500 text-white shadow-sm"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-blue-400 hover:text-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-blue-500 dark:hover:text-blue-400",
                  ].join(" ")}
                >
                  {c.label}
                </button>
              ))}
              <button
                onClick={() => fetchNews(category)}
                className="ml-auto rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-500 transition hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              >
                ↻ Refresh
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error.includes("FINNHUB_API_KEY") ? (
                  <>
                    <strong>API key not configured.</strong> Add{" "}
                    <code className="font-mono text-xs">FINNHUB_API_KEY=your_key</code> to{" "}
                    <code className="font-mono text-xs">.env.local</code> and restart the dev server.{" "}
                    Get a free key at{" "}
                    <a
                      href="https://finnhub.io"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      finnhub.io
                    </a>
                    .
                  </>
                ) : (
                  error
                )}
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
            <div className="rounded-2xl border border-black/5 bg-white/60 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-950/40">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Economic Calendar
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Next 7 days · High-impact events first
              </p>
              <div className="mt-4 space-y-3">
                {loadingMeta ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800"
                    />
                  ))
                ) : calendar.length > 0 ? (
                  calendar
                    .sort((a, b) => {
                      const order = { high: 0, medium: 1, low: 2 };
                      return (
                        (order[a.impact as keyof typeof order] ?? 3) -
                        (order[b.impact as keyof typeof order] ?? 3)
                      );
                    })
                    .map((ev, i) => <CalendarEvent key={i} event={ev} />)
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    No events found or API key missing.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        <footer className="mt-10 text-xs text-zinc-500 dark:text-zinc-400">
          Data provided by{" "}
          <a
            href="https://finnhub.io"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Finnhub
          </a>
          . For informational purposes only. Not financial advice.
        </footer>
      </div>
    </div>
  );
}

function MarketBadge({ label, status }: { label: string; status: MarketStatus }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 py-1.5 text-xs font-medium backdrop-blur dark:border-white/10 dark:bg-zinc-950/40">
      <span
        className={[
          "h-2 w-2 rounded-full",
          status.isOpen ? "bg-emerald-500 shadow-[0_0_6px_1px_rgba(16,185,129,0.6)]" : "bg-zinc-400",
        ].join(" ")}
      />
      <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
      <span
        className={
          status.isOpen
            ? "font-semibold text-emerald-600 dark:text-emerald-400"
            : "text-zinc-500 dark:text-zinc-400"
        }
      >
        {status.isOpen ? "Open" : "Closed"}
      </span>
      {status.holiday && (
        <span className="text-zinc-400 dark:text-zinc-500">· {status.holiday}</span>
      )}
    </div>
  );
}

function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 rounded-2xl border border-black/5 bg-white/60 p-4 shadow-sm backdrop-blur transition hover:border-blue-200 hover:shadow-md dark:border-white/10 dark:bg-zinc-950/40 dark:hover:border-blue-500/40"
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          className="h-20 w-28 flex-shrink-0 rounded-xl object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {article.source}
          </span>
          <span>·</span>
          <span>{timeAgo(article.datetime)}</span>
          {article.related && (
            <>
              <span>·</span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-zinc-800">
                {article.related}
              </span>
            </>
          )}
        </div>
        <p className="mt-1.5 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
          {article.headline}
        </p>
        {article.summary && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
            {article.summary}
          </p>
        )}
      </div>
    </a>
  );
}

function CalendarEvent({ event }: { event: EconomicEvent }) {
  const date = new Date(event.time);
  return (
    <div className="rounded-lg border border-black/5 bg-white/50 p-3 dark:border-white/10 dark:bg-zinc-900/50">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold leading-snug text-zinc-800 dark:text-zinc-100">
          {event.event}
        </span>
        <span
          className={[
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
            impactColor(event.impact),
          ].join(" ")}
        >
          {event.impact}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span>{event.country}</span>
        <span>
          {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}{" "}
          {date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
        </span>
        {event.estimate !== null && (
          <span>
            Est: <strong className="text-zinc-700 dark:text-zinc-300">{event.estimate}{event.unit}</strong>
          </span>
        )}
        {event.prev !== null && (
          <span>
            Prev: <strong className="text-zinc-700 dark:text-zinc-300">{event.prev}{event.unit}</strong>
          </span>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex gap-4 rounded-2xl border border-black/5 bg-white/60 p-4 shadow-sm dark:border-white/10 dark:bg-zinc-950/40">
      <div className="h-20 w-28 flex-shrink-0 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-3 w-3/4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
    </div>
  );
}
