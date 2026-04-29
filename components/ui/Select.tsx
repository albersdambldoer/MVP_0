"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function Select({ options, value, onChange, className = "" }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex min-w-[140px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#E8E8E4] bg-white px-4 py-2.5 text-sm text-[#1A1A18] transition-colors duration-200 hover:border-[#D4D4CE]"
      >
        <span>{selected?.label ?? "Select"}</span>
        <ChevronDown
          size={14}
          className={`text-[#6B6B63] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-1.5 min-w-full overflow-hidden rounded-xl border border-[#E8E8E4] bg-white">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`w-full cursor-pointer px-4 py-2.5 text-left text-sm transition-colors duration-150 ${
                value === opt.value
                  ? "bg-[#E8F4EE] font-medium text-[#2D6A4F]"
                  : "text-[#6B6B63] hover:bg-[#F4F4F1] hover:text-[#1A1A18]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
