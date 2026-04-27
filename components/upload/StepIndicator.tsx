import { Check } from "lucide-react";

const steps = ["Upload", "Details", "Review"] as const;

export interface StepIndicatorProps {
  current: 0 | 1 | 2;
}

export function StepIndicator({ current }: StepIndicatorProps) {
  return (
    <ol className="mb-12 flex flex-wrap items-center justify-center gap-3 md:gap-6">
      {steps.map((label, index) => {
        const state =
          index < current ? "done" : index === current ? "current" : "upcoming";
        const isLast = index === steps.length - 1;
        return (
          <li key={label} className="flex items-center gap-3 md:gap-6">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                  state === "done"
                    ? "bg-accent text-white"
                    : state === "current"
                      ? "border-2 border-accent bg-bg-surface text-accent"
                      : "border border-border-default bg-bg-subtle text-text-ter"
                }`}
              >
                {state === "done" ? <Check className="h-4 w-4" strokeWidth={2.5} /> : index + 1}
              </span>
              <span
                className={`text-sm font-medium ${
                  state === "upcoming" ? "text-text-ter" : "text-text-pri"
                }`}
              >
                {label}
              </span>
            </div>
            {!isLast ? (
              <span
                className={`hidden h-0.5 w-8 sm:block md:w-16 ${
                  index < current ? "bg-accent" : "bg-border-default"
                }`}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
