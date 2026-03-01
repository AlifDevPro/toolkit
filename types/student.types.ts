export interface StudentProfile {
  studentName: string;
  studentId: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  currentCourses: { courseTitle: string; courseCode: string }[];
}
