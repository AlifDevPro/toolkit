"use server";

import connectDB from "@/lib/mongodb";
import GenerationLog from "@/models/GenerationLog.model";
import GenerationStats from "@/models/GenerationStats.model";
import StudentProfile from "@/models/StudentProfile.model";
import { z } from "zod";

const logSchema = z.object({
  type: z.enum(["assignment", "lab-report", "final-lab-report"]),
  department: z.string(),
  teacherName: z.string(),
  courseTitle: z.string(),
  courseCode: z.string(),
  semester: z.string(),
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  section: z.string().optional().default(""),
  batch: z.string().optional().default(""),
  university: z.string().optional().default(""),
});

async function upsertStudentRecord(data: z.infer<typeof logSchema>) {
  const existing = await StudentProfile.findOne({ studentId: data.studentId }).sort({ lastUsed: -1 });
  if (existing) {
    existing.studentName = data.studentName;
    existing.department = data.department || existing.department;
    existing.section = data.section || existing.section;
    existing.semester = data.semester || existing.semester;
    existing.batch = data.batch || existing.batch;
    existing.lastUsed = new Date();
    if (data.courseCode || data.courseTitle) {
      const alreadySaved = existing.currentCourses.some(
        (course: { courseCode: string; courseTitle: string }) =>
          course.courseCode === data.courseCode && course.courseTitle === data.courseTitle
      );
      if (!alreadySaved) {
        existing.currentCourses.push({ courseTitle: data.courseTitle, courseCode: data.courseCode });
      }
    }
    await existing.save();
    return;
  }

  await StudentProfile.create({
    userId: null,
    studentName: data.studentName,
    studentId: data.studentId,
    department: data.department || "Unknown",
    section: data.section || "—",
    semester: data.semester || "—",
    batch: data.batch || "—",
    currentCourses: data.courseCode || data.courseTitle
      ? [{ courseTitle: data.courseTitle, courseCode: data.courseCode }]
      : [],
    lastUsed: new Date(),
  });
}

/** Log one generation event, keep daily totals, and save the student if new. */
export async function logCoverPageGeneration(data: z.infer<typeof logSchema>) {
  try {
    const parsed = logSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: "Invalid data" };

    await connectDB();
    const today = new Date().toISOString().slice(0, 10);
    const departmentKey = parsed.data.department.replace(/[.$]/g, "_");

    await Promise.all([
      GenerationStats.updateOne(
        { date: today },
        {
          $inc: {
            count: 1,
            [`byType.${parsed.data.type}`]: 1,
            [`byDepartment.${departmentKey}`]: 1,
          },
        },
        { upsert: true }
      ),
      GenerationLog.create({
        studentId: parsed.data.studentId,
        studentName: parsed.data.studentName,
        department: parsed.data.department,
        section: parsed.data.section ?? "",
        semester: parsed.data.semester,
        batch: parsed.data.batch ?? "",
        university: parsed.data.university ?? "",
        type: parsed.data.type,
        courseTitle: parsed.data.courseTitle,
        courseCode: parsed.data.courseCode,
        teacherName: parsed.data.teacherName,
      }),
      upsertStudentRecord(parsed.data),
    ]);

    return { success: true };
  } catch {
    return { success: false, error: "Failed to log" };
  }
}
