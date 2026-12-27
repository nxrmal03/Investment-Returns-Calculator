"use client";

import { formatINR } from "@/lib/format";
import { useTween } from "@/lib/useTween";

const COUNT_UP_FROM = [0, 0, 0];

function figureSize(text: string) {
  if (text.length <= 10) return "text-[clamp(2.75rem,8vw,6.5rem)]";
  if (text.length <= 15) return "text-[clamp(2rem,5.6vw,4.5rem)]";
  return "text-[clamp(1.25rem,3vw,2.25rem)]";
}

function altitude(multiplier: number) {
  if (multiplier < 1.5) return "On the launch pad";
  if (multiplier < 3) return "Lift-off!";
  if (multiplier < 10) return "In orbit!";
  if (multiplier < 50) return "Past the moon!";
  return "Deep space!";
}

export function ResultsDisplay({
  years,
  totalInvested,
  estimatedReturns,
  totalValue,
}: {
  years: number;
  totalInvested: number;
  estimatedReturns: number;
  totalValue: number;
}) {
  const total = formatINR(totalValue);
  const goal = [totalValue, totalInvested, Math.max(0, estimatedReturns)];
  const [shownTotal, shownInvested, shownReturns] = useTween(goal, 700, COUNT_UP_FROM);
  const multiplier = totalInvested > 0 ? totalValue / totalInvested : null;

  return (
    <div>
      <h1 className="font-wide text-2xl leading-tight sm:text-3xl">
        In {years} {years === 1 ? "year" : "years"}, your money could be worth
      </h1>
      <p className={`font-wide mt-1 leading-none tabular-nums wrap-anywhere ${figureSize(total)}`}>
        <span aria-hidden="true">{formatINR(shownTotal)}</span>
        <span aria-live="polite" className="sr-only">
          {total}
        </span>
      </p>
      <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3 text-lg">
        <Figure label="You invest" value={formatINR(shownInvested)} swatch="bg-[#4c1d95] dark:bg-[#5b21b6]" />
        <Figure label="Estimated returns" value={formatINR(shownReturns)} className="text-growth" swatch="bg-linear-to-r from-[#8b5cf6] to-[#d946ef]" />
        {multiplier !== null && <Figure label="Your money grows" value={`${multiplier.toFixed(2)}×`} />}
      </dl>
      {multiplier !== null && (
        <p key={altitude(multiplier)} className="btn-primary pop mt-5 inline-block -rotate-2 rounded-full px-5 py-2 text-lg font-semibold">
          {altitude(multiplier)}
        </p>
      )}
    </div>
  );
}

function Figure({ label, value, className = "", swatch }: { label: string; value: string; className?: string; swatch?: string }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-base text-soft">
        {swatch && <span className={`size-3 rounded-[4px] ${swatch}`} aria-hidden="true" />}
        {label}
      </dt>
      <dd className={`text-xl font-semibold tabular-nums ${className}`}>{value}</dd>
    </div>
  );
}
