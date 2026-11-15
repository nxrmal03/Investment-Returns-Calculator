"use client";

import type { Mode } from "@/lib/finance";
import type { HTMLAttributes } from "react";

export type InvestmentFormValues = {
  principal: string;
  annualRatePct: string;
  years: number;
  mode: Mode;
  monthlyInvestment: string;
};

export type InvestmentFormErrors = Partial<
  Record<keyof InvestmentFormValues, string>
>;

export function InvestmentForm({
  values,
  errors,
  onChange,
}: {
  values: InvestmentFormValues;
  errors: InvestmentFormErrors;
  onChange: (next: InvestmentFormValues) => void;
}) {
  return (
    <div>

      {/* Header + mode toggle */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>
          Calculator inputs
        </h2>
        <div
          className="flex items-center gap-1 rounded-lg border p-1 text-xs"
          style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}
        >
          {(["lumpsum", "sip"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ ...values, mode: m })}
              className="rounded-md px-3 py-1.5 font-medium transition"
              style={
                values.mode === m
                  ? { background: "var(--surface)", color: "var(--text)", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }
                  : { color: "var(--text-muted)" }
              }
            >
              {m === "lumpsum" ? "Lump sum" : "SIP"}
            </button>
          ))}
        </div>
      </div>

      {/* Fields */}
      <div className="mt-5 flex flex-col gap-3">
        <Field
          label={values.mode === "sip" ? "Initial investment" : "Investment amount"}
          prefix="₹"
          value={values.principal}
          inputMode="decimal"
          placeholder="1,00,000"
          error={errors.principal}
          onChange={(v) => onChange({ ...values, principal: v })}
        />

        <Field
          label="Expected annual return"
          suffix="%"
          value={values.annualRatePct}
          inputMode="decimal"
          placeholder="12"
          error={errors.annualRatePct}
          onChange={(v) => onChange({ ...values, annualRatePct: v })}
        />

        {values.mode === "sip" && (
          <Field
            label="Monthly investment"
            prefix="₹"
            value={values.monthlyInvestment}
            inputMode="decimal"
            placeholder="5,000"
            error={errors.monthlyInvestment}
            onChange={(v) => onChange({ ...values, monthlyInvestment: v })}
          />
        )}

        {/* Years slider */}
        <div
          className="rounded-xl border p-4"
          style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Time period
            </span>
            <div className="flex items-center gap-1.5">
              <input
                className="w-14 rounded-lg border bg-transparent px-2 py-1 text-right text-sm font-semibold outline-none transition"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
                type="number"
                min={0}
                step={0.5}
                value={values.years}
                onChange={(e) =>
                  onChange({
                    ...values,
                    years: Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0,
                  })
                }
              />
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>yrs</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            step={0.5}
            value={values.years}
            onChange={(e) => onChange({ ...values, years: Number(e.target.value) })}
            className="mt-3 w-full"
            style={{ accentColor: "var(--accent)" }}
          />
          <div className="mt-1 flex justify-between text-[10px]" style={{ color: "var(--text-faint)" }}>
            <span>0</span>
            <span>20</span>
            <span>40 yrs</span>
          </div>
          {errors.years && (
            <p className="mt-2 text-xs font-medium" style={{ color: "#ef4444" }}>{errors.years}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  prefix,
  suffix,
  value,
  placeholder,
  inputMode,
  error,
  onChange,
}: {
  label: string;
  prefix?: string;
  suffix?: string;
  value: string;
  placeholder?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  error?: string;
  onChange: (next: string) => void;
}) {
  return (
    <label
      className="block rounded-xl border p-4 cursor-text"
      style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}
    >
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      <div
        className="mt-2 flex items-center gap-1.5 rounded-lg border px-3 py-2"
        style={{ background: "var(--surface)", borderColor: error ? "#fca5a5" : "var(--border)" }}
      >
        {prefix && (
          <span className="text-sm font-semibold select-none" style={{ color: "var(--text-faint)" }}>
            {prefix}
          </span>
        )}
        <input
          className="flex-1 bg-transparent text-sm font-semibold outline-none placeholder:font-normal"
          style={{ color: "var(--text)" }}
          value={value}
          inputMode={inputMode}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
        {suffix && (
          <span className="text-sm font-semibold select-none" style={{ color: "var(--text-faint)" }}>
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium" style={{ color: "#ef4444" }}>{error}</p>
      )}
    </label>
  );
}
