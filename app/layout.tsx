import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { siteUrl, defaultKeywords, brandColor } from "@/lib/seo";
import { WarmupTrigger } from "@/components/WarmupTrigger";
import { JsonLd } from "@/components/seo/JsonLd";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const interHeading = Inter({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "DIU Toolkit",
  title: {
    default: "DIU Toolkit – Free Tools for Daffodil International University",
    template: "%s | DIU Toolkit",
  },
  description:
    "DIU Toolkit is a free online platform for Daffodil International University students. Generate cover pages, merge PDFs, edit assignments and more — all in one place.",
  keywords: defaultKeywords,
  authors: [{ name: "DIU Toolkit", url: siteUrl }],
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large" as const,
    "max-video-preview": -1,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "DIU Toolkit",
    title: "DIU Toolkit – Free Tools for Daffodil International University",
    description:
      "DIU Toolkit is a free online platform for Daffodil International University students. Generate cover pages, merge PDFs, edit assignments and more — all in one place.",
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "DIU Toolkit – Free tools for Daffodil International University students",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DIU Toolkit – Free Tools for Daffodil International University",
    description:
      "DIU Toolkit is a free online platform for Daffodil International University students. Generate cover pages, merge PDFs, edit assignments and more.",
    images: [`${siteUrl}/opengraph-image`],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const baseUrl = typeof siteUrl === "string" && siteUrl ? siteUrl : "https://diutoolkit.xyz";
  const brandSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        name: "DIU Toolkit",
        alternateName: "Daffodil International University Toolkit",
        url: baseUrl,
        publisher: { "@id": `${baseUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "DIU Toolkit",
        url: baseUrl,
        logo: `${baseUrl}/diulogo.png`,
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${interHeading.variable} ${jetbrains.variable}`}
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, var(--font-body), "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      <head>
        <meta name="theme-color" content={brandColor} />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
      </head>
      <body className="min-h-screen font-sans antialiased" suppressHydrationWarning>
        <JsonLd data={brandSchema} />
        <WarmupTrigger />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}')`}
            </Script>
          </>
        )}
        {children}
      </body>
    </html>
  );
}
