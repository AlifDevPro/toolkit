"use client";

import { PDFDocument } from "pdf-lib";

export async function mergePDFs(
  coverBytes: Uint8Array,
  mainFile: File
): Promise<Uint8Array> {
  const coverDoc = await PDFDocument.load(coverBytes);
  const mainDoc = await PDFDocument.load(await mainFile.arrayBuffer());
  const merged = await PDFDocument.create();

  const [coverPage] = await merged.copyPages(coverDoc, [0]);
  merged.addPage(coverPage);

  for (let i = 0; i < mainDoc.getPageCount(); i++) {
    const [page] = await merged.copyPages(mainDoc, [i]);
    merged.addPage(page);
  }

  return merged.save();
}

export async function reorderPages(
  pdfBytes: Uint8Array,
  newOrder: number[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes);
  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(doc, newOrder);
  pages.forEach((page) => newDoc.addPage(page));
  return newDoc.save();
}
