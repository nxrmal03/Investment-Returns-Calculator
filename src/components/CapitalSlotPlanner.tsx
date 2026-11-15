"use client";

import { useState, useMemo } from "react";

const SLOTS = 10;

function fmtINR(n: number): string {
  if (n >= 10_000_000) return "₹" + (n / 10_000_000).toFixed(2) + " Cr";
  if (n >= 100_000)    return "₹" + (n / 100_000).toFixed(2) + " L";
  if (n >= 1_000)      return "₹" + (n / 1_000).toFixed(1) + " K";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function fmtFull(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

const QUICK_SETS = [
  { label: "1L",   value: 100_000 },
  { label: "5L",   value: 500_000 },
  { label: "10L",  value: 1_000_000 },
  { label: "25L",  value: 2_500_000 },
  { label: "50L",  value: 5_000_000 },
  { label: "1 Cr", value: 10_000_000 },
];

export function CapitalSlotPlanner() {
  const [capital, setCapital] = useState(1_000_000);
  const [raw, setRaw] = useState("1000000");
  const [riskPct, setRiskPct] = useState(10);
  const [targetPct, setTargetPct] = useState(50);

  const perSlot   = capital / SLOTS;
  const riskAmt   = perSlot * (riskPct / 100);
  const targetAmt = perSlot * (targetPct / 100);
  const maxProfit = targetAmt * SLOTS;

  const minWins = useMemo(() => {
    for (let w = 0; w <= SLOTS; w++) {
      if (w * targetAmt - (SLOTS - w) * riskAmt > 0) return w;
    }
    return SLOTS;
  }, [targetAmt, riskAmt]);

  function handleInput(val: string) {
    setRaw(val);
    const n = parseFloat(val.replace(/,/g, "")) || 0;
    setCapital(n);
  }

  const scenarios = useMemo(() =>
    Array.from({ length: SLOTS + 1 }, (_, i) => {
      const wins   = SLOTS - i;
      const losses = i;
      const profit = wins * targetAmt;
      const loss   = losses * riskAmt;
      const net    = profit - loss;
      const pct    = capital > 0 ? (net / capital) * 100 : 0;
      return { wins, losses, profit, loss, net, pct };
    }),
  [targetAmt, riskAmt, capital]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-8">

      {/* Capital input card */}
      <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-end gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Total Capital
            </label>
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
              <span className="text-lg font-semibold" style={{ color: "var(--text-faint)" }}>₹</span>
              <input
                type="number"
                value={raw}
                onChange={e => handleInput(e.target.value)}
                className="w-44 bg-transparent text-xl font-semibold outline-none"
                style={{ color: "var(--text)" }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Risk %
            </label>
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
              <input
                type="number"
                min={1} max={100}
                value={riskPct}
                onChange={e => setRiskPct(Math.min(100, Math.max(0, Number(e.target.value))))}
                className="w-16 bg-transparent text-xl font-semibold outline-none"
                style={{ color: "#ef4444" }}
              />
              <span className="text-lg font-semibold" style={{ color: "var(--text-faint)" }}>%</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Target %
            </label>
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
              <input
                type="number"
                min={1} max={1000}
                value={targetPct}
                onChange={e => setTargetPct(Math.max(0, Number(e.target.value)))}
                className="w-16 bg-transparent text-xl font-semibold outline-none"
                style={{ color: "#10b981" }}
              />
              <span className="text-lg font-semibold" style={{ color: "var(--text-faint)" }}>%</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Quick Set
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_SETS.map(q => (
                <button
                  key={q.label}
                  onClick={() => { setCapital(q.value); setRaw(String(q.value)); }}
                  className="rounded-full border px-3 py-1 text-xs font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  style={{ borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--bg-subtle)" }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Capital",   value: fmtINR(capital),   accent: "var(--accent)" },
          { label: "Per Slot",        value: fmtINR(perSlot),   accent: "var(--text)" },
          { label: "Max Risk / Slot", value: fmtINR(riskAmt),   accent: "#ef4444" },
          { label: "Target / Slot",   value: fmtINR(targetAmt), accent: "#10b981" },
        ].map(t => (
          <div key={t.label} className="rounded-xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>{t.label}</div>
            <div className="mt-1 text-lg font-bold tabular-nums" style={{ color: t.accent }}>{t.value}</div>
          </div>
        ))}
      </div>

      {/* Slots grid */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>10 Trade Slots</h2>
          <div className="flex gap-4 text-xs" style={{ color: "var(--text-faint)" }}>
            <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-red-500" />Risk {riskPct}%</span>
            <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: "#10b981" }} />Target {targetPct}%</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Array.from({ length: SLOTS }, (_, i) => (
            <div key={i} className="rounded-xl border p-4 transition hover:border-[var(--accent)]" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between">
                <span className="rounded px-2 py-0.5 text-xs font-bold" style={{ background: "var(--accent-subtle)", color: "var(--accent)" }}>
                  S-{String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>1/10</span>
              </div>
              <div className="mt-3 text-sm font-bold tabular-nums" style={{ color: "var(--text)" }}>{fmtFull(perSlot)}</div>
              <div className="my-3 h-1 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                <div className="flex h-full gap-px">
                  <div className="h-full flex-[9] rounded-l-full" style={{ background: "var(--accent)", opacity: 0.3 }} />
                  <div className="h-full flex-[1] rounded-r-full bg-red-500" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span style={{ color: "var(--text-faint)" }}>Risk</span>
                  <span className="font-semibold tabular-nums text-red-500">{fmtFull(riskAmt)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: "var(--text-faint)" }}>Target</span>
                  <span className="font-semibold tabular-nums" style={{ color: "#10b981" }}>{fmtFull(targetAmt)}</span>
                </div>
              </div>
              <div className="mt-3 rounded py-1 text-center text-xs font-semibold" style={{ background: "var(--accent-subtle)", color: "var(--accent-muted)" }}>
                R:R = 1 : {(targetPct / riskPct).toFixed(1)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t" style={{ borderColor: "var(--border)" }} />

      {/* Scenario section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Profit Scenarios — All 10 Trades
          </h2>
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>
            Best case: {fmtINR(maxProfit)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-5 py-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Total Profit if ALL 10 Win</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>10 × (per slot × {targetPct}% target)</div>
          </div>
          <div className="text-2xl font-bold tabular-nums" style={{ color: "#10b981" }}>{fmtFull(maxProfit)}</div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border px-4 py-3 text-xs" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)", color: "var(--text-muted)" }}>
          <span style={{ color: "var(--accent)" }}>✦</span>
          <span>Minimum wins needed to be profitable: <strong style={{ color: "#10b981" }}>{minWins} wins out of 10</strong></span>
        </div>

        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: "var(--border)" }}>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
                {["Outcome", "Gross Profit", "Gross Loss", "Net P&L", "P&L %", "Return %"].map(h => (
                  <th key={h} className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest first:text-left" style={{ color: "var(--text-muted)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scenarios.map(({ wins, losses, profit, loss, net, pct }) => {
                const isMinProfit = wins === minWins;
                const isAllWin   = wins === SLOTS;
                const isAllLoss  = wins === 0;
                const netColor   = net >= 0 ? "#10b981" : "#ef4444";
                const barPct     = Math.min(Math.abs(pct) / 50 * 100, 100);
                const pctStr     = (net >= 0 ? "+" : "") + pct.toFixed(1) + "%";
                const rowBg      = isAllWin || isMinProfit ? "rgba(16,185,129,0.04)" : isAllLoss ? "rgba(239,68,68,0.04)" : "transparent";

                return (
                  <tr key={wins} className="border-b transition" style={{ borderColor: "var(--border)", background: rowBg }}>
                    <td className="px-4 py-3 text-left">
                      <span className="flex items-center gap-2">
                        <span>
                          <span className="font-bold" style={{ color: "#10b981" }}>{wins}W</span>
                          {" / "}
                          <span className="font-bold text-red-500">{losses}L</span>
                        </span>
                        {isAllWin    && <span className="rounded px-1.5 py-0.5 text-xs font-bold" style={{ background: "rgba(16,185,129,0.12)", color: "#10b981" }}>Best</span>}
                        {isMinProfit && !isAllWin && <span className="rounded px-1.5 py-0.5 text-xs font-bold" style={{ background: "rgba(16,185,129,0.12)", color: "#10b981" }}>Min Profit</span>}
                        {isAllLoss   && <span className="rounded px-1.5 py-0.5 text-xs font-bold" style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>Worst</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums" style={{ color: wins > 0 ? "#10b981" : "var(--text-faint)" }}>
                      {wins > 0 ? "+" + fmtFull(profit) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums" style={{ color: losses > 0 ? "#ef4444" : "var(--text-faint)" }}>
                      {losses > 0 ? "−" + fmtFull(loss) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums" style={{ color: netColor }}>
                      {net >= 0 ? "+" : "−"}{fmtFull(Math.abs(net))}
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums" style={{ color: netColor }}>{pctStr}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                          <div className="h-full rounded-full" style={{ width: `${barPct}%`, background: netColor }} />
                        </div>
                        <span className="min-w-[44px] text-xs font-semibold tabular-nums" style={{ color: netColor }}>{pctStr}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border-t" style={{ borderColor: "var(--border)" }} />

      <div className="rounded-lg border px-4 py-3 text-xs" style={{ background: "var(--accent-subtle)", borderColor: "var(--border)", color: "var(--accent-muted)" }}>
        ⚠ Risk is set at <strong>{riskPct}%</strong> of each slot&apos;s capital. The reward-to-risk ratio is{" "}
        <strong>{(targetPct / riskPct).toFixed(1)}:1</strong> — for every rupee risked, the target is {(targetPct / riskPct).toFixed(1)}x. For educational and planning purposes only.
      </div>

    </div>
  );
}
