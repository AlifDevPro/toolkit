export type CoverPageType = "assignment" | "lab-report" | "final-lab-report";

export interface CoverPageData {
  type: CoverPageType;
  department: string;
  teacherName: string;
  courseTitle: string;
  courseCode: string;
  semester: string;
}
