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
  type: "assignment" | "lab-report" | "final-lab-report";
  assignmentTitle?: string;
  assignmentNumber?: string;
  experimentName?: string;
  experimentNumber?: string;
  experimentDate?: string;
  labPartnerNames?: string;
  projectTitle?: string;
  groupMembers?: string[];
  projectDurationStart?: string;
  projectDurationEnd?: string;
  supervisor?: string;
  coSupervisor?: string;
}
