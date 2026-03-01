"use client";

import dynamic from "next/dynamic";

const AssignmentClient = dynamic(
  () => import("./AssignmentClient"),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-lg bg-muted" /> }
);

export default function AssignmentContent() {
  return <AssignmentClient />;
}
