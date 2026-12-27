import { MessagePage } from "@/components/MessagePage";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage title="Lost in space" text="This page doesn't exist. Check the address, or head back to the calculator.">
      <Link href="/" className="btn-primary flex h-12 items-center rounded-full px-6 text-lg font-semibold">
        Back to the calculator
      </Link>
    </MessagePage>
  );
}
