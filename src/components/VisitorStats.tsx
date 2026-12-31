"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/** Sends the page only: sign-in links can carry private details after a ? or #. */
function pageOnly(event: BeforeSendEvent): BeforeSendEvent {
  return { ...event, url: event.url.split(/[?#]/)[0] };
}

/** Counts page views without cookies. The numbers are under Analytics in the Vercel dashboard. */
export function VisitorStats() {
  return <Analytics beforeSend={pageOnly} />;
}
