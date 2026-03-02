import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import LabReportPageLayout from "@/components/coverpage/LabReportPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "DIU Lab Report Cover Page – Daffodil International University",
  description:
    "Create a professional DIU lab report cover page in seconds. Free Daffodil International University lab report cover generator for all departments.",
  openGraph: {
    url: `${siteUrl}/lab-report`,
    title: "DIU Lab Report Cover Page – Daffodil International University",
    description:
      "Create a professional DIU lab report cover page in seconds. Free Daffodil International University lab report cover generator for all departments.",
  },
  alternates: { canonical: `${siteUrl}/lab-report` },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DIU Lab Report Cover Page Generator",
  url: `${siteUrl}/lab-report`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Generate a correctly formatted lab report cover page for Daffodil International University (DIU). Free, fast, no signup required.",
  audience: { "@type": "Audience", audienceType: "DIU Students" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
    { "@type": "ListItem", position: 2, name: "DIU Lab Report Cover", item: `${siteUrl}/lab-report` },
  ],
};

export default function LabReportPage() {
  return (
    <CoverPageLayout>
      <div className="mx-auto max-w-7xl">
        <JsonLd data={[schema, breadcrumbSchema]} />
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900 sm:text-3xl">
          DIU Lab Report Cover Page – Daffodil International University
        </h1>
        <LabReportPageLayout />
      </div>
    </CoverPageLayout>
  );
}
