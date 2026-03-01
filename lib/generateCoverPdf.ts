import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface CoverPageData {
  studentName: string;
  studentId: string;
  department: string;
  section: string;
  semester: string;
  batch?: string;
  studentUniversity: string;
  courseTitle: string;
  courseCode: string;
  teacherName: string;
  teacherDesignation: string;
  teacherDepartment: string;
  teacherUniversity: string;
  submissionDate: string;
  type: "assignment" | "lab-report" | "project-report";
  // Assignment
  assignmentTitle?: string;
  assignmentNumber?: string;
  // Lab Report
  experimentName?: string;
  experimentNumber?: string;
  experimentDate?: string;
  labPartnerNames?: string;
  // Project Report
  projectTitle?: string;
  groupMembers?: string[];
  projectDurationStart?: string;
  projectDurationEnd?: string;
  supervisor?: string;
  coSupervisor?: string;
}

export async function generateCoverPdf(data: CoverPageData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 50;
  let y = page.getHeight() - 80;

  // Title
  page.drawText("Cover Page", {
    x: margin,
    y,
    size: 24,
    font: fontBold,
    color: rgb(0.11, 0.23, 0.54),
  });
  y -= 40;

  // University/Platform name
  page.drawText("CoverPage — Academic Document Platform", {
    x: margin,
    y,
    size: 10,
    font: font,
    color: rgb(0.29, 0.51, 0.96),
  });
  y -= 30;

  // Type-specific title
  const typeTitle =
    data.type === "assignment"
      ? "Assignment"
      : data.type === "lab-report"
        ? "Lab Report"
        : "Project Report";
  page.drawText(`${typeTitle} Cover`, {
    x: margin,
    y,
    size: 14,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 25;

  // Student Info
  page.drawText("Student Information", {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 18;

  page.drawText(`Name: ${data.studentName}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`ID: ${data.studentId}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`Department: ${data.department}`, { x: margin, y, size: 10, font });
  y -= 16;
  page.drawText(`University: ${data.studentUniversity || "Daffodil International University"}`, {
    x: margin,
    y,
    size: 10,
    font,
  });
  y -= 16;
  page.drawText(`Section: ${data.section} | Semester: ${data.semester}${data.batch ? ` | Batch: ${data.batch}` : ""}`, {
    x: margin,
    y,
    size: 10,
    font,
  });
  y -= 25;

  // Course & Teacher
  page.drawText("Course & Teacher", {
    x: margin,
    y,
    size: 12,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 18;

  page.drawText(`Course: ${data.courseTitle} (${data.courseCode})`, {
    x: margin,
    y,
    size: 10,
    font,
  });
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
  page.drawText(`Submission Date: ${data.submissionDate}`, {
    x: margin,
    y,
    size: 10,
    font,
  });
  y -= 25;

  // Type-specific fields
  if (data.type === "assignment" && data.assignmentTitle && data.assignmentNumber) {
    page.drawText("Assignment Details", {
      x: margin,
      y,
      size: 12,
      font: fontBold,
      color: rgb(0.06, 0.09, 0.16),
    });
    y -= 18;
    page.drawText(`Title: ${data.assignmentTitle}`, { x: margin, y, size: 10, font });
    y -= 16;
    page.drawText(`Number: ${data.assignmentNumber}`, { x: margin, y, size: 10, font });
    y -= 25;
  }

  if (data.type === "lab-report") {
    page.drawText("Experiment Details", {
      x: margin,
      y,
      size: 12,
      font: fontBold,
      color: rgb(0.06, 0.09, 0.16),
    });
    y -= 18;
    if (data.experimentName)
      page.drawText(`Name: ${data.experimentName}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.experimentNumber)
      page.drawText(`Number: ${data.experimentNumber}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.experimentDate)
      page.drawText(`Date: ${data.experimentDate}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.labPartnerNames)
      page.drawText(`Partners: ${data.labPartnerNames}`, { x: margin, y, size: 10, font });
    y -= 25;
  }

  if (data.type === "project-report") {
    page.drawText("Project Details", {
      x: margin,
      y,
      size: 12,
      font: fontBold,
      color: rgb(0.06, 0.09, 0.16),
    });
    y -= 18;
    if (data.projectTitle)
      page.drawText(`Title: ${data.projectTitle}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.groupMembers?.length)
      page.drawText(`Members: ${data.groupMembers.join(", ")}`, {
        x: margin,
        y,
        size: 10,
        font,
      });
    y -= 16;
    if (data.projectDurationStart && data.projectDurationEnd)
      page.drawText(`Duration: ${data.projectDurationStart} — ${data.projectDurationEnd}`, {
        x: margin,
        y,
        size: 10,
        font,
      });
    y -= 16;
    if (data.supervisor)
      page.drawText(`Supervisor: ${data.supervisor}`, { x: margin, y, size: 10, font });
    y -= 16;
    if (data.coSupervisor)
      page.drawText(`Co-Supervisor: ${data.coSupervisor}`, { x: margin, y, size: 10, font });
    y -= 25;
  }

  return pdfDoc.save();
}
