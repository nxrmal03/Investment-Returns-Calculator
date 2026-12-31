"use client";

import "./globals.css";
import { useReportError } from "@/lib/useReportError";

/** Shown when the layout itself breaks, so it uses nothing from the layout. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useReportError(error);

  return (
    <html lang="en">
      <body>
        <title>Something went wrong | Arise</title>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 text-center">
          <h1 className="font-wide text-4xl leading-tight text-balance sm:text-5xl">We hit some turbulence</h1>
          <p className="mt-3 text-lg text-balance text-soft">
            Something went wrong while showing this page. Trying again usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-7 h-12 rounded-full px-6 text-lg font-semibold"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
