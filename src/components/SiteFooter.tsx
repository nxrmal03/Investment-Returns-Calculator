import { Logo } from "@/components/Logo";
import { calculateReturns } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import Link from "next/link";

const ANNUAL_RATE = 12;

const EXAMPLES = [
  { monthly: 5000, years: 10 },
  { monthly: 10000, years: 15 },
  { monthly: 15000, years: 20 },
  { monthly: 25000, years: 25 },
].map(({ monthly, years }) => ({
  monthly,
  years,
  value: calculateReturns({
    principal: 0,
    annualRatePct: ANNUAL_RATE,
    years,
    mode: "sip",
    monthlyInvestment: monthly,
  }).totalValue,
}));

export function SiteFooter() {
  // The space below keeps the last line clear of the dock.
  return (
    <footer className="pt-20 pb-32">
      <div className="ticker" role="region" aria-label="Examples of monthly investing" tabIndex={0}>
        {/* The second copy follows the first, so the strip loops without a gap. */}
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined}>
            {EXAMPLES.map(({ monthly, years, value }) => (
              <li key={monthly}>
                {formatINR(monthly)} a month for {years} years
                <strong className="font-wide text-2xl text-[#fde68a]">{formatINR(value)}</strong>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-center gap-x-8 gap-y-4 py-8 sm:flex-row sm:justify-between">
          <Logo className="text-3xl" />
          <nav aria-label="Footer" className="flex gap-x-6 font-medium whitespace-nowrap sm:gap-x-8 sm:text-lg">
            <Link href="/" className="flex h-11 items-center underline-offset-4 hover:underline">
              Returns calculator
            </Link>
            <Link href="/capital-planner" className="flex h-11 items-center underline-offset-4 hover:underline">
              Capital planner
            </Link>
          </nav>
        </div>
        <div className="flex flex-col gap-x-8 gap-y-2 border-t border-line-strong pt-5 text-center text-balance text-soft sm:flex-row sm:justify-between sm:text-left">
          <p>
            Figures in the strip assume {ANNUAL_RATE}% a year. For educational and planning purposes only. Actual
            returns will vary.
          </p>
          <p className="shrink-0">© 2026 Arise</p>
        </div>
      </div>
    </footer>
  );
}
