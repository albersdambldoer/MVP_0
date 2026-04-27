"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { pushToast } from "@/lib/toast";

export function PricingToasts() {
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("success") === "1") {
      pushToast("success", "Welcome to Premium! 🎉");
    }
    if (searchParams.get("canceled") === "1") {
      pushToast("info", "No worries — you can upgrade anytime.");
    }
  }, [searchParams]);

  return null;
}
