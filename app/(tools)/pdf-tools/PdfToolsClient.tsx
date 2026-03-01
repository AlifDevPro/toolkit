"use client";

import dynamic from "next/dynamic";

const AdvancedPdfEditor = dynamic(() => import("@/components/pdf/AdvancedPdfEditor"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[400px] animate-pulse rounded-2xl border border-gray-200 bg-gray-50" />
  ),
});

export default function PdfToolsClient() {
  return <AdvancedPdfEditor />;
}
