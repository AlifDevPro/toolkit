"use server";

import connectDB from "@/lib/mongodb";
import GenerationStats from "@/models/GenerationStats.model";
import { z } from "zod";

const logSchema = z.object({
  type: z.enum(["assignment", "lab-report", "final-lab-report"]),
  department: z.string(),
  teacherName: z.string(),
  courseTitle: z.string(),
  courseCode: z.string(),
  semester: z.string(),
});

/** Increment daily generation count — one document per day, no unbounded growth. */
export async function logCoverPageGeneration(data: z.infer<typeof logSchema>) {
  try {
    const parsed = logSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: "Invalid data" };

    await connectDB();
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const departmentKey = parsed.data.department.replace(/[.$]/g, "_"); // safe for MongoDB keys

    await GenerationStats.updateOne(
      { date: today },
      {
        $inc: {
          count: 1,
          [`byType.${parsed.data.type}`]: 1,
          [`byDepartment.${departmentKey}`]: 1,
        },
      },
      { upsert: true }
    );
    return { success: true };
  } catch {
    return { success: false, error: "Failed to log" };
  }
}
