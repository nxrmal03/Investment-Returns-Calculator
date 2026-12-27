"use client";

import { GrowthCurve } from "@/components/GrowthCurve";
import { Logo } from "@/components/Logo";
import { calculateReturns } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { Suspense, type ReactNode } from "react";

const EXAMPLE = { principal: 100000, annualRatePct: 12, years: 10 };

const project = (years: number) => calculateReturns({ ...EXAMPLE, years, mode: "lumpsum" });

/** The sign-in and sign-up pages: Clerk's form on the left, an example of the calculator behind it. */
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="pointer-events-none relative z-10 mx-auto grid w-full max-w-6xl flex-1 content-start gap-8 px-5 pt-8 pb-10 sm:px-6 lg:grid-cols-[400px_1fr] lg:content-center lg:gap-16 lg:py-14">
        <div className="text-center lg:order-2 lg:pb-56 lg:text-left">
          <Logo className="text-3xl lg:text-4xl" />
          <p className="font-wide mt-5 text-3xl leading-tight text-balance sm:text-4xl lg:mt-10 lg:text-6xl">{title}</p>
          <p className="mx-auto mt-3 max-w-md text-lg text-soft lg:mx-0 lg:text-xl">
            {formatINR(EXAMPLE.principal)} growing at {EXAMPLE.annualRatePct}% a year becomes{" "}
            <strong className="font-semibold text-growth">{formatINR(project(EXAMPLE.years).totalValue)}</strong> in{" "}
            {EXAMPLE.years} years.
          </p>
        </div>
        <div className="pointer-events-auto flex min-h-96 items-center justify-center lg:order-1">
          <Suspense>{children}</Suspense>
        </div>
      </div>
      <div className="mt-14 h-60 lg:absolute lg:mt-0 lg:inset-x-0 lg:bottom-0 lg:h-[23rem]">
        <GrowthCurve years={EXAMPLE.years} project={project} replay={false} />
      </div>
    </main>
  );
}
