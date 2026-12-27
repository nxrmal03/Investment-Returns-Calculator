import { AuthShell } from "@/components/AuthShell";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <AuthShell title="A new day for your money">
      <SignUp />
    </AuthShell>
  );
}
