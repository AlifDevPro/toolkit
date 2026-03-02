import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import ProjectReportPageLayout from "@/components/coverpage/ProjectReportPageLayout";

export const metadata: Metadata = {
  title: "Final Lab Report Cover Page | CoverPage",
  description: "Generate professional final lab report cover pages",
};

export default function FinalLabReportPage() {
  return (
    <CoverPageLayout>
      <div className="mx-auto max-w-7xl">
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900">Final Lab Report Cover Page</h1>
        <ProjectReportPageLayout />
      </div>
    </CoverPageLayout>
  );
}
