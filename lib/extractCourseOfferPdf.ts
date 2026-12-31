"use client";

import type { CatalogCourseFields } from "@/lib/courseCatalog";

export interface ParsedCourseOffer {
  department: string;
  faculty: string;
  semester: string;
  courses: CatalogCourseFields[];
}

interface PdfTextItem {
  str: string;
  transform: number[];
}

async function loadPdf(data: Uint8Array) {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const loadingTask = pdfjsLib.getDocument({
    data: data.slice(),
    disableAutoFetch: true,
    disableStream: true,
  });
  return loadingTask.promise;
}

async function extractPdfPages(
  data: Uint8Array,
  onProgress?: (message: string) => void
): Promise<{ text: string; images: string[] }> {
  const pdf = await loadPdf(data);
  const pageTexts: string[] = [];
  const images: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress?.(`Preparing page ${i} of ${pdf.numPages}…`);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const rows: { y: number; parts: { x: number; str: string }[] }[] = [];

    for (const item of content.items) {
      if (!("str" in item) || !("transform" in item) || !Array.isArray(item.transform)) continue;
      const textItem = item as PdfTextItem;
      const str = textItem.str?.trim();
      if (!str) continue;
      const x = textItem.transform[4] ?? 0;
      const y = textItem.transform[5] ?? 0;
      const row = rows.find((candidate) => Math.abs(candidate.y - y) < 6);
      if (row) row.parts.push({ x, str });
      else rows.push({ y, parts: [{ x, str }] });
    }

    pageTexts.push(
      rows
        .sort((a, b) => b.y - a.y)
        .map((row) =>
          row.parts
            .sort((a, b) => a.x - b.x)
            .map((part) => part.str)
            .join(" ")
        )
        .join("\n")
    );

    const baseViewport = page.getViewport({ scale: 2 });
    const maxWidth = 1600;
    const scale = baseViewport.width > maxWidth ? (2 * maxWidth) / baseViewport.width : 2;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvas, viewport }).promise;
    images.push(canvas.toDataURL("image/jpeg", 0.82));
  }

  return { text: pageTexts.join("\n\n"), images };
}

export async function extractCourseOfferFromPdf(
  file: File,
  onProgress?: (message: string) => void
): Promise<ParsedCourseOffer> {
  onProgress?.("Preparing PDF pages…");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const prepared = await extractPdfPages(bytes, onProgress);

  onProgress?.("Reading courses with OpenAI…");
  const response = await fetch("/api/admin/courses/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(prepared),
  });

  const payload = (await response.json()) as ParsedCourseOffer & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || "Could not extract courses from this PDF.");
  }

  return {
    department: payload.department ?? "",
    faculty: payload.faculty ?? "",
    semester: payload.semester ?? "",
    courses: payload.courses ?? [],
  };
}
