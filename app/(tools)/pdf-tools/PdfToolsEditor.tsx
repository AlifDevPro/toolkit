"use client";

import { useState, useCallback } from "react";
import { PDFDocument } from "pdf-lib";
import { usePdfStore, selectWorkspace } from "@/store/pdfStore";
import PdfUploader from "@/components/pdf/PdfUploader";
import PdfPageList from "@/components/pdf/PdfPageList";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const ROUTE = "/pdf-tools";

export default function PdfToolsEditor() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const { coverPdfBytes, pages } = usePdfStore(selectWorkspace(ROUTE));
  const setCoverPdfBytes = useCallback((b: Uint8Array | null) => usePdfStore.getState().setCoverPdfBytes(ROUTE, b), []);
  const setPages = useCallback((p: import("@/store/pdfStore").PdfPage[]) => usePdfStore.getState().setPages(ROUTE, p), []);

  const handleUpload = useCallback(async (file: File) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    setCoverPdfBytes(bytes);
    const doc = await PDFDocument.load(bytes);
    const newPages = Array.from({ length: doc.getPageCount() }, (_, i) => ({
      id: `page-${i}`,
      fileIndex: 0,
      pageIndex: i,
    }));
    setPages(newPages);
    const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
    setPdfUrl(URL.createObjectURL(blob));
  }, [setCoverPdfBytes, setPages]);

  const handleDownload = useCallback(() => {
    if (!coverPdfBytes) return;
    const blob = new Blob([new Uint8Array(coverPdfBytes)], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "merged.pdf";
    a.click();
    URL.revokeObjectURL(a.href);
  }, [coverPdfBytes]);

  return (
    <div className="space-y-6">
      <PdfUploader onUpload={handleUpload} label="Upload PDF files (drag & drop or click)" />
      {pages.length > 0 && coverPdfBytes && (
        <>
          <PdfPageList
            pdfBytes={coverPdfBytes}
            pages={pages}
            onPagesChange={setPages}
            onPdfChange={(b) => {
              setCoverPdfBytes(b);
              setPdfUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(new Blob([new Uint8Array(b)]));
              });
            }}
          />
          <Button onClick={handleDownload} className="w-full gap-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)]">
            <Download className="size-4" />
            Download Merged PDF
          </Button>
        </>
      )}
    </div>
  );
}
