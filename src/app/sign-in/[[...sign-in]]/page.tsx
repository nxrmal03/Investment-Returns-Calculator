import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <p className="font-wide text-3xl">InvestIQ</p>
      <Suspense>
        <SignIn />
      </Suspense>
    </main>
  );
}
