import * as Sentry from "@sentry/nextjs";
import { errorAlertSettings } from "@/lib/errorAlerts";

export function register() {
  Sentry.init(errorAlertSettings);
}

export const onRequestError = Sentry.captureRequestError;
