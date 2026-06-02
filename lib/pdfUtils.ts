import { PDFDocument } from "pdf-lib";

const STANDARD_WIDTH = 595; // A4 width in points

/**
 * Merge multiple PDFs with width normalization
 * All pages are scaled to STANDARD_WIDTH (scale up if smaller, scale down if larger)
 */
export async function mergePDFsWithNormalization(pdfBytesArray: Uint8Array[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (const pdfBytes of pdfBytesArray) {
    const doc = await PDFDocument.load(pdfBytes);
    const pageCount = doc.getPageCount();

    for (let i = 0; i < pageCount; i++) {
      const [page] = await merged.copyPages(doc, [i]);
      const { width, height } = page.getSize();

      // Normalize width to STANDARD_WIDTH (scale up OR down)
      if (width !== STANDARD_WIDTH) {
        const scaleFactor = STANDARD_WIDTH / width;
        page.scale(scaleFactor, scaleFactor);
      }

      merged.addPage(page);
    }
  }

  return merged.save();
}

/**
 * Merge cover + assignment PDFs with width normalization
 */
export async function mergeCoverWithPdfs(
  coverBytes: Uint8Array,
  pdfFiles: File[],
  extraFrontPages?: Uint8Array[]
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  // Add cover page
  const coverDoc = await PDFDocument.load(coverBytes);
  const [coverPage] = await merged.copyPages(coverDoc, [0]);
  const { width: coverWidth } = coverPage.getSize();
  
  if (coverWidth !== STANDARD_WIDTH) {
    const scaleFactor = STANDARD_WIDTH / coverWidth;
    coverPage.scale(scaleFactor, scaleFactor);
  }
  
  merged.addPage(coverPage);

  // Add any extra front pages (e.g. lab index) after the cover
  if (extraFrontPages && extraFrontPages.length > 0) {
    for (const bytes of extraFrontPages) {
      const extraDoc = await PDFDocument.load(bytes);
      const pageCount = extraDoc.getPageCount();
      for (let i = 0; i < pageCount; i++) {
        const [page] = await merged.copyPages(extraDoc, [i]);
        const { width: w } = page.getSize();
        if (w !== STANDARD_WIDTH) {
          const scaleFactor = STANDARD_WIDTH / w;
          page.scale(scaleFactor, scaleFactor);
        }
        merged.addPage(page);
      }
    }
  }

  // Add all PDFs with width normalization
  for (const file of pdfFiles) {
    const fileBytes = await file.arrayBuffer();
    const fileDoc = await PDFDocument.load(fileBytes);
    const pageCount = fileDoc.getPageCount();

    for (let i = 0; i < pageCount; i++) {
      const [page] = await merged.copyPages(fileDoc, [i]);
      const { width, height } = page.getSize();

      if (width !== STANDARD_WIDTH) {
        const scaleFactor = STANDARD_WIDTH / width;
        page.scale(scaleFactor, scaleFactor);
      }

      merged.addPage(page);
    }
  }

  return merged.save();
}
