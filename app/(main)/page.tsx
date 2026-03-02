import { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import ServiceCards from "@/components/home/ServiceCards";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturesSection from "@/components/home/FeaturesSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "DIU Toolkit – Free Tools for Daffodil International University",
  description:
    "DIU Toolkit is a free online platform for Daffodil International University students. Generate cover pages, merge PDFs, edit assignments and more — all in one place.",
  openGraph: {
    url: siteUrl,
    title: "DIU Toolkit – Free Tools for Daffodil International University",
    description:
      "DIU Toolkit is a free online platform for Daffodil International University students. Generate cover pages, merge PDFs, edit assignments and more — all in one place.",
  },
  alternates: { canonical: siteUrl },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "DIU Toolkit",
      alternateName: "Daffodil International University Toolkit",
      url: siteUrl,
      description:
        "Free online toolkit for Daffodil International University (DIU) students. Generate cover pages, merge PDFs, edit assignments and more.",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "DIU Toolkit",
      url: siteUrl,
      logo: `${siteUrl}/diulogo.png`,
      description: "A free student productivity platform for Daffodil International University students.",
    },
    {
      "@type": "ItemList",
      "itemListElement": [
        { "@type": "ListItem", position: 1, name: "Assignment", item: `${siteUrl}/assignment` },
        { "@type": "ListItem", position: 2, name: "Lab Report", item: `${siteUrl}/lab-report` },
        { "@type": "ListItem", position: 3, name: "Final Lab Report", item: `${siteUrl}/final-lab-report` },
        { "@type": "ListItem", position: 4, name: "PDF Tools", item: `${siteUrl}/pdf-tools` },
        { "@type": "ListItem", position: 5, name: "About", item: `${siteUrl}/about` },
      ],
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is DIU Toolkit?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "DIU Toolkit is a free online platform for Daffodil International University (DIU) students. It provides tools like a cover page generator, PDF merger, assignment editor, and more.",
      },
    },
    {
      "@type": "Question",
      name: "How do I generate a DIU cover page?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Go to the DIU Cover Page Generator on DIU Toolkit, fill in your course name, student ID, department, and other details, then download your formatted Daffodil International University cover page instantly.",
      },
    },
    {
      "@type": "Question",
      name: "Is DIU Toolkit free for Daffodil International University students?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, DIU Toolkit is completely free for all Daffodil International University students. No signup or payment is required.",
      },
    },
    {
      "@type": "Question",
      name: "Can I merge PDFs for my DIU assignments?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, DIU Toolkit has a free PDF merger tool. Upload your files, merge them in seconds, and download the combined PDF for your DIU assignment submission.",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-12 md:px-8">
      <JsonLd data={[websiteSchema, faqSchema]} />
      <HeroSection />
      <div className="mt-16">
        <ServiceCards />
      </div>
      <div className="mt-16">
        <HowItWorks />
      </div>
      <div className="mt-16">
        <FeaturesSection />
      </div>
    </div>
  );
}
