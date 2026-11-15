"use client";

import { CapitalSlotPlanner } from "@/components/CapitalSlotPlanner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";

export default function CapitalPlannerPage() {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>

      {/* Nav */}
      <nav className="border-b sticky top-0 z-50 backdrop-blur-md" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-7">
            <Link href="/" className="text-sm font-semibold transition hover:opacity-70" style={{ color: "var(--text)" }}>
              InvestIQ
            </Link>
            <div className="hidden items-center gap-5 text-sm md:flex" style={{ color: "var(--text-muted)" }}>
              <Link href="/#calculator" className="transition hover:text-[var(--text)]">Calculator</Link>
              <span style={{ color: "var(--text)" }}>Capital Planner</span>
              <Link href="/news" className="transition hover:text-[var(--text)]">Daily Read</Link>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-lg px-3 py-1.5 text-sm transition" style={{ color: "var(--text-muted)" }}>
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg px-4 py-1.5 text-sm font-medium transition" style={{ background: "var(--accent)", color: "var(--accent-fg)" }}>
                    Sign up
                  </button>
                </SignUpButton>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Page header */}
      <div className="border-b px-5 py-8" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent)" }}>Risk Management</p>
          <h1 className="mt-1 text-2xl font-bold" style={{ color: "var(--text)" }}>Capital Slot Planner</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            10-slot equal allocation · plan risk, target, and profit scenarios.
          </p>
        </div>
      </div>

      <main>
        <CapitalSlotPlanner />
      </main>

      {/* Footer */}
      <footer className="border-t px-5 py-8" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-sm font-semibold" style={{ color: "var(--text)" }}>InvestIQ</Link>
          <span className="text-xs" style={{ color: "var(--text-faint)" }}>For educational and planning purposes only.</span>
        </div>
      </footer>
    </div>
  );
}
