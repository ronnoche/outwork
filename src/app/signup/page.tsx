import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-surface-0 px-6 py-12">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="text-center">
          <Link href="/" className="text-xs text-primary uppercase tracking-widest font-medium">
            Outwork
          </Link>
          <h1 className="text-2xl font-semibold text-on-surface-strong mt-2">Create account</h1>
          <p className="text-sm text-on-surface-muted mt-1">Your data syncs to your account.</p>
        </div>
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
