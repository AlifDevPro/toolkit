export type CoverPageType = "assignment" | "lab-report" | "project-report";

export interface CoverPageData {
  type: CoverPageType;
  department: string;
  teacherName: string;
  courseTitle: string;
  courseCode: string;
  semester: string;
}
