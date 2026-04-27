import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";

export const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-xl disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-white border-0 hover:bg-accent-hover hover:scale-[1.02] active:scale-[0.98]",
        secondary:
          "bg-bg-subtle border border-border-default text-text-pri hover:bg-bg-overlay",
        ghost:
          "text-text-sec hover:text-text-pri hover:bg-bg-subtle border border-transparent transition-colors duration-200",
        danger:
          "bg-danger-light border border-danger-border text-danger hover:bg-danger hover:text-white",
      },
      size: {
        sm: "px-4 py-2 text-xs",
        md: "px-6 py-3 text-sm",
        lg: "px-8 py-4 text-base",
      },
    },
    compoundVariants: [
      { variant: "ghost", size: "sm", class: "px-4 py-2 text-xs" },
      { variant: "ghost", size: "md", class: "px-4 py-2 text-sm" },
      { variant: "ghost", size: "lg", class: "px-8 py-4 text-base" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className = "", variant, size, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonVariants({ variant, size, class: className })}
      {...props}
    />
  );
});
