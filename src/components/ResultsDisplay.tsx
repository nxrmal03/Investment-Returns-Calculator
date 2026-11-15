"use client";

import { formatINR } from "@/lib/format";

export function ResultsDisplay({
  totalInvested,
  estimatedReturns,
  totalValue,
}: {
  totalInvested: number;
  estimatedReturns: number;
  totalValue: number;
}) {
  const positiveReturns = Math.max(0, estimatedReturns);
  const multiplier = totalInvested > 0 ? (totalValue / totalInvested).toFixed(2) : "—";

  return (
    <div>
      <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Results</h2>
      <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
        Invested · returns · total value
      </p>

      <div className="mt-5 space-y-3">
        <StatRow
          label="Total invested"
          value={formatINR(totalInvested)}
          sub="principal"
        />
        <StatRow
          label="Estimated returns"
          value={formatINR(positiveReturns)}
          sub="earnings"
          accent
        />

        {/* Total value — prominent */}
        <div className="rounded-xl p-4" style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium opacity-80">Total value</p>
              <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight">
                {formatINR(totalValue)}
              </p>
            </div>
            <div className="rounded-lg px-2.5 py-1 text-xs font-semibold" style={{ background: "rgba(0,0,0,0.15)", color: "var(--accent-fg)" }}>
              {multiplier}×
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div
      className="flex items-center justify-between rounded-lg px-4 py-3"
      style={{ background: "var(--bg-subtle)", borderLeft: accent ? "3px solid #10b981" : "3px solid var(--border)" }}
    >
      <div>
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className="text-[10px]" style={{ color: "var(--text-faint)" }}>{sub}</p>
      </div>
      <p className="text-base font-semibold tabular-nums" style={{ color: accent ? "#10b981" : "var(--text)" }}>
        {value}
      </p>
    </div>
  );
}
