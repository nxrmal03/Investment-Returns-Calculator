"use client";

import { InvestmentForm, type InvestmentFormErrors, type InvestmentFormValues } from "@/components/InvestmentForm";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { ReturnsPieChart } from "@/components/ReturnsPieChart";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@clerk/nextjs";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { calculateReturns } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { useMemo, useState, useEffect } from "react";

const DEFAULTS: InvestmentFormValues = {
  principal: "100000",
  annualRatePct: "12",
  years: 10,
  mode: "lumpsum",
  monthlyInvestment: "5000",
};

function parseNumber(input: string) {
  const cleaned = input.replace(/,/g, "").trim();
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function validate(values: InvestmentFormValues): InvestmentFormErrors {
  const errors: InvestmentFormErrors = {};
  const principal = parseNumber(values.principal);
  const rate = parseNumber(values.annualRatePct);
  const years = values.years;
  const monthly = parseNumber(values.monthlyInvestment);
  if (!Number.isFinite(principal) || principal < 0) errors.principal = "Enter a valid non-negative amount.";
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) errors.annualRatePct = "Enter a rate between 0 and 100.";
  if (!Number.isFinite(years) || years < 0 || years > 60) errors.years = "Enter a time period between 0 and 60 years.";
  if (values.mode === "sip" && (!Number.isFinite(monthly) || monthly < 0)) errors.monthlyInvestment = "Enter a valid non-negative monthly amount.";
  return errors;
}

interface NewsArticle {
  id: number;
  headline: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
}

