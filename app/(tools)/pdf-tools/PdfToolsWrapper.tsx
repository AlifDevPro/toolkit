"use client";

import dynamic from "next/dynamic";

const PdfToolsEditor = dynamic(
  () => import("./PdfToolsEditor"),
  { ssr: false, loading: () => <div className="flex min-h-[400px] items-center justify-center"><div className="h-32 w-64 animate-pulse rounded-lg bg-muted" /></div> }
);

export default function PdfToolsWrapper() {
  return <PdfToolsEditor />;
}
