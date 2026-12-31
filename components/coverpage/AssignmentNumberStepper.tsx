"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AssignmentNumberStepperProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

function parseAssignmentNumber(value: string): number {
  const parsed = Number.parseInt(value.replace(/\D/g, ""), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, 99);
}

function formatAssignmentNumber(value: number): string {
  return String(value).padStart(2, "0");
}

export default function AssignmentNumberStepper({
  value,
  onChange,
  label = "Assignment number",
}: AssignmentNumberStepperProps) {
  const current = parseAssignmentNumber(value);
  const [draft, setDraft] = useState<string | null>(null);
  const display = draft ?? formatAssignmentNumber(current);

  const commit = (next: number) => {
    const formatted = formatAssignmentNumber(Math.min(99, Math.max(1, next)));
    setDraft(null);
    onChange(formatted);
  };

  return (
    <div
      className="mt-1.5 flex h-12 items-stretch overflow-hidden rounded-xl bg-[#f5f5f7] focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/20"
      role="group"
      aria-label={label}
    >
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={display}
        onFocus={() => setDraft(formatAssignmentNumber(current))}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 2);
          setDraft(digits);
          if (digits) onChange(digits);
        }}
        onBlur={() => commit(parseAssignmentNumber(draft ?? value))}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") {
            event.preventDefault();
            commit(current + 1);
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            commit(current - 1);
          }
        }}
        className="min-w-0 flex-1 bg-transparent px-4 font-mono text-base tracking-[-0.01em] text-[#1d1d1f] outline-none"
        aria-label={label}
      />
      <div className="flex w-11 flex-col border-l border-black/5">
        <button
          type="button"
          onClick={() => commit(current + 1)}
          disabled={current >= 99}
          className="flex flex-1 items-center justify-center text-[#1d1d1f] transition-colors hover:bg-[#ececf0] disabled:opacity-30"
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => commit(current - 1)}
          disabled={current <= 1}
          className="flex flex-1 items-center justify-center border-t border-black/5 text-[#1d1d1f] transition-colors hover:bg-[#ececf0] disabled:opacity-30"
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <ChevronDown className="size-4" />
        </button>
      </div>
    </div>
  );
}
