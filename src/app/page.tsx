"use client";

import { GrowthCurve } from "@/components/GrowthCurve";
import { InvestmentForm, type InvestmentFormErrors, type InvestmentFormValues } from "@/components/InvestmentForm";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { calculateReturns } from "@/lib/finance";
import Link from "next/link";
import { useMemo, useState } from "react";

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

export default function Home() {
  const [values, setValues] = useState<InvestmentFormValues>(DEFAULTS);
  const errors = useMemo(() => validate(values), [values]);
  const hasErrors = Object.keys(errors).length > 0;

  function project(years: number) {
    if (hasErrors) return { totalInvested: 0, totalValue: 0, estimatedReturns: 0 };
    return calculateReturns({
      principal: parseNumber(values.principal),
      annualRatePct: parseNumber(values.annualRatePct),
      years,
      mode: values.mode,
      monthlyInvestment: values.mode === "sip" ? parseNumber(values.monthlyInvestment) : undefined,
    });
  }

  const result = project(values.years);

  return (
    <>
      <SiteHeader />
      <main>
        {/* The curve runs edge to edge. On large screens the controls float over it. */}
        <section id="calculator" className="relative scroll-mt-24 overflow-x-clip pt-10 lg:pt-14">
          <div className="pointer-events-none relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:px-6 lg:grid lg:grid-cols-[380px_1fr] lg:gap-14 lg:pb-44">
            <div className="glass pointer-events-auto order-3 rounded-[28px] p-5 sm:p-7 lg:order-none">
              <InvestmentForm values={values} errors={errors} onChange={setValues} />
            </div>
            <div className="lg:pt-4">
              <ResultsDisplay
                years={values.years}
                totalInvested={result.totalInvested}
                estimatedReturns={result.estimatedReturns}
                totalValue={result.totalValue}
              />
            </div>
            <div className="pointer-events-auto -mx-5 h-72 sm:-mx-6 lg:hidden">
              <GrowthCurve years={values.years} project={project} />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 hidden h-[23rem] lg:block">
            <GrowthCurve years={values.years} project={project} />
          </div>
        </section>

        <section className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 pt-20 sm:px-6">
          <div className="max-w-xl">
            <h2 className="font-wide text-2xl leading-tight sm:text-3xl">Trading with that capital?</h2>
            <p className="mt-2 text-lg text-soft">
              Split it into 10 equal slots, set your risk and target, and see every way the trades could go.
            </p>
          </div>
          <Link href="/capital-planner" className="btn-primary flex h-12 items-center rounded-full px-6 text-lg font-semibold">
            Open Capital Planner
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
