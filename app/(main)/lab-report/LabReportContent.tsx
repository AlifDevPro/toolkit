"use client";

import dynamic from "next/dynamic";

const LabReportClient = dynamic(
  () => import("./LabReportClient"),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" /> }
);

export default function LabReportContent() {
  return <LabReportClient />;
}
