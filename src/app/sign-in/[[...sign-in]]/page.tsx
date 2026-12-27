import { SignIn } from "@clerk/nextjs";
import { Logo } from "@/components/Logo";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <Logo className="text-4xl" />
      <Suspense>
        <SignIn />
      </Suspense>
    </main>
  );
}
