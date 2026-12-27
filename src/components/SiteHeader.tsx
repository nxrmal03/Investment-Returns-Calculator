"use client";

import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "Calculator" },
  { href: "/capital-planner", label: "Capital Planner" },
];

export function SiteHeader() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = LINKS.map(({ href, label }) => {
    const current = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={current ? "page" : undefined}
        onClick={() => setOpen(false)}
        className={`flex h-11 items-center rounded-full px-4 transition-colors ${
          current ? "bg-highlight font-semibold text-ink" : "font-medium text-soft hover:text-ink"
        }`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="sticky top-3 z-50 px-3 sm:px-6">
      <div className="glass mx-auto max-w-6xl rounded-[28px] py-1.5 pl-5 pr-1.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="font-wide flex h-11 items-center text-lg">
              InvestIQ
            </Link>
            <nav aria-label="Main" className="hidden gap-1 md:flex">
              {links}
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            {isSignedIn ? (
              <span className="flex size-11 items-center justify-center">
                <UserButton />
              </span>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button type="button" className="hidden h-11 rounded-full px-4 font-medium text-soft transition-colors hover:text-ink md:block">
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button type="button" className="btn-primary h-11 rounded-full px-5 font-semibold">
                    Sign up
                  </button>
                </SignUpButton>
              </>
            )}
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
              </svg>
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-menu" aria-label="Main" className="flex flex-col gap-1 pb-3 pr-3.5 pt-2 md:hidden">
            {links}
            {!isSignedIn && (
              <SignInButton mode="modal">
                <button type="button" className="flex h-11 items-center rounded-full px-4 font-medium text-soft">
                  Sign in
                </button>
              </SignInButton>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="px-6 py-10 text-center text-soft">
      For educational and planning purposes only. Actual returns will vary.
    </footer>
  );
}
