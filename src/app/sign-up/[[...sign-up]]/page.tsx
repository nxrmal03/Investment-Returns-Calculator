import { AuthShell } from "@/components/AuthShell";
import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <AuthShell title="A new day for your money">
      <SignUp />
    </AuthShell>
  );
}
