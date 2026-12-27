import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

// Clearer edges than Clerk's own, without hiding its focus and error styles.
const outlined = {
  minHeight: "48px",
  "&:not(:focus):not([aria-invalid=true])": { border: "1px solid var(--line-strong) !important", boxShadow: "none !important" },
};

/**
 * Clerk's sign-in box, account menu and pop-ups in the site's colours.
 * These are the palette variables from globals.css, so both themes follow along.
 */
export const clerkAppearance: ComponentProps<typeof ClerkProvider>["appearance"] = {
  variables: {
    colorPrimary: "var(--b2)",
    colorPrimaryForeground: "#ffffff",
    colorBackground: "var(--glass-solid)",
    colorForeground: "var(--ink)",
    colorMutedForeground: "var(--ink-soft)",
    colorInput: "var(--field)",
    colorInputForeground: "var(--ink)",
    colorNeutral: "var(--ink)",
    colorBorder: "var(--ink)",
    colorRing: "var(--ring)",
    colorDanger: "var(--loss)",
    colorSuccess: "var(--gain)",
    fontFamily: "var(--font-anek), ui-sans-serif, system-ui, sans-serif",
    fontSize: "1rem",
    borderRadius: "14px",
  },
  elements: {
    cardBox: { borderRadius: "28px", border: "1px solid var(--glass-edge)", boxShadow: "var(--glass-shadow)" },
    headerTitle: { fontStretch: "125%", fontWeight: 600, letterSpacing: "-0.02em", fontSize: "1.5rem", lineHeight: 1.2 },
    formFieldInput: outlined,
    socialButtonsBlockButton: { ...outlined, color: "var(--ink)" },
    formButtonPrimary: {
      minHeight: "48px",
      borderRadius: "9999px",
      border: "none",
      boxShadow: "none",
      fontWeight: 600,
      backgroundImage: "linear-gradient(135deg, var(--b1), var(--b2) 50%, var(--b3))",
      "&:hover": { filter: "brightness(1.12)" },
    },
    footerActionLink: { color: "var(--growth)", fontWeight: 600 },
  },
};
