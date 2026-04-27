"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { signInWithPassword, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" size="lg" className="mt-6 w-full" disabled={pending}>
      {pending ? "Signing in…" : "Sign in"}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState<AuthActionState, FormData>(
    signInWithPassword,
    {},
  );
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="w-full max-w-sm space-y-6">
      <Link
        href="/"
        className="inline-flex text-sm text-text-sec transition-colors hover:text-text-pri"
      >
        ← Back home
      </Link>
      <div>
        <h1 className="font-display text-3xl font-light text-text-pri">Welcome back</h1>
        <p className="mt-2 text-sm text-text-sec">Sign in to continue</p>
      </div>
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-medium text-text-pri"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            className="w-full rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 pr-12 text-sm text-text-pri placeholder:text-text-ter transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
            placeholder="••••••••"
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-ter hover:text-text-pri"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((s) => !s)}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-2 text-right">
          <a
            href="#"
            className="text-xs text-accent hover:text-accent-hover"
            onClick={(e) => e.preventDefault()}
          >
            Forgot password?
          </a>
        </div>
      </div>
      {state.error ? (
        <div
          className="rounded-xl border border-danger-border bg-danger-light p-4 text-sm text-danger"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}
      <Submit />
      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-default" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-bg-base px-3 text-xs text-text-ter">or</span>
        </div>
      </div>
      <p className="text-center text-sm text-text-sec">
        New to Ambient Life?{" "}
        <Link href="/register" className="font-medium text-accent hover:text-accent-hover">
          Create an account
        </Link>
      </p>
    </form>
  );
}
