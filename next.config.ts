import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Clerk sends signed-out visitors to these pages. Without them it uses its own hosted ones.
  env: {
    NEXT_PUBLIC_CLERK_SIGN_IN_URL: "/sign-in",
    NEXT_PUBLIC_CLERK_SIGN_UP_URL: "/sign-up",
  },
};

// With SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT set, builds upload source maps so alerts name the real file and line.
export default withSentryConfig(nextConfig, { silent: true, telemetry: false });
