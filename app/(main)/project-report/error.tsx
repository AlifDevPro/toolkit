"use client";

import { useEffect } from "react";

export default function ProjectReportError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h2 className="text-lg font-semibold text-destructive">
        Something went wrong
      </h2>
      <button
        onClick={reset}
        className="rounded-lg border border-input bg-background px-4 py-2 hover:bg-accent"
      >
        Try again
      </button>
    </div>
  );
}
