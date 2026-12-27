import { Face, Rocket } from "@/components/Fun";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { ReactNode } from "react";

/** A page that has only something to say, such as "not found": a rocket circles a worried planet. */
export function MessagePage({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-6xl flex-col items-center overflow-x-clip px-5 pt-14 text-center sm:px-6">
        <div className="relative grid size-64 place-items-center rounded-full border-2 border-dashed border-line-strong" aria-hidden="true">
          <div className="float grid size-36 place-items-center rounded-full bg-linear-135 from-[#7de3f4] to-[#60a5fa] text-(--on-glow)">
            <div className="w-14">
              <Face happy={false} />
            </div>
          </div>
          <div className="orbit absolute inset-0">
            <div className="absolute -top-[22px] left-1/2 -translate-x-1/2">
              <Rocket flying />
            </div>
          </div>
        </div>
        <h1 className="font-wide mt-10 text-4xl leading-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl text-lg text-balance text-soft">{text}</p>
        <div className="mt-7">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
