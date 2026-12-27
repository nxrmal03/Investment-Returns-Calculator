import { AuthShell } from "@/components/AuthShell";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <AuthShell title="Watch your money rise">
      <SignUp />
    </AuthShell>
  );
}
