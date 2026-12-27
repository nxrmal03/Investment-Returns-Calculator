import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

// Clearer edges than Clerk's own, without hiding its focus and error styles.
const outlined = {
  minHeight: "48px",
  "&:not(:focus):not([aria-invalid=true])": { border: "1px solid var(--line-strong) !important", boxShadow: "none !important" },
};

type ClerkProps = ComponentProps<typeof ClerkProvider>;

/** Clerk's wording, with the site's name written out so it doesn't depend on the name set in Clerk. */
const toContinue = { subtitle: "to continue to Arise" };
export const clerkWording: ClerkProps["localization"] = {
  signIn: {
    start: { title: "Rise and shine", subtitle: "Sign in to continue to Arise" },
    emailCode: toContinue,
    emailLink: toContinue,
    phoneCode: toContinue,
  },
  signUp: {
    start: { title: "A new day for your money", subtitle: "Create your Arise account" },
  },
};

/**
 * Clerk's sign-in box, account menu and pop-ups in the site's colours.
 * These are the palette variables from globals.css, so both themes follow along.
 */
export const clerkAppearance: ClerkProps["appearance"] = {
  // The "Development mode" strip is a note for the developer, not for visitors.
  options: { unsafe_disableDevelopmentModeWarnings: true, socialButtonsVariant: "blockButton" },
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
    // One flat panel: Clerk draws the form as a second card on top of its footer.
    cardBox: {
      borderRadius: "28px",
      border: "1px solid var(--glass-edge)",
      boxShadow: "var(--glass-shadow)",
      background: "var(--glass-solid)",
    },
    card: { background: "none", border: "none", borderRadius: 0, boxShadow: "none", gap: "1.5rem", paddingBlock: "2rem 1.5rem" },
    footer: { background: "none", "& > *": { border: "none" } },
    headerTitle: { fontStretch: "125%", fontWeight: 600, letterSpacing: "-0.02em", fontSize: "1.625rem", lineHeight: 1.2, textWrap: "balance" },
    formFieldInput: outlined,
    socialButtonsBlockButton: { ...outlined, color: "var(--ink)" },
    formButtonPrimary: {
      minHeight: "48px",
      borderRadius: "9999px",
      border: "none",
      boxShadow: "none",
      fontWeight: 600,
      backgroundImage: "linear-gradient(100deg, var(--c1), var(--b2))",
      // Clerk's own sheen, which greys the colours.
      "&::after": { display: "none" },
      "&:hover": { filter: "brightness(1.12)" },
    },
    footerAction: { flexWrap: "wrap", justifyContent: "center" },
    footerActionText: { whiteSpace: "nowrap" },
    footerActionLink: { whiteSpace: "nowrap", color: "var(--growth)", fontWeight: 600 },
  },
};
