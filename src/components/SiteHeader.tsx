"use client";

import { DockIcon } from "@/components/DockIcon";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Calculator", icon: "M3 19c8 0 13-4 17-13M15 5h5.5L21 11" },
  { href: "/capital-planner", label: "Planner", icon: "M5 20V10M10 20V4M15 20v-7M20 20V7" },
];

/** The site name at the top, and the dock that floats at the bottom of every page. */
export function SiteHeader() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();

  return (
    <>
      <header className="flex justify-center px-5 pt-4">
        <Link href="/" className="flex h-11 items-center">
          <Logo className="text-2xl" />
        </Link>
      </header>
      <div className="dock glass fixed left-1/2 z-50 flex -translate-x-1/2 rounded-[28px] p-1.5">
        <nav aria-label="Main" className="flex">
          {LINKS.map(({ href, label, icon }) => {
            const current = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`dock-item ${current ? "btn-primary font-semibold" : ""}`}
              >
                <DockIcon>
                  <path d={icon} />
                </DockIcon>
                {label}
              </Link>
            );
          })}
        </nav>
        <span className="mx-1 my-3 w-px bg-line-strong" aria-hidden="true" />
        <ThemeToggle />
        {isSignedIn ? (
          <span className="dock-item">
            <UserButton />
          </span>
        ) : (
          <SignInButton mode="modal">
            <button type="button" className="dock-item">
              <DockIcon>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5" />
              </DockIcon>
              Sign in
            </button>
          </SignInButton>
        )}
      </div>
    </>
  );
}

export function SiteFooter() {
  // The space below keeps the last line clear of the dock.
  return (
    <footer className="px-6 pt-10 pb-32 text-center text-soft">
      For educational and planning purposes only. Actual returns will vary.
    </footer>
  );
}
