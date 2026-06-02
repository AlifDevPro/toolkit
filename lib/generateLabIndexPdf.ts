import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface LabIndexRow {
  number: number;
  title: string;
  date: string;
  page: string;
}

function formatDateDdMmYyyy(dateStr: string): string {
  const trimmed = (dateStr || "").trim();
  if (!trimmed) return "";
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const [, y, m, d] = iso;
    return `${d}-${m}-${y}`;
  }
  const d = new Date(trimmed);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = String(d.getFullYear());
    return `${day}-${month}-${year}`;
  }
  return trimmed;
}

function clampTextToWidth(
  text: string,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  fontSize: number,
  maxWidth: number
): string {
  let t = (text || "").trim();
  if (!t) return "";
  // Currently unused, but kept for potential future wrapping logic.
  return t;
}

function wrapTextToLines(
  text: string,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  fontSize: number,
  maxWidth: number
): string[] {
  const t = (text || "").trim();
  if (!t) return [""];
  const words = t.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [t];
}

export async function generateLabIndexPdf(rows: LabIndexRow[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const width = page.getWidth();
  const height = page.getHeight();

  const marginX = 56; // 20mm
  const marginTop = 56; // 20mm top margin, like CSS @page
  const marginBottom = 56; // 20mm bottom margin

  // Title
  const title = "Index of Experiments";
  const titleSize = 15;
  const titleWidth = fontBold.widthOfTextAtSize(title, titleSize);
  let y = height - marginTop;

  page.drawText(title, {
    x: (width - titleWidth) / 2,
    y,
    size: titleSize,
    font: fontBold,
    color: rgb(0, 0, 0),
  });

  // Underline just under title
  y -= 10;
  page.drawLine({
    start: { x: marginX, y },
    end: { x: width - marginX, y },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Extra gap between title block and table header so it doesn't feel squished
  y -= 26;

  // Table layout (slightly inset from right to avoid clipping)
  const tableLeft = marginX;
  const tableRight = width - marginX - 4;
  const tableWidth = tableRight - tableLeft;

  const colNumWidth = 42; // pt
  const colPageWidth = 40; // wider page column
  const colDateWidth = 82; // wider date column
  const colTitleWidth = tableWidth - colNumWidth - colPageWidth - colDateWidth;

  // Larger fonts; rowHeight will be computed to fill page height
  const headerFontSize = 12;
  const rowFontSize = 13;

  // Header row borders
  const headerBottomY = y;
  // Taller header row to match HTML padding
  const headerTopY = headerBottomY + 22;
  page.drawLine({
    start: { x: tableLeft, y: headerTopY },
    end: { x: tableRight, y: headerTopY },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  page.drawLine({
    start: { x: tableLeft, y: headerBottomY },
    end: { x: tableRight, y: headerBottomY },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Header labels
  const headers = ["#", "Experiment Title", "Date", "Page"];
  const headerXs = [
    tableLeft + colNumWidth / 2 - fontBold.widthOfTextAtSize("#", headerFontSize) / 2,
    tableLeft + colNumWidth + 8,
    tableLeft + colNumWidth + colTitleWidth + 8,
    tableRight - colPageWidth / 2 - fontBold.widthOfTextAtSize("Page", headerFontSize) / 2,
  ];

  // Place header text comfortably between top/bottom border lines
  const headerYText = headerBottomY + 7;
  headers.forEach((label, idx) => {
    page.drawText(label.toUpperCase(), {
      x: headerXs[idx],
      y: headerYText,
      size: headerFontSize,
      font: fontBold,
      color: rgb(0, 0, 0),
    });
  });

  // Body rows (fixed 16 rows like the HTML template)
  // Start body a bit further down to respect header padding
  y = headerBottomY - 6;
  const maxRows = 16;
  const desiredBottomY = marginBottom + 14; // match .page-footer margin-top in CSS
  const rowHeight = (headerBottomY - desiredBottomY) / maxRows;
  const limitedRows = rows.slice(0, maxRows);

  for (let i = 0; i < maxRows; i++) {
    const rowYTop = y;
    const rowYBottom = y - rowHeight;

    // Horizontal separator
    const isLast = i === maxRows - 1;
    page.drawLine({
      start: { x: tableLeft, y: rowYBottom },
      end: { x: tableRight, y: rowYBottom },
      thickness: isLast ? 1 : 0.75,
      color: isLast ? rgb(0, 0, 0) : rgb(0.8, 0.8, 0.8),
    });

    const row = limitedRows[i];
    const lineGap = rowFontSize + 2;

    // Always show row number (01–16) even if no data, vertically centered
    const numText = String((row?.number ?? i + 1)).padStart(2, "0");
    const numY = rowYBottom + (rowHeight - 8.5) / 2;
    page.drawText(numText, {
      x: tableLeft + colNumWidth / 2 - fontBold.widthOfTextAtSize(numText, 8.5) / 2,
      y: numY,
      size: 8.5,
      font: fontBold,
      color: rgb(0.65, 0.65, 0.68),
    });

    if (row) {
      const rawTitle = (row.title || "").trim();
      const dateText = formatDateDdMmYyyy(row.date || "");
      const pageText = row.page || "";

      // Wrap title into multiple lines and auto-adjust font size so all text fits within the row height
      const maxWidth = colTitleWidth - 12;
      const topPadding = 4;
      const bottomPadding = 4;
      const maxContentHeight = rowHeight - topPadding - bottomPadding;
      let titleFontSize = rowFontSize;
      let titleLines: string[] = [];

      if (rawTitle) {
        // Decrease font size gradually until wrapped text fits within the row without overlapping
        while (titleFontSize >= 8) {
          titleLines = wrapTextToLines(rawTitle, font, titleFontSize, maxWidth);
          const neededHeight = titleLines.length * (titleFontSize + 2);
          if (neededHeight <= maxContentHeight) break;
          titleFontSize -= 0.5;
        }

        const firstLineY = rowYBottom + rowHeight - topPadding - titleFontSize;
        titleLines.forEach((line, idxLine) => {
          page.drawText(line, {
            x: tableLeft + colNumWidth + 8,
            y: firstLineY - idxLine * (titleFontSize + 2),
            size: titleFontSize,
            font,
            color: rgb(0, 0, 0),
          });
        });
      }

      // Vertically centered baseline for date & page text
      const midY = rowYBottom + (rowHeight - rowFontSize) / 2;

      // Date
      if (dateText) {
        page.drawText(dateText, {
          x: tableLeft + colNumWidth + colTitleWidth + 8,
          y: midY,
          size: rowFontSize,
          font,
          color: rgb(0, 0, 0),
        });
      }

      // Page number
      if (pageText) {
        const w = font.widthOfTextAtSize(pageText, rowFontSize);
        page.drawText(pageText, {
          x: tableRight - colPageWidth / 2 - w / 2,
          y: midY,
          size: rowFontSize,
          font,
          color: rgb(0, 0, 0),
        });
      }
    }

    y = rowYBottom;
  }

  // Vertical grid lines for columns (from header top to last row bottom)
  const bodyBottomY = y;
  const colNumX = tableLeft + colNumWidth;
  const colTitleRightX = colNumX + colTitleWidth;
  const colDateRightX = colTitleRightX + colDateWidth;

  const gridColor = rgb(0.85, 0.85, 0.85);
  const drawCol = (x: number) => {
    page.drawLine({
      start: { x, y: headerTopY },
      end: { x, y: bodyBottomY },
      thickness: 0.5,
      color: gridColor,
    });
  };

  // Left and right table borders
  drawCol(tableLeft);
  drawCol(tableRight);

  // Inner column dividers
  drawCol(colNumX);
  drawCol(colTitleRightX);
  drawCol(colDateRightX);

  // Footer with subtle branding
  const footerY = marginBottom;
  page.drawLine({
    start: { x: marginX, y: footerY + 10 },
    end: { x: width - marginX, y: footerY + 10 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  page.drawText("Lab Report — Index", {
    x: marginX,
    y: footerY,
    size: 8.5,
    font,
    color: rgb(0.55, 0.55, 0.55),
  });

  const pageLabel = "Page 1";
  const pageLabelWidth = font.widthOfTextAtSize(pageLabel, 8.5);
  page.drawText(pageLabel, {
    x: width - marginX - pageLabelWidth,
    y: footerY,
    size: 8.5,
    font,
    color: rgb(0.55, 0.55, 0.55),
  });

  const watermark = "Generated with DIU Toolkit";
  const watermarkSize = 7.5;
  const watermarkWidth = font.widthOfTextAtSize(watermark, watermarkSize);
  page.drawText(watermark, {
    x: (width - watermarkWidth) / 2,
    y: footerY - 12,
    size: watermarkSize,
    font,
    color: rgb(0.8, 0.8, 0.82),
  });

  return doc.save();
}

