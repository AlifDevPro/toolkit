"use client";

import React, { useEffect, useState } from "react";
import { useCoverPageStore } from "@/store/coverpageStore";
import { generateTemplateThumbnail } from "@/lib/generateCoverPdf";
import { mergePDFsWithNormalization } from "@/lib/pdfUtils";
import { FileText } from "lucide-react";

type CoverType = "assignment" | "lab-report" | "final-lab-report";

interface CoverPagePreviewProps {
  coverPdfBytes: Uint8Array | null;
  files: File[];
  type: CoverType;
  emptyIcon?: React.ReactNode;
  emptyLabel?: string;
}

export default function CoverPagePreview({
  coverPdfBytes,
  files,
  type,
  emptyIcon,
  emptyLabel,
}: CoverPagePreviewProps) {
  const selectedTemplate = useCoverPageStore((s) => s.selectedTemplate);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const urlRef = React.useRef<string | null>(null);
  const revokeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const setUrl = (url: string | null) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      if (revokeTimeoutRef.current) {
        clearTimeout(revokeTimeoutRef.current);
        revokeTimeoutRef.current = null;
      }
      const oldUrl = urlRef.current;
      urlRef.current = url;
      setPreviewUrl(url);
      // Delay revoke so the new URL loads in the viewer first (avoids Chrome blocking blob in iframe)
      if (oldUrl) {
        revokeTimeoutRef.current = setTimeout(() => {
          URL.revokeObjectURL(oldUrl);
          revokeTimeoutRef.current = null;
        }, 500);
      }
    };

    const createPreview = async () => {

      if (coverPdfBytes) {
        const blob = new Blob([coverPdfBytes as BlobPart], { type: "application/pdf" });
        setUrl(URL.createObjectURL(blob));
        return;
      }
      if (files.length > 0) {
        if (files.length === 1) {
          setUrl(URL.createObjectURL(files[0]));
        } else {
          const fileBytes = await Promise.all(
            files.map(async (f) => new Uint8Array(await f.arrayBuffer()))
          );
          const mergedBytes = await mergePDFsWithNormalization(fileBytes);
          const blob = new Blob([mergedBytes as BlobPart], { type: "application/pdf" });
          setUrl(URL.createObjectURL(blob));
        }
        return;
      }
      // Template preview: show selected template with sample data
      try {
        const bytes = await generateTemplateThumbnail(selectedTemplate, type);
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        setUrl(URL.createObjectURL(blob));
      } catch {
        if (!cancelled) setUrl(null);
      }
    };

    createPreview();

    return () => {
      cancelled = true;
      if (revokeTimeoutRef.current) {
        clearTimeout(revokeTimeoutRef.current);
        revokeTimeoutRef.current = null;
      }
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, [coverPdfBytes, files, selectedTemplate, type]);

  return (
    <div className="min-h-[360px] overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
      {previewUrl ? (
        <embed
          src={`${previewUrl}#toolbar=0&navpanes=0&view=Fit`}
          type="application/pdf"
          className="h-[480px] w-full border-0"
          title="PDF preview"
        />
      ) : (
        <div className="flex h-[360px] flex-col items-center justify-center text-gray-500">
          {emptyIcon ?? <FileText className="size-16 text-gray-300" />}
          <p className="mt-2 text-sm">{emptyLabel ?? "Loading template preview…"}</p>
        </div>
      )}
    </div>
  );
}
