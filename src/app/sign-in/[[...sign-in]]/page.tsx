import { AuthShell } from "@/components/AuthShell";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back, captain">
      <SignIn />
    </AuthShell>
  );
}
