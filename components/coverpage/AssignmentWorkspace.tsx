"use client";

import { useState, useCallback, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { mergePDFs } from "@/hooks/usePdfEditor";
import { usePdfStore, selectWorkspace } from "@/store/pdfStore";
import CoverPreview from "./CoverPreview";
import PdfUploader from "@/components/pdf/PdfUploader";
import PdfPageList from "@/components/pdf/PdfPageList";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

type CoverRoute = "/assignment" | "/lab-report" | "/final-lab-report";

export default function AssignmentWorkspace({
  route,
  uploadLabel = "Upload your Assignment PDF",
}: {
  route: CoverRoute;
  uploadLabel?: string;
}) {
  const [coverPdfUrl, setCoverPdfUrl] = useState<string | null>(null);
  const { coverPdfBytes, pages } = usePdfStore(selectWorkspace(route));
  const setCoverPdfBytes = useCallback((b: Uint8Array | null) => usePdfStore.getState().setCoverPdfBytes(route, b), [route]);
  const setPages = useCallback(
    (p: import("@/store/pdfStore").PdfPage[]) => usePdfStore.getState().setPages(route, p),
    [route]
  );

  useEffect(() => {
    if (!coverPdfBytes) {
      setCoverPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    const blob = new Blob([new Uint8Array(coverPdfBytes)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    setCoverPdfUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    return () => URL.revokeObjectURL(url);
  }, [coverPdfBytes]);

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (!coverPdfBytes) return;
      const merged = await mergePDFs(coverPdfBytes, file);
      setCoverPdfBytes(merged);
      const blob = new Blob([new Uint8Array(merged)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setCoverPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      const doc = await PDFDocument.load(merged);
      const newPages = Array.from({ length: doc.getPageCount() }, (_, i) => ({
        id: `page-${i}`,
        fileIndex: 0,
        pageIndex: i,
      }));
      setPages(newPages);
    },
    [coverPdfBytes, setCoverPdfBytes, setPages]
  );

  const handleDownload = useCallback(() => {
    if (!coverPdfBytes) return;
    const blob = new Blob([new Uint8Array(coverPdfBytes)], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "assignment-with-cover.pdf";
    a.click();
    URL.revokeObjectURL(a.href);
  }, [coverPdfBytes]);

  return (
    <div className="space-y-6">
      <CoverPreview pdfUrl={coverPdfUrl} isEmpty={!coverPdfBytes} />
      <PdfUploader
        onUpload={handleFileUpload}
        disabled={!coverPdfBytes}
        label={uploadLabel}
      />
      {pages.length > 0 && (
        <>
          <PdfPageList
            pdfBytes={coverPdfBytes}
            pages={pages}
            onPagesChange={setPages}
            onPdfChange={setCoverPdfBytes}
          />
          <Button
            onClick={handleDownload}
            className="w-full gap-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)]"
          >
            <Download className="size-4" />
            Download Merged PDF
          </Button>
        </>
      )}
    </div>
  );
}
