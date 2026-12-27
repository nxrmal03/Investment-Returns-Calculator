import { AuthShell } from "@/components/AuthShell";
import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthShell title="Rise and shine">
      <SignIn />
    </AuthShell>
  );
}
