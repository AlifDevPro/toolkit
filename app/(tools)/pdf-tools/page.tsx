import { Metadata } from "next";
import PdfToolsClient from "./PdfToolsClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = {
  title: "DIU PDF Merger & Editor – Free Online Tool for DIU Students",
  description:
    "Merge and edit your DIU assignment PDFs online for free. No signup required. Built specifically for Daffodil International University students.",
  openGraph: {
    url: `${siteUrl}/pdf-tools`,
    title: "DIU PDF Merger & Editor – Free Online Tool for DIU Students",
    description:
      "Merge and edit your DIU assignment PDFs online for free. No signup required. Built specifically for Daffodil International University students.",
  },
  alternates: { canonical: `${siteUrl}/pdf-tools` },
};

const mergerSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DIU PDF Merger",
  url: `${siteUrl}/pdf-tools`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Free PDF merger for DIU students. Combine multiple PDFs into one for Daffodil International University assignments.",
  audience: { "@type": "Audience", audienceType: "DIU Students" },
};

const editorSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DIU PDF Editor",
  url: `${siteUrl}/pdf-tools`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Free PDF editor for DIU students. Edit, annotate and manage your Daffodil International University documents online — no software needed.",
  audience: { "@type": "Audience", audienceType: "DIU Students" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
    { "@type": "ListItem", position: 2, name: "DIU PDF Tools", item: `${siteUrl}/pdf-tools` },
  ],
};

export default function PdfToolsPage() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 md:px-8">
      <JsonLd data={[mergerSchema, editorSchema, breadcrumbSchema]} />
      <h1 className="font-heading mb-4 text-3xl font-semibold text-gray-900">
        DIU PDF Merger & Editor – Free for Daffodil International University Students
      </h1>
      <p className="mb-8 max-w-2xl text-muted-foreground">
        Merge and edit your DIU assignment PDFs online for free. Upload multiple PDFs, reorder,
        delete, and merge — no signup or software needed. Built specifically for Daffodil
        International University students.
      </p>
      <PdfToolsClient />
      <p className="mt-8 text-sm text-muted-foreground">
        Need a cover page?{" "}
        <Link href="/assignment" className="font-medium text-[#4f39f6] hover:underline">
          DIU Cover Page Generator
        </Link>
      </p>
    </div>
  );
}
