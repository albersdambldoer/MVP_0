"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="font-display text-3xl font-light text-text-pri">Something went wrong</h1>
      <p className="max-w-md text-sm text-text-sec">{error.message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="secondary" onClick={() => reset()}>
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "primary" })}>
          Back home
        </Link>
      </div>
    </div>
  );
}
