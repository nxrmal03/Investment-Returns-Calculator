import { CapitalSlotPlanner } from "@/components/CapitalSlotPlanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Capital Planner" };

export default function CapitalPlannerPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-6 lg:pt-14">
        <h1 className="font-wide text-4xl leading-tight sm:text-5xl">Capital Planner</h1>
        <p className="mt-2 max-w-xl text-lg text-soft">
          Split your capital into 10 equal slots. Tap a slot to switch it between a win and a loss.
        </p>
        <CapitalSlotPlanner />
      </main>
      <SiteFooter />
    </>
  );
}
