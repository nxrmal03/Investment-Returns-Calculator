import { Logo } from "@/components/Logo";
import { Suspense, type ReactNode } from "react";

/** The sign-in and sign-up pages: Clerk's form in front of a sun rising over the sea. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center gap-6 overflow-clip px-4 py-8 md:justify-center md:py-6">
      <div className="sun-glow" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="sun sun-wide" aria-hidden="true" />
      <div className="sea" aria-hidden="true" />
      <Logo className="relative text-4xl" />
      {/* On phones the form would cover the sun, so a smaller one rises from behind its top edge. */}
      <div className="relative flex min-h-96 w-full items-start justify-center max-md:mt-24">
        <div className="sun sun-phone" aria-hidden="true" />
        <div className="relative flex w-full justify-center">
          <Suspense>{children}</Suspense>
        </div>
      </div>
    </main>
  );
}
