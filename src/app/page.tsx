"use client";

import { InvestmentForm, type InvestmentFormErrors, type InvestmentFormValues } from "@/components/InvestmentForm";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { ReturnsPieChart } from "@/components/ReturnsPieChart";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@clerk/nextjs";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { calculateReturns } from "@/lib/finance";
import React, { useMemo, useState, useEffect } from "react";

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

  useEffect(() => {
    fetch("/api/news?type=general")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setNews(d.slice(0, 3)))
      .catch(() => {});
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
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>

      {/* Nav */}
      <nav className="border-b sticky top-0 z-50 backdrop-blur-md" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-7">
            <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>
              InvestIQ
            </span>
            <div className="hidden items-center gap-5 text-sm md:flex" style={{ color: "var(--text-muted)" }}>
              <a href="#calculator" className="transition hover:text-[var(--text)]">Calculator</a>
              <Link href="/capital-planner" className="transition hover:text-[var(--text)]">Capital Planner</Link>
              <Link href="/news" className="transition hover:text-[var(--text)]">Daily Read</Link>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg px-3 py-1.5 text-sm transition" style={{ color: "var(--text-muted)" }}>
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg px-4 py-1.5 text-sm font-medium transition" style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>
                    Sign up
                  </button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="border-b px-5 py-16 text-center" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
        <div className="mx-auto max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium" style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-muted)" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
            Free · Real-time market data
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--text)" }}>
            Plan your investments
            <br />
            <span style={{ color: "var(--accent)" }}>with confidence</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Calculate compound returns, plan capital allocation, and read daily market news — all in one clean tool.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#calculator"
              className="rounded-lg px-5 py-2.5 text-sm font-medium shadow-sm transition hover:opacity-90"
              style={{ background: "var(--accent)", color: "var(--accent-fg)" }}
            >
              Open calculator
            </a>
            <Link
              href="/news"
              className="rounded-lg border px-5 py-2.5 text-sm font-medium transition hover:border-[var(--border-strong)]"
              style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
            >
              Today&apos;s news →
            </Link>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="border-b px-5 py-14" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto max-w-5xl">

          {/* Single unified card */}
          <div className="overflow-hidden rounded-2xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>

            {/* Card header */}
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
              <div>
                <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Investment Returns Calculator</h2>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Results update as you type</p>
              </div>
              <span
                className="rounded-full px-2.5 py-1 text-xs font-medium"
                style={
                  hasErrors
                    ? { background: "#fef2f2", color: "#991b1b" }
                    : { background: "var(--accent-subtle)", color: "var(--accent-muted)" }
                }
              >
                {hasErrors ? "Fix inputs" : "✓ Ready"}
              </span>
            </div>

            {/* Card body */}
            <div className="grid divide-y lg:grid-cols-2 lg:divide-x lg:divide-y-0" style={{ "--tw-divide-opacity": 1, borderColor: "var(--border)" } as React.CSSProperties}>

              {/* Left: inputs */}
              <div className="p-6">
                <InvestmentForm values={values} errors={errors} onChange={setValues} />
              </div>

              {/* Right: results + chart */}
              <div className="divide-y p-6 space-y-5" style={{ borderColor: "var(--border)" }}>
                <ResultsDisplay
                  totalInvested={result.totalInvested}
                  estimatedReturns={result.estimatedReturns}
                  totalValue={result.totalValue}
                />
                <div className="pt-5">
                  <ReturnsPieChart invested={result.totalInvested} returns={result.estimatedReturns} />
                </div>
              </div>
            </div>

            {/* Card footer */}
            <div className="border-t px-6 py-3" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
              <p className="text-xs" style={{ color: "var(--text-faint)" }}>
                Educational estimate only · Uses A = P(1 + r/100)ᵗ · Not financial advice
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* News preview */}
      <section className="border-b px-5 py-14" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent)" }}>Market Intel</p>
              <h2 className="mt-1 text-xl font-semibold" style={{ color: "var(--text)" }}>Today&apos;s Trading News</h2>
            </div>
            <Link href="/news" className="text-sm font-medium transition hover:opacity-70" style={{ color: "var(--accent)" }}>
              View all →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {news.length > 0
              ? news.map((a) => <NewsCard key={a.id} article={a} />)
              : Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-5 py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>InvestIQ</span>
          <div className="flex gap-5 text-xs" style={{ color: "var(--text-muted)" }}>
            <Link href="/capital-planner" className="hover:text-[var(--text)] transition">Capital Planner</Link>
            <Link href="/news" className="hover:text-[var(--text)] transition">Daily Read</Link>
          </div>
          <span className="text-xs" style={{ color: "var(--text-faint)" }}>For educational purposes only.</span>
        </div>
      </footer>
    </div>
  );
}

function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border transition hover:shadow-md"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image}
          alt=""
          className="h-32 w-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      )}
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-faint)" }}>
          <span>{article.source}</span>
          <span>·</span>
          <span>{timeAgo(article.datetime)}</span>
        </div>
        <p className="mt-1.5 flex-1 text-sm font-medium leading-snug transition-colors group-hover:text-[var(--accent)] line-clamp-3" style={{ color: "var(--text)" }}>
          {article.headline}
        </p>
      </div>
    </a>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="h-32 animate-pulse" style={{ background: "var(--bg-subtle)" }} />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-16 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
        <div className="h-3.5 w-full animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
        <div className="h-3.5 w-4/5 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
      </div>
    </div>
  );
}

