"use client";

import { DockIcon } from "@/components/DockIcon";
import { useTheme } from "next-themes";

/** A dock button. Both labels are rendered and CSS shows one, so the server and the browser agree. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="dock-item">
      <DockIcon>
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
        </g>
        <path className="dark:hidden" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </DockIcon>
      <span className="hidden dark:inline">Light</span>
      <span className="dark:hidden">Dark</span>
      <span className="sr-only"> mode</span>
    </button>
  );
}
