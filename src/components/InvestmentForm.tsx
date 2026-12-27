"use client";

import { Field } from "@/components/Field";
import type { Mode } from "@/lib/finance";
import { useId, type CSSProperties } from "react";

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

const SLIDER_MAX = 40;

export function InvestmentForm({
  values,
  errors,
  onChange,
}: {
  values: InvestmentFormValues;
  errors: InvestmentFormErrors;
  onChange: (next: InvestmentFormValues) => void;
}) {
  const yearsId = useId();
  const fill = Math.min(100, Math.max(0, (values.years / SLIDER_MAX) * 100));

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Investment type" className="flex rounded-full bg-well p-1">
        {(["lumpsum", "sip"] as Mode[]).map((m) => {
          const active = values.mode === m;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...values, mode: m })}
              className={`h-11 flex-1 rounded-full transition-colors ${
                active ? "btn-primary font-semibold" : "font-medium text-soft hover:text-ink"
              }`}
            >
              {m === "lumpsum" ? "Lump sum" : "Monthly SIP"}
            </button>
          );
        })}
      </div>

      <Field
        label={values.mode === "sip" ? "Initial investment" : "Investment amount"}
        prefix="₹"
        value={values.principal}
        placeholder="1,00,000"
        error={errors.principal}
        onChange={(v) => onChange({ ...values, principal: v })}
      />

      {values.mode === "sip" && (
        <Field
          label="Monthly investment"
          prefix="₹"
          value={values.monthlyInvestment}
          placeholder="5,000"
          error={errors.monthlyInvestment}
          onChange={(v) => onChange({ ...values, monthlyInvestment: v })}
        />
      )}

      <Field
        label="Expected annual return"
        suffix="%"
        value={values.annualRatePct}
        placeholder="12"
        error={errors.annualRatePct}
        onChange={(v) => onChange({ ...values, annualRatePct: v })}
      />

      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={yearsId} className="font-medium text-soft">
            Time period
          </label>
          <span className="flex items-center gap-2 font-medium">
            <input
              id={yearsId}
              className="h-11 w-18 rounded-[14px] border border-line-strong bg-well px-2 text-center text-lg tabular-nums"
              type="number"
              min={0}
              max={60}
              step={0.5}
              value={values.years}
              onChange={(e) =>
                onChange({
                  ...values,
                  years: Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0,
                })
              }
            />
            years
          </span>
        </div>
        <input
          type="range"
          aria-label="Time period in years"
          min={0}
          max={SLIDER_MAX}
          step={0.5}
          value={values.years}
          onChange={(e) => onChange({ ...values, years: Number(e.target.value) })}
          className="range mt-1 w-full"
          style={{ "--fill": `${fill}%` } as CSSProperties}
        />
        {errors.years && <p className="font-medium text-loss">{errors.years}</p>}
      </div>
    </div>
  );
}
