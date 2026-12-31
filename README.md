# Arise: Investment Returns Calculator

A modern, responsive investment returns calculator built with **Next.js App Router** and **Tailwind CSS**. It supports **lump sum** and **SIP (monthly contribution)** modes, real-time calculation, validation, INR formatting, and dark mode.

## Features

- **Inputs**:
  - Investment amount (₹) / Initial investment (₹)
  - Expected annual return rate (%)
  - Time period (years) with **slider**
  - **SIP mode** with monthly investment (₹)
- **Outputs**:
  - Total invested amount
  - Estimated returns (profit)
  - Total value (invested + returns)
- **Visualization**:
  - Animated growth curve: hover or drag to read any year
- **Capital Planner** (`/capital-planner`): splits capital into 10 slots and shows every mix of wins and losses
- **UX**:
  - Responsive, fintech-style UI
  - Real-time updates
  - Input validation + friendly error messages
  - Dark mode (system/light/dark)

## Formulas

### Lump sum (compound interest)
\[
A = P(1 + r/100)^t
\]

### SIP (monthly contribution)
Uses monthly compounding:
- Monthly rate: \(i = r/100/12\)
- Months: \(n = 12t\)
- Future value of monthly contributions (end of month):
  - \(FV = PMT \cdot \frac{(1+i)^n - 1}{i}\) (or \(PMT \cdot n\) when \(i = 0\))

## Tech stack / dependencies

- **Next.js** (App Router)
- **React** (function components + hooks)
- **TypeScript**
- **Tailwind CSS**
- **next-themes** (dark mode)
- **Clerk** (sign-in)
- **Vercel Web Analytics** (visitor statistics)
- **Sentry** (error alerts)

## Getting started (local)

From the project folder:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Sign-in keys

Sign-in needs two keys from the [Clerk dashboard](https://dashboard.clerk.com/~/api-keys):

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`

For local work, put them in `.env.local` and never commit that file. On Vercel, add them under Settings, Environment Variables, for both **Production** (the live site) and **Preview** (test copies of pull requests), then redeploy. Without the secret key, every page answers "Internal Server Error".

## Visitor statistics

[Vercel Web Analytics](https://vercel.com/docs/analytics) counts visitors and page views without cookies. Turn it on once: open the project in Vercel, choose **Analytics**, click **Enable**, then redeploy. Only the page address is sent, without anything after `?` or `#`.

## Error alerts

[Sentry](https://sentry.io) emails you when a page breaks, in the browser or on the server. It stays off until `NEXT_PUBLIC_SENTRY_DSN` is set. Adding Sentry to the project from the [Vercel marketplace](https://vercel.com/marketplace/sentry/sentry) sets that and the `SENTRY_*` variables used for readable error locations; redeploy afterwards. Reports leave out who the visitor is, cookies, headers and query strings (`src/lib/errorAlerts.ts`).

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Project structure

- `src/app/`: Next.js routes + global styles
- `src/components/`: UI components (`InvestmentForm`, `ResultsDisplay`, `GrowthCurve`, `CapitalSlotPlanner`, theme components)
- `src/lib/`: calculation + formatting helpers
