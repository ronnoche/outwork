"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, signUp, type AuthActionState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type AuthMode = "login" | "signup";

export function AuthForm({ mode, next }: { mode: AuthMode; next?: string }) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    action,
    undefined
  );

  return (
    <form action={formAction} className="flex flex-col gap-4 w-full max-w-sm">
      {next && <input type="hidden" name="next" value={next} />}
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        required
        minLength={8}
        placeholder="••••••••"
      />
      {state?.error && (
        <p className="text-sm text-error rounded-xl bg-error/10 px-3 py-2">{state.error}</p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
      </Button>
      <p className="text-sm text-on-surface-muted text-center">
        {mode === "login" ? (
          <>
            No account?{" "}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
