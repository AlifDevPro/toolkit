import { z } from "zod";

export const studentProfileSchema = z.object({
  studentName: z.string().min(1, "Name is required"),
  studentId: z.string().min(1, "Student ID is required"),
  department: z.string().min(1, "Department is required"),
  section: z.string().min(1, "Section is required"),
  semester: z.string().min(1, "Semester is required"),
  batch: z.string().min(1, "Batch is required"),
  currentCourses: z.array(
    z.object({
      courseTitle: z.string(),
      courseCode: z.string(),
    })
  ).optional(),
});

export type StudentProfileInput = z.infer<typeof studentProfileSchema>;
