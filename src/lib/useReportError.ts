import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** Reports an error that an error page caught. One with a digest came from the server, which has already reported it. */
export function useReportError(error: Error & { digest?: string }) {
  useEffect(() => {
    if (!error.digest) Sentry.captureException(error);
  }, [error]);
}
