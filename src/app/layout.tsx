import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import "./globals.css";
import { Stars } from "@/components/Fun";
import { ThemeProvider } from "@/components/ThemeProvider";
import { VisitorStats } from "@/components/VisitorStats";
import { clerkAppearance, clerkWording } from "@/lib/clerkAppearance";

// latin-ext carries the ₹ sign.
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "Arise: Investment Returns Calculator", template: "%s | Arise" },
  description:
    "See what a lump sum or monthly SIP could grow to, and plan your capital across trades.",
  openGraph: { siteName: "Arise", type: "website" },
  twitter: { card: "summary_large_image" },
};

// The page colours, so a phone's browser bar matches.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e0f2ef" },
    { media: "(prefers-color-scheme: dark)", color: "#04111c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={anek.variable} suppressHydrationWarning>
      <body>
        <ClerkProvider appearance={clerkAppearance} localization={clerkWording}>
          <ThemeProvider>
            <Stars />
            {children}
          </ThemeProvider>
        </ClerkProvider>
        <VisitorStats />
      </body>
    </html>
  );
}
