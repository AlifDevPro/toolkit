"use client";

import dynamic from "next/dynamic";

const ProjectReportClient = dynamic(
  () => import("./ProjectReportClient"),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" /> }
);

export default function ProjectReportContent() {
  return <ProjectReportClient />;
}
