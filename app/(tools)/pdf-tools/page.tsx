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
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-16">
      <JsonLd data={[mergerSchema, editorSchema, breadcrumbSchema]} />
      <PdfToolsClient />
      <p className="mt-10 text-center text-[14px] text-[#6e6e73]">
        Need a cover page?{" "}
        <Link href="/assignment" className="apple-link">
          Generate one &gt;
        </Link>
      </p>
    </div>
  );
}
