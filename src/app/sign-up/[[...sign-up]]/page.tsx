import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <p className="font-wide text-3xl">InvestIQ</p>
      <Suspense>
        <SignUp />
      </Suspense>
    </main>
  );
}
