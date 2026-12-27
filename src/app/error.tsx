"use client";

import { MessagePage } from "@/components/MessagePage";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <MessagePage title="We hit some turbulence" text="Something went wrong while showing this page. Trying again usually fixes it.">
      <button type="button" onClick={reset} className="btn-primary h-12 rounded-full px-6 text-lg font-semibold">
        Try again
      </button>
    </MessagePage>
  );
}
