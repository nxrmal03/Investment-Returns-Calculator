"use client";

import { Burst, Face } from "@/components/Fun";
import { Field } from "@/components/Field";
import { formatINR } from "@/lib/format";
import { useTween } from "@/lib/useTween";
import { useEffect, useRef, useState } from "react";

const SLOTS = 10;

const QUICK_SETS = [
  { label: "1L", value: 100_000 },
  { label: "5L", value: 500_000 },
  { label: "10L", value: 1_000_000 },
  { label: "25L", value: 2_500_000 },
  { label: "50L", value: 5_000_000 },
  { label: "1 Cr", value: 10_000_000 },
];

function parse(input: string) {
  const n = parseFloat(input.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function signed(value: number, text: string) {
  return (value >= 0 ? "+" : "−") + text;
}

export function CapitalSlotPlanner() {
  const [capitalText, setCapitalText] = useState("1000000");
  const [riskText, setRiskText] = useState("10");
  const [targetText, setTargetText] = useState("50");
  const [won, setWon] = useState<boolean[]>(() => Array.from({ length: SLOTS }, (_, i) => i < SLOTS / 2));

  const [rolling, setRolling] = useState(false);
  const [rolls, setRolls] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** Settles the slots one at a time, each with an even chance of a win. */
  function surprise() {
    const outcome = Array.from({ length: SLOTS }, () => Math.random() < 0.5);
    setRolling(true);
    const settle = (i: number) => {
      setWon((now) => now.map((w, j) => (j <= i ? outcome[j] : j === i + 1 ? !w : w)));
      if (i < SLOTS - 1) {
        timer.current = setTimeout(() => settle(i + 1), 170);
      } else {
        setRolling(false);
        setRolls((n) => n + 1);
      }
    };
    settle(0);
  }

  const capital = parse(capitalText);
  const riskPct = Math.min(100, parse(riskText));
  const targetPct = parse(targetText);

  const perSlot = capital / SLOTS;
  const riskAmt = perSlot * (riskPct / 100);
  const targetAmt = perSlot * (targetPct / 100);

  const scenarios = Array.from({ length: SLOTS + 1 }, (_, losses) => {
    const wins = SLOTS - losses;
    const profit = wins * targetAmt;
    const loss = losses * riskAmt;
    const net = profit - loss;
    return { wins, losses, profit, loss, net, pct: capital > 0 ? (net / capital) * 100 : 0 };
  });

  const wins = won.filter(Boolean).length;
  const current = scenarios[SLOTS - wins];
  const [shownNet] = useTween([current.net], 400);
  const minWins = scenarios.findLast((s) => s.net > 0)?.wins;

  return (
    <>
      <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr] lg:gap-14">
        <div className="glass flex flex-col gap-5 rounded-[28px] p-5 sm:p-7">
          <Field label="Total capital" prefix="₹" value={capitalText} onChange={setCapitalText} />
          <div role="group" aria-label="Quick amounts" className="grid grid-cols-3 gap-2">
            {QUICK_SETS.map((q) => (
              <button
                key={q.label}
                type="button"
                aria-pressed={capital === q.value}
                onClick={() => setCapitalText(String(q.value))}
                className={`h-11 rounded-full border font-medium transition-colors ${
                  capital === q.value
                    ? "border-line-strong bg-highlight text-ink"
                    : "border-line text-soft hover:border-line-strong hover:text-ink"
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Risk per slot" suffix="%" value={riskText} onChange={setRiskText} />
            <Field label="Target per slot" suffix="%" value={targetText} onChange={setTargetText} />
          </div>
        </div>

        <div className="lg:pt-4">
          <h2 className="font-wide text-2xl leading-tight sm:text-3xl">
            {current.wins} won, {current.losses} lost
          </h2>
          <p
            className={`font-wide mt-1 text-[clamp(2.25rem,6.4vw,5rem)] leading-none tabular-nums wrap-anywhere ${
              shownNet >= 0 ? "text-gain" : "text-loss"
            }`}
          >
            <span aria-hidden="true">{signed(shownNet, formatINR(Math.abs(shownNet)))}</span>
            <span aria-live={rolling ? "off" : "polite"} className="sr-only">
              {signed(current.net, formatINR(Math.abs(current.net)))}
            </span>
          </p>
          <p className="mt-3 text-lg text-soft">
            That is {signed(current.pct, Math.abs(current.pct).toFixed(1))}% on your capital.{" "}
            {minWins === undefined
              ? "With these settings, no number of wins makes a profit."
              : `You need at least ${minWins} ${minWins === 1 ? "win" : "wins"} out of ${SLOTS} to make a profit.`}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            <Figure label="Each slot" value={formatINR(perSlot)} />
            <Figure label="Risk" value={formatINR(riskAmt)} className="text-loss" />
            <Figure label="Target" value={formatINR(targetAmt)} className="text-gain" />
            <Figure label="Risk to reward" value={riskPct > 0 ? `1 : ${(targetPct / riskPct).toFixed(1)}` : "No risk set"} />
          </dl>
        </div>
      </div>

      <div className="relative mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={surprise}
          disabled={rolling}
          className="btn-primary h-13 rounded-full px-7 text-lg font-semibold disabled:opacity-70"
        >
          {rolling ? "Rolling…" : "Surprise me"}
        </button>
        <p className="text-lg text-soft">Every slot gets a fair coin flip. Real trades aren&apos;t this even.</p>
      </div>

      <div role="group" aria-label={`Your ${SLOTS} slots`} className="relative mt-6 grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-4">
        {rolls > 0 && !rolling && current.net > 0 && <Burst key={rolls} pieces={60} />}
        {won.map((isWin, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={isWin}
            aria-label={`Slot ${i + 1}, ${isWin ? "win" : "loss"}`}
            disabled={rolling}
            onClick={() => setWon(won.map((w, j) => (j === i ? !w : w)))}
            className="group flex flex-col items-center gap-2 rounded-[22px]"
          >
            <span className="glass relative block h-36 w-full overflow-hidden rounded-[22px] sm:h-56">
              <span
                style={{ animationDelay: `${i * 70}ms` }}
                className={`bouncy fill-up absolute inset-x-1.5 bottom-1.5 flex justify-center rounded-[16px] px-2 pt-4 transition-[height] group-hover:brightness-110 ${
                  isWin
                    ? "h-[calc(100%-12px)] bg-linear-to-t from-(--c1) via-(--c2) to-(--c3) text-(--on-glow) shadow-[0_0_28px_color-mix(in_srgb,var(--c2)_55%,transparent)]"
                    : "h-[42%] bg-[#ff9bb0] text-[#5b0f27]"
                }`}
              >
                <Face key={String(isWin)} happy={isWin} delay={(i * 0.7) % 5} />
              </span>
            </span>
            <span className={`font-semibold ${isWin ? "text-ink" : "text-loss"}`}>{isWin ? "Win" : "Loss"}</span>
          </button>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="font-wide text-2xl leading-tight sm:text-3xl">Every way it could go</h2>
        <p className="mt-2 text-lg text-soft">
          If all {SLOTS} slots reach the target, you make {formatINR(targetAmt * SLOTS)}.
        </p>
        <div className="glass mt-5 overflow-x-auto rounded-[28px] p-2 sm:p-4" tabIndex={0} role="region" aria-label="All outcomes">
          <table className="w-full min-w-[560px] tabular-nums sm:text-lg">
            <thead>
              <tr className="text-right text-base text-soft">
                <th scope="col" className="px-3 py-3 text-left font-medium">Outcome</th>
                <th scope="col" className="px-3 py-3 font-medium">Net result</th>
                <th scope="col" className="px-3 py-3 font-medium">Return</th>
                <th scope="col" className="px-3 py-3 font-medium">Profit</th>
                <th scope="col" className="px-3 py-3 font-medium">Loss</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s) => {
                const tone = s.net >= 0 ? "text-gain" : "text-loss";
                return (
                  <tr key={s.wins} className={`border-t border-line text-right transition-colors duration-300 ${s.wins === wins ? "bg-highlight" : ""}`}>
                    <th scope="row" className="px-3 py-2.5 text-left font-medium">
                      {s.wins} won, {s.losses} lost
                    </th>
                    <td className={`px-3 py-2.5 font-semibold ${tone}`}>{signed(s.net, formatINR(Math.abs(s.net)))}</td>
                    <td className={`px-3 py-2.5 font-semibold ${tone}`}>{signed(s.pct, Math.abs(s.pct).toFixed(1))}%</td>
                    <td className="px-3 py-2.5 text-soft">{formatINR(s.profit)}</td>
                    <td className="px-3 py-2.5 text-soft">{formatINR(s.loss)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Figure({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <dt className="text-soft">{label}</dt>
      <dd className={`text-xl font-semibold tabular-nums ${className}`}>{value}</dd>
    </div>
  );
}
