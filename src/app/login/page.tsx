import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; message?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-surface-0 px-6 py-12">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="text-center">
          <Link href="/" className="text-xs text-primary uppercase tracking-widest font-medium">
            Outwork
          </Link>
          <h1 className="text-2xl font-semibold text-on-surface-strong mt-2">Sign in</h1>
          <p className="text-sm text-on-surface-muted mt-1">Track your body. Train with intent.</p>
        </div>

        {params.message && (
          <p className="text-sm text-primary text-center w-full rounded-xl bg-primary/10 px-3 py-2">
            {params.message}
          </p>
        )}
        {params.error && (
          <p className="text-sm text-error text-center w-full rounded-xl bg-error/10 px-3 py-2">
            {params.error}
          </p>
        )}

        <AuthForm mode="login" next={params.next} />
      </div>
    </div>
  );
}
