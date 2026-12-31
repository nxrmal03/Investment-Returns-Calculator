import * as Sentry from "@sentry/nextjs";
import { errorAlertSettings } from "@/lib/errorAlerts";

Sentry.init(errorAlertSettings);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
