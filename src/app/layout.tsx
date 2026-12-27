import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Anek_Latin } from "next/font/google";
import "./globals.css";
import { Stars } from "@/components/Fun";
import { ThemeProvider } from "@/components/ThemeProvider";

// latin-ext carries the ₹ sign.
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Arise: Investment Returns Calculator",
  description:
    "See what a lump sum or monthly SIP could grow to, and plan your capital across trades.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={anek.variable} suppressHydrationWarning>
      <body>
        <ClerkProvider appearance={{ variables: { colorPrimary: "#0f766e" } }}>
          <ThemeProvider>
            <Stars />
            {children}
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
