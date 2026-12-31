"use client";

import { MessagePage } from "@/components/MessagePage";
import { useReportError } from "@/lib/useReportError";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);

  return (
    <MessagePage title="We hit some turbulence" text="Something went wrong while showing this page. Trying again usually fixes it.">
      <button type="button" onClick={reset} className="btn-primary h-12 rounded-full px-6 text-lg font-semibold">
        Try again
      </button>
    </MessagePage>
  );
}
