import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import LabReportPageLayout from "@/components/coverpage/LabReportPageLayout";

export const metadata: Metadata = {
  title: "Lab Report Cover Page | CoverPage",
  description: "Generate professional lab report cover pages",
};

export default function LabReportPage() {
  return (
    <CoverPageLayout>
      <div className="mx-auto max-w-7xl">
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900">Lab Report Cover Page</h1>
        <LabReportPageLayout />
      </div>
    </CoverPageLayout>
  );
}
