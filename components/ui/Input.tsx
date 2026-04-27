import { forwardRef, useId, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = "", label, hint, error, id, ...props },
  ref,
) {
  const uid = useId().replace(/:/g, "");
  const inputId =
    id ??
    props.name ??
    (label ? label.toLowerCase().replace(/\s+/g, "-") : `field-${uid}`);

  const describedBy = [
    hint ? `${inputId}-hint` : null,
    error ? `${inputId}-error` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-text-pri"
        >
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-xl border bg-bg-subtle px-4 py-3.5 text-sm text-text-pri placeholder:text-text-ter transition-all duration-200 focus:outline-none focus:ring-2 ${
          error
            ? "border-danger focus:border-danger focus:ring-danger-ring"
            : "border-border-default focus:border-accent focus:ring-accent-ring"
        } ${className}`.trim()}
        {...props}
      />
      {hint && !error ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-text-ter">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-sm text-danger"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
});
