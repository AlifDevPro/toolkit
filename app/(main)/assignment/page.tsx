import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import AssignmentPageLayout from "@/components/coverpage/AssignmentPageLayout";

export const metadata: Metadata = {
  title: "Assignment Cover Page | CoverPage",
  description: "Generate professional assignment cover pages",
};

export default function AssignmentPage() {
  return (
    <CoverPageLayout>
      <div className="mx-auto max-w-7xl">
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900">Assignment Cover Page</h1>
        <AssignmentPageLayout />
      </div>
    </CoverPageLayout>
  );
}
