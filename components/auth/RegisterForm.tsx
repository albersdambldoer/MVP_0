"use client";

import { useMemo, useState } from "react";
import { CirclePlay, Eye, EyeOff, Upload } from "lucide-react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { signUpWithPassword, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function strengthScore(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" size="lg" className="mt-8 w-full" disabled={pending}>
      {pending ? "Creating…" : "Create account"}
    </Button>
  );
}

export function RegisterForm() {
  const [state, formAction] = useFormState<AuthActionState, FormData>(
    signUpWithPassword,
    {},
  );
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<"viewer" | "creator">("viewer");
  const score = useMemo(() => strengthScore(pw), [pw]);

  return (
    <form action={formAction} className="w-full max-w-sm space-y-8">
      <div>
        <h1 className="font-display text-3xl font-light text-text-pri">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-text-sec">
          Join a community of slow content creators
        </p>
      </div>
      <input type="hidden" name="role" value={role} />
      <Input label="Display name" name="display_name" required placeholder="River" />
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <div>
        <label
          htmlFor="reg-password"
          className="mb-1.5 block text-sm font-medium text-text-pri"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="reg-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="w-full rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 pr-12 text-sm text-text-pri transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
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
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < score ? "bg-accent" : "bg-bg-overlay"
              }`}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setRole("viewer")}
          className={`cursor-pointer rounded-2xl border-2 p-5 text-left transition-colors ${
            role === "viewer"
              ? "border-accent bg-accent-light"
              : "border-border-default bg-bg-surface"
          }`}
        >
          <CirclePlay className="h-6 w-6 text-text-sec" />
          <p className="mt-3 font-medium text-text-pri">I want to watch</p>
          <p className="mt-1 text-xs text-text-sec">Browse ambient videos</p>
        </button>
        <button
          type="button"
          onClick={() => setRole("creator")}
          className={`cursor-pointer rounded-2xl border-2 p-5 text-left transition-colors ${
            role === "creator"
              ? "border-accent bg-accent-light"
              : "border-border-default bg-bg-surface"
          }`}
        >
          <Upload className="h-6 w-6 text-text-sec" />
          <p className="mt-3 font-medium text-text-pri">I want to create</p>
          <p className="mt-1 text-xs text-text-sec">Share your world</p>
        </button>
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-1 h-4 w-4 shrink-0 rounded border-border-default text-accent focus:ring-2 focus:ring-accent-ring"
        />
        <span className="text-sm text-text-sec">
          I agree to the{" "}
          <Link href="/pricing" className="text-accent hover:text-accent-hover">
            terms
          </Link>
          .
        </span>
      </label>
      {state.error ? (
        <div
          className="rounded-xl border border-danger-border bg-danger-light p-4 text-sm text-danger"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}
      <Submit />
      <p className="text-center text-sm text-text-sec">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent hover:text-accent-hover">
          Sign in
        </Link>
      </p>
    </form>
  );
}
