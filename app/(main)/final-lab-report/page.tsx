import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import ProjectReportPageLayout from "@/components/coverpage/ProjectReportPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "DIU Final Lab Report Cover Page – Daffodil International University",
  description:
    "Create a professional DIU final lab report cover page. Free Daffodil International University final project cover generator for all departments.",
  openGraph: {
    url: `${siteUrl}/final-lab-report`,
    title: "DIU Final Lab Report Cover Page – Daffodil International University",
    description:
      "Create a professional DIU final lab report cover page. Free Daffodil International University final project cover generator for all departments.",
  },
  alternates: { canonical: `${siteUrl}/final-lab-report` },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DIU Final Lab Report Cover Page Generator",
  url: `${siteUrl}/final-lab-report`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Generate a correctly formatted final lab report cover page for Daffodil International University (DIU). Free, fast, no signup required.",
  audience: { "@type": "Audience", audienceType: "DIU Students" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
    {
      "@type": "ListItem",
      position: 2,
      name: "DIU Final Lab Report Cover",
      item: `${siteUrl}/final-lab-report`,
    },
  ],
};

export default function FinalLabReportPage() {
  return (
    <CoverPageLayout>
      <JsonLd data={[schema, breadcrumbSchema]} />
      <ProjectReportPageLayout />
    </CoverPageLayout>
  );
}