function timeAgo(unix: number) {
  const diff = Math.floor(Date.now() / 1000) - unix;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Home() {
  const { isSignedIn } = useAuth();
  const [values, setValues] = useState<InvestmentFormValues>(DEFAULTS);
  const errors = useMemo(() => validate(values), [values]);
  const hasErrors = Object.keys(errors).length > 0;
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch("/api/news?type=general")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setNews(d.slice(0, 4)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const result = useMemo(() => {
    if (hasErrors) return { totalInvested: 0, totalValue: 0, estimatedReturns: 0 };
    return calculateReturns({
      principal: parseNumber(values.principal),
      annualRatePct: parseNumber(values.annualRatePct),
      years: values.years,
      mode: values.mode,
      monthlyInvestment: values.mode === "sip" ? parseNumber(values.monthlyInvestment) : undefined,
    });
  }, [hasErrors, values]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Nav */}
      <nav className={[
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-[var(--card-border)] bg-[var(--background)]/90 backdrop-blur-xl shadow-sm"
          : "bg-transparent",
      ].join(" ")}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <span className="text-sm font-bold tracking-tight text-[var(--foreground)]">
              <span className="text-indigo-500">◆</span> InvestIQ
            </span>
            <div className="hidden items-center gap-6 text-sm font-medium text-[var(--muted-fg)] md:flex">
              <a href="#calculator" className="transition hover:text-[var(--foreground)]">Calculator</a>
              <Link href="/capital-planner" className="transition hover:text-[var(--foreground)]">Capital Planner</Link>
              <Link href="/news" className="transition hover:text-[var(--foreground)]">Daily Read</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--muted-fg)] transition hover:text-[var(--foreground)]">
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg bg-indigo-500 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600">
                    Get started
                  </button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-24 pt-20 text-center">
        {/* background blobs */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[120px]" />
          <div className="absolute right-0 top-32 h-72 w-72 rounded-full bg-sky-400/10 blur-[80px]" />
          <div className="absolute left-0 top-48 h-72 w-72 rounded-full bg-violet-500/10 blur-[80px]" />
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/60 bg-indigo-50/80 px-4 py-1.5 text-xs font-semibold text-indigo-600 backdrop-blur dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            Free · No signup required · Real-time
          </div>
          <h1 className="mt-6 text-5xl font-bold tracking-tight text-[var(--foreground)] sm:text-6xl">
            Your money,{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 bg-clip-text text-transparent">
              working harder
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted-fg)]">
            Calculate compound returns, plan capital allocation, and stay ahead with real-time market news — all in one place.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#calculator"
              className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-600 hover:shadow-indigo-500/40"
            >
              Start calculating →
            </a>
            <Link
              href="/news"
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] shadow-sm transition hover:border-indigo-300 dark:hover:border-indigo-500/40"
            >
              Today&apos;s market news
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-4">
          {[
            { label: "Compound formula", value: "A = P(1+r)ᵗ" },
            { label: "SIP supported", value: "Monthly SIP" },
            { label: "Live market data", value: "Finnhub + NSE" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-sm">
              <div className="text-lg font-bold text-[var(--foreground)]">{s.value}</div>
              <div className="mt-1 text-xs text-[var(--muted-fg)]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="px-6 pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
              Investment Returns Calculator
            </h2>
            <p className="mt-3 text-[var(--muted-fg)]">
              Adjust inputs to see your projected returns instantly. Switch between lump sum and SIP.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <InvestmentForm values={values} errors={errors} onChange={setValues} />

              {/* Quick note */}
              <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                    ⚡
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--foreground)]">Educational estimate</div>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted-fg)]">
                      Markets fluctuate and actual returns will differ. Use this as a planning tool, not a guarantee.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <StatusPill label="INR" value={formatINR(1234567)} />
                      <StatusPill label="Updates" value="Real-time" tone="success" />
                      <StatusPill
                        label="Validation"
                        value={hasErrors ? "Fix inputs" : "All good"}
                        tone={hasErrors ? "danger" : "success"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <ResultsDisplay
                totalInvested={result.totalInvested}
                estimatedReturns={result.estimatedReturns}
                totalValue={result.totalValue}
              />
              <ReturnsPieChart
                invested={result.totalInvested}
                returns={result.estimatedReturns}
              />
            </div>
          </div>
        </div>
      </section>

      {/* News preview */}
      <section className="border-t border-[var(--card-border)] bg-[var(--muted)] px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-indigo-500">Market Intel</div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)]">
                Today&apos;s Trading News
              </h2>
              <p className="mt-2 text-[var(--muted-fg)]">
                Latest headlines from global markets, refreshed every 5 minutes.
              </p>
            </div>
            <Link
              href="/news"
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] shadow-sm transition hover:border-indigo-300 dark:hover:border-indigo-500/40"
            >
              Full news feed →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {news.length > 0
              ? news.map((a) => <NewsPreviewCard key={a.id} article={a} />)
              : Array.from({ length: 4 }).map((_, i) => <SkeletonNewsCard key={i} />)}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--card-border)] px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
            <span className="text-indigo-500">◆</span> InvestIQ
          </div>
          <div className="flex flex-wrap gap-6 text-xs text-[var(--muted-fg)]">
            <Link href="/capital-planner" className="transition hover:text-[var(--foreground)]">Capital Planner</Link>
            <Link href="/news" className="transition hover:text-[var(--foreground)]">Daily Read</Link>
          </div>
          <p className="text-xs text-[var(--muted-fg)]">
            For educational purposes only. Not financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

function NewsPreviewCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          className="h-36 w-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[10px] font-medium text-[var(--muted-fg)]">
          <span>{article.source}</span>
          <span>·</span>
          <span>{timeAgo(article.datetime)}</span>
        </div>
        <p className="mt-2 flex-1 text-sm font-semibold leading-snug text-[var(--foreground)] group-hover:text-indigo-500 transition-colors line-clamp-3">
          {article.headline}
        </p>
      </div>
    </a>
  );
}

function SkeletonNewsCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)]">
      <div className="h-36 animate-pulse bg-[var(--muted)]" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-20 animate-pulse rounded bg-[var(--muted)]" />
        <div className="h-4 w-full animate-pulse rounded bg-[var(--muted)]" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--muted)]" />
      </div>
    </div>
  );
}

function StatusPill({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "success" | "danger" }) {
  const cls =
    tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
    : tone === "danger" ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
    : "border-[var(--card-border)] bg-[var(--card)] text-[var(--muted-fg)]";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      <span className="opacity-70">{label}:</span>
      <span className="font-semibold">{value}</span>
    </span>
  );
}
