import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-base": "#FAFAF8",
        "bg-surface": "#FFFFFF",
        "bg-subtle": "#F4F4F1",
        "bg-overlay": "#EEECEA",
        "border-default": "#E8E8E4",
        "border-strong": "#D4D4CE",
        "text-pri": "#1A1A18",
        "text-sec": "#6B6B63",
        "text-ter": "#A8A89E",
        accent: "#2D6A4F",
        "accent-light": "#E8F4EE",
        "accent-hover": "#235C42",
        "accent-text": "#1A4D35",
        /** Focus / soft rings where opacity utilities on hex fail */
        "accent-ring": "rgba(45, 106, 79, 0.2)",
        danger: "#C0392B",
        "danger-light": "#FDECEA",
        "danger-ring": "rgba(192, 57, 43, 0.2)",
        "danger-border": "rgba(192, 57, 43, 0.2)",
        warning: "#B7791F",
        "warning-light": "#FEF3CD",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: [
          "var(--font-fraunces)",
          "Fraunces",
          "Georgia",
          "serif",
        ],
      },
      transitionTimingFunction: {
        "card-lift": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
