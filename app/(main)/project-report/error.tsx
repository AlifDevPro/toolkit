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
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#f5f5f7] p-8 text-center">
      <h2 className="apple-headline text-[32px]">Something went wrong.</h2>
      <p className="apple-subhead">Please try again.</p>
      <button
        onClick={reset}
        className="mt-2 inline-flex h-11 items-center rounded-full bg-[#0071e3] px-6 text-[17px] text-white hover:bg-[#0077ed]"
      >
        Try again
      </button>
    </div>
  );
}
