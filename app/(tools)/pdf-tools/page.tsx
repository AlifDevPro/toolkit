import { Metadata } from "next";
import PdfToolsClient from "./PdfToolsClient";

export const metadata: Metadata = {
  title: "PDF Edit & Merge | CoverPage",
  description: "Edit, merge, reorder, and delete PDF pages for free",
};

export default function PdfToolsPage() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 md:px-8">
      <h1 className="font-heading mb-8 text-3xl font-semibold">PDF Edit & Merge</h1>
      <p className="mb-8 text-muted-foreground">
        Upload multiple PDFs, switch between file and page views, reorder, delete, and merge.
      </p>
      <PdfToolsClient />
    </div>
  );
}
