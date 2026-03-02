import { Metadata } from "next";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import AssignmentPageLayout from "@/components/coverpage/AssignmentPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "DIU Cover Page Generator – Daffodil International University",
  description:
    "Create a professional Daffodil International University cover page in seconds. Free DIU cover page generator with correct formatting for all DIU departments.",
  openGraph: {
    url: `${siteUrl}/assignment`,
    title: "DIU Cover Page Generator – Daffodil International University",
    description:
      "Create a professional Daffodil International University cover page in seconds. Free DIU cover page generator with correct formatting for all DIU departments.",
  },
  alternates: { canonical: `${siteUrl}/assignment` },
};

const coverPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DIU Cover Page Generator",
  alternateName: "Daffodil International University Cover Page Generator",
  url: `${siteUrl}/assignment`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Generate a correctly formatted cover page for Daffodil International University (DIU) assignments. Free, fast, and no signup required.",
  audience: {
    "@type": "Audience",
    audienceType: "DIU Students, Daffodil International University Students",
  },
  keywords:
    "DIU cover page, Daffodil International University cover page generator, DIU assignment cover page",
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
    {
      "@type": "ListItem",
      position: 2,
      name: "DIU Cover Page Generator",
      item: `${siteUrl}/assignment`,
    },
  ],
};

export default function AssignmentPage() {
  return (
    <CoverPageLayout>
      <div className="mx-auto max-w-7xl">
        <JsonLd data={[coverPageSchema, breadcrumbSchema]} />
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900 sm:text-3xl">
          DIU Cover Page Generator – Daffodil International University
        </h1>
        <AssignmentPageLayout />
      </div>
    </CoverPageLayout>
  );
}
