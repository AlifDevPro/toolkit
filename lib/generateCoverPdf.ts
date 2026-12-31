import { PDFDocument, StandardFonts, rgb, PDFPage } from "pdf-lib";
import type { CoverPageData } from "./generateCoverPdf.types";
import type { CoverTemplateId } from "@/store/coverpageStore";

export type { CoverPageData };

const BLUE = rgb(0.102, 0.247, 0.502); // #1a3f80
const GRAY = rgb(0.6, 0.6, 0.6); // #999

/** Format date as dd-mm-yy (e.g. 15-03-26). */
function formatDateDdMmYy(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = String(d.getFullYear()).slice(-2);
  return `${day}-${month}-${year}`;
}

type PdfFont = Awaited<ReturnType<PDFDocument["embedFont"]>>;

/** Wrap text to fit maxWidth, returns array of lines. */
function wrapText(
  text: string,
  font: PdfFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const t = String(text || "").trim();
  if (!t) return [""];

  const lines: string[] = [];
  const words = t.split(/\s+/);

  function fitWord(word: string, cur: string): string | null {
    const trial = cur ? `${cur} ${word}` : word;
    return font.widthOfTextAtSize(trial, fontSize) <= maxWidth ? trial : null;
  }

  function breakWord(word: string): string[] {
    const out: string[] = [];
    let rem = word;
    while (rem) {
      let fit = "";
      for (let i = 1; i <= rem.length; i++) {
        const part = rem.slice(0, i);
        if (font.widthOfTextAtSize(part, fontSize) <= maxWidth) fit = part;
        else break;
      }
      if (!fit) fit = rem[0];
      out.push(fit);
      rem = rem.slice(fit.length);
    }
    return out;
  }

  let current = "";
  for (const word of words) {
    const added = fitWord(word, current);
    if (added) {
      current = added;
    } else {
      if (current) {
        lines.push(current);
        current = "";
      }
      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        current = word;
      } else {
        const parts = breakWord(word);
        lines.push(...parts.slice(0, -1));
        current = parts[parts.length - 1];
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Draw wrapped text at x,y, returns height used (for y decrement). */
function drawWrappedText(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PdfFont,
  fontSize: number,
  maxWidth: number,
  lineHeight: number,
  color?: ReturnType<typeof rgb>
): number {
  const lines = wrapText(text, font, fontSize, maxWidth);
  for (let i = 0; i < lines.length; i++) {
    const opts = { x, y: y - i * lineHeight, size: fontSize, font, ...(color && { color }) };
    page.drawText(lines[i], opts);
  }
  return lines.length * lineHeight;
}

async function getLogoImage(pdfDoc: PDFDocument) {
  try {
    const res = await fetch("/diulogo.png");
    const bytes = await res.arrayBuffer();
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
}

function drawDiuTemplate(
  page: PDFPage,
  data: CoverPageData,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  fontBold: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  logoImage: Awaited<ReturnType<typeof getLogoImage>>
) {
  const w = page.getWidth();
  const h = page.getHeight();
  const margin = 60;
  const barH = 5;
  const lineH = 20; // line height between field rows
  const sectionGap = 28; // gap between sections
  const threeSectionGap = 16; // gap between Course details, Submitted To, Submitted By only
  const sectionHeaderPad = 16; // padding above "Submitted To" and "Submitted By"
  const sectionHeaderPadBottom = 22; // extra below text so border clears descenders
  const sectionLineGapAfter = 28; // space after Submitted To / Submitted By bottom line before content

  // Top bar
  page.drawRectangle({ x: 0, y: h - barH, width: w, height: barH, color: BLUE });

  // Bottom bar
  page.drawRectangle({ x: 0, y: 0, width: w, height: barH, color: BLUE });

  // Page border — in the middle of margin (thin, grayish)
  const borderInset = margin / 2;
  const borderColorGray = rgb(0.72, 0.72, 0.75);
  page.drawRectangle({
    x: borderInset,
    y: borderInset,
    width: w - 2 * borderInset,
    height: h - 2 * borderInset,
    borderColor: borderColorGray,
    borderWidth: 0.5,
  });

  let y = h - 55;

  // Logo — centered, natural aspect ratio, scaled to max 300pt
  const maxLogoSize = 300;
  let logoW = maxLogoSize;
  let logoH = maxLogoSize;
  if (logoImage) {
    const imgW = logoImage.width;
    const imgH = logoImage.height;
    const scale = Math.min(maxLogoSize / imgW, maxLogoSize / imgH);
    logoW = imgW * scale;
    logoH = imgH * scale;
  }
  const logoX = (w - logoW) / 2;
  const logoY = y - logoH;

  if (logoImage) {
    page.drawImage(logoImage, {
      x: logoX,
      y: logoY,
      width: logoW,
      height: logoH,
    });
  }

  const typeTitle =
    data.type === "assignment"
      ? "Assignment Submission"
      : data.type === "lab-report"
        ? "Lab Report"
        : "Final Lab Report";
  const titleWidth = fontBold.widthOfTextAtSize(typeTitle, 20);
  const titleTopMargin = 14; // margin above Assignment Submission header
  page.drawText(typeTitle, {
    x: (w - titleWidth) / 2,
    y: logoY - titleTopMargin - 20,
    size: 20,
    font: fontBold,
    color: BLUE,
  });
  y = logoY - titleTopMargin - 50;

  // Line under header
  page.drawLine({
    start: { x: margin, y },
    end: { x: w - margin, y },
    thickness: 1.5,
    color: BLUE,
  });
  y -= sectionGap;

  // Course Info — final lab report: no topic/experiment line
  const showTopic = data.type !== "final-lab-report";
  const topicLabel = data.type === "assignment" ? "Topic Name" : data.type === "lab-report" ? "Experiment" : "Project";
  const topicVal =
    data.type === "assignment"
      ? data.assignmentTitle ?? ""
      : data.type === "lab-report"
        ? data.experimentName ?? ""
        : data.projectTitle ?? "";

  const labelW = 135;
  const contentMaxW = w - 2 * margin - labelW - 5;
  const lineH14 = 20;

  page.drawText(`Course Name:`, { x: margin, y, size: 14, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.courseTitle, margin + labelW, y, font, 14, contentMaxW, lineH14));

  page.drawText(`Course Code:`, { x: margin, y, size: 14, font: fontBold });
  page.drawText(data.courseCode, { x: margin + labelW, y, size: 14, font });
  y -= lineH;

  if (showTopic) {
    if (data.type === "assignment" && data.assignmentNumber?.trim()) {
      page.drawText(`Assignment No:`, { x: margin, y, size: 14, font: fontBold });
      page.drawText(data.assignmentNumber.trim(), { x: margin + labelW, y, size: 14, font });
      y -= lineH;
    }
    if (data.type === "lab-report" && data.experimentNumber?.trim()) {
      page.drawText(`Experiment No:`, { x: margin, y, size: 14, font: fontBold });
      page.drawText(data.experimentNumber.trim(), { x: margin + labelW, y, size: 14, font });
      y -= lineH;
    }
    page.drawText(`${topicLabel}:`, { x: margin, y, size: 14, font: fontBold });
    y -= Math.max(lineH, drawWrappedText(page, topicVal, margin + labelW, y, font, 14, contentMaxW, lineH14));
  }
  y -= threeSectionGap;

  // Submitted To — padding so border clears text
  // page.drawLine({ start: { x: margin, y }, end: { x: w - margin, y }, thickness: 1, color: BLUE });
  y -= sectionHeaderPad;
  page.drawText("Submitted To", {
    x: margin,
    y,
    size: 15,
    font: fontBold,
    color: BLUE,
  });
  y -= 8;
  page.drawLine({ start: { x: margin, y }, end: { x: w - margin, y }, thickness: 1, color: BLUE });
  y -= sectionLineGapAfter;

  const lineH13 = 18;

  page.drawText(`Name:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.teacherName, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`Designation:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.teacherDesignation, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`Department:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.teacherDepartment, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`University:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(
    lineH,
    drawWrappedText(
      page,
      data.teacherUniversity || "Daffodil International University",
      margin + labelW,
      y,
      font,
      13,
      contentMaxW,
      lineH13
    )
  );
  y -= threeSectionGap;

  // Submitted By — padding so border clears text
  // page.drawLine({ start: { x: margin, y }, end: { x: w - margin, y }, thickness: 1, color: rgb(0.88, 0.88, 0.88) });
  y -= sectionGap;
  // page.drawLine({ start: { x: margin, y }, end: { x: w - margin, y }, thickness: 1, color: BLUE });
  y -= sectionHeaderPad;
  page.drawText("Submitted By", {
    x: margin,
    y,
    size: 15,
    font: fontBold,
    color: BLUE,
  });
  y -= 8;
  page.drawLine({ start: { x: margin, y }, end: { x: w - margin, y }, thickness: 1, color: BLUE });
  y -= sectionLineGapAfter;

  page.drawText(`Name:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.studentName, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`ID:`, { x: margin, y, size: 13, font: fontBold });
  page.drawText(data.studentId, { x: margin + labelW, y, size: 13, font });
  y -= lineH;

  page.drawText(`Section:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.section, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`Semester:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.semester, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`Department:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(lineH, drawWrappedText(page, data.department, margin + labelW, y, font, 13, contentMaxW, lineH13));

  page.drawText(`University:`, { x: margin, y, size: 13, font: fontBold });
  y -= Math.max(
    lineH,
    drawWrappedText(
      page,
      data.studentUniversity || "Daffodil International University",
      margin + labelW,
      y,
      font,
      13,
      contentMaxW,
      lineH13
    )
  );
  y -= sectionGap * 1.5;

  // Bottom row: fixed position above bottom bar (not tied to content height)
  const fmtDate = formatDateDdMmYy(data.submissionDate);
  const dateText = `Submission Date: ${fmtDate}`;
  const bottomBaseline = margin + 58;

  page.drawText(dateText, {
    x: margin,
    y: bottomBaseline,
    size: 14,
    font: fontBold,
    color: BLUE,
  });

  // Teacher's Signature — line above label; both labels share baseline
  const sigLabel = "Teacher's Signature";
  const sigLineW = 140;
  const sigX = w - margin - sigLineW;

  page.drawText(sigLabel, {
    x: sigX,
    y: bottomBaseline,
    size: 12,
    font: fontBold,
    color: BLUE,
  });
  page.drawLine({
    start: { x: sigX, y: bottomBaseline + 14 },
    end: { x: sigX + sigLineW, y: bottomBaseline + 14 },
    thickness: 1,
    color: rgb(0.5, 0.5, 0.55),
  });

  // Subtle identity mark at bottom center
  const watermarkText = "Generated with DIU Toolkit";
  const watermarkSize = 8;
  const watermarkWidth = font.widthOfTextAtSize(watermarkText, watermarkSize);
  page.drawText(watermarkText, {
    x: (w - watermarkWidth) / 2,
    y: 10,
    size: watermarkSize,
    font,
    color: rgb(0.8, 0.8, 0.82),
  });
}

function drawMinimalTemplate(
  page: PDFPage,
  data: CoverPageData,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  fontBold: Awaited<ReturnType<PDFDocument["embedFont"]>>
) {
  const margin = 60;
  let y = page.getHeight() - 60;

  const typeTitle =
    data.type === "assignment" ? "Assignment" : data.type === "lab-report" ? "Lab Report" : "Final Lab Report";
  page.drawText(typeTitle, {
    x: margin,
    y,
    size: 20,
    font: fontBold,
    color: rgb(0.1, 0.1, 0.15),
  });
  y -= 40;

  page.drawText(data.studentName, { x: margin, y, size: 14, font: fontBold });
  y -= 18;
  page.drawText(`ID: ${data.studentId} • ${data.department} • ${data.section}`, { x: margin, y, size: 11, font });
  y -= 30;

  page.drawText(data.courseTitle, { x: margin, y, size: 12, font: fontBold });
  y -= 16;
  page.drawText(`${data.courseCode} • ${data.teacherName}`, { x: margin, y, size: 11, font });
  y -= 30;

  // Final lab report: no topic/experiment. Lab report & assignment: show topic.
  const showTopic = data.type !== "final-lab-report";
  const topicLabel = data.type === "assignment" ? "Topic" : data.type === "lab-report" ? "Experiment" : "Project";
  const topicVal =
    data.type === "assignment"
      ? data.assignmentTitle
      : data.type === "lab-report"
        ? data.experimentName
        : data.projectTitle;
  if (showTopic && topicVal) {
    page.drawText(`${topicLabel}: ${topicVal}`, { x: margin, y, size: 11, font });
    y -= 25;
  }

  page.drawText(data.submissionDate, {
    x: margin,
    y,
    size: 11,
    font,
    color: GRAY,
  });
}

function drawDefaultTemplate(
  page: PDFPage,
  data: CoverPageData,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  fontBold: Awaited<ReturnType<PDFDocument["embedFont"]>>
) {
  const margin = 50;
  let y = page.getHeight() - 80;

  page.drawText("Cover Page", { x: margin, y, size: 24, font: fontBold, color: rgb(0.11, 0.23, 0.54) });
  y -= 40;
  page.drawText("CoverPage — Academic Document Platform", { x: margin, y, size: 10, font, color: rgb(0.29, 0.51, 0.96) });
  y -= 30;

  const typeTitle =
    data.type === "assignment" ? "Assignment" : data.type === "lab-report" ? "Lab Report" : "Final Lab Report";
  page.drawText(`${typeTitle} Cover`, { x: margin, y, size: 14, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
  y -= 25;

  page.drawText("Student Information", { x: margin, y, size: 12, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
  y -= 18;
  page.drawText(`Name: ${data.studentName}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`ID: ${data.studentId}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`Department: ${data.department}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`University: ${data.studentUniversity || "Daffodil International University"}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(
    `Section: ${data.section} | Semester: ${data.semester}${data.batch ? ` | Batch: ${data.batch}` : ""}`,
    { x: margin, y, size: 10, font }
  );
  y -= 25;

  page.drawText("Course & Teacher", { x: margin, y, size: 12, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
  y -= 18;
  page.drawText(`Course: ${data.courseTitle}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`Course Code: ${data.courseCode}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(
    `Teacher: ${data.teacherName}${data.teacherDesignation ? `, ${data.teacherDesignation}` : ""} — ${data.teacherDepartment || "Department"}`,
    { x: margin, y, size: 10, font }
  );
  y -= 16;
  page.drawText(
    `Teacher University: ${data.teacherUniversity || "Daffodil International University"}`,
    { x: margin, y, size: 10, font }
  );
  y -= 16;
  page.drawText(`Submission Date: ${data.submissionDate}`, { x: margin, y, size: 10, font });
  y -= 25;

  if (data.type === "assignment" && data.assignmentTitle && data.assignmentNumber) {
    page.drawText("Assignment Details", { x: margin, y, size: 12, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
    y -= 18;
    page.drawText(`Title: ${data.assignmentTitle}`, { x: margin, y, size: 10, font });
    y -= 16;
    page.drawText(`Number: ${data.assignmentNumber}`, { x: margin, y, size: 10, font });
    y -= 25;
  }
  if (data.type === "lab-report") {
    page.drawText("Experiment Details", { x: margin, y, size: 12, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
    y -= 18;
    if (data.experimentName) page.drawText(`Name: ${data.experimentName}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.experimentNumber) page.drawText(`Number: ${data.experimentNumber}`, { x: margin, y, size: 10, font });
    y -= 25;
  }
}

const SAMPLE_DATA: CoverPageData = {
  studentName: "Sample Student",
  studentId: "221-15-0001",
  department: "CSE",
  section: "A",
  semester: "5th",
  studentUniversity: "Daffodil International University",
  courseTitle: "Software Development",
  courseCode: "CSE101",
  teacherName: "Dr. John Smith",
  teacherDesignation: "Lecturer",
  teacherDepartment: "Computer Science",
  teacherUniversity: "Daffodil International University",
  submissionDate: "01/01/2026",
  type: "assignment",
  assignmentTitle: "Introduction to Programming",
  assignmentNumber: "01",
};

// Temporarily disabled: minimal, default — only DIU shown
export const TEMPLATES: { id: CoverTemplateId; label: string }[] = [
  { id: "diu", label: "Default" },
  // { id: "minimal", label: "Minimal" },
  // { id: "default", label: "Classic" },
];

export async function generateCoverPdf(
  data: CoverPageData,
  templateId: CoverTemplateId = "diu"
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Temporarily only DIU — minimal/default fallback to DIU
  const logo = await getLogoImage(pdfDoc);
  drawDiuTemplate(page, data, font, fontBold, logo);

  return pdfDoc.save();
}

/** Generate thumbnail PDF for template preview. Uses sample data. */
export async function generateTemplateThumbnail(
  templateId: CoverTemplateId,
  type: CoverPageData["type"] = "assignment"
): Promise<Uint8Array> {
  const sample: CoverPageData = {
    ...SAMPLE_DATA,
    type,
  };
  if (type === "lab-report") {
    sample.experimentName = "Ohm's Law";
    sample.experimentNumber = "01";
  }
  if (type === "final-lab-report") {
    sample.experimentName = "Ohm's Law";
    sample.experimentNumber = "01";
  }
  return generateCoverPdf(sample, templateId);
}
