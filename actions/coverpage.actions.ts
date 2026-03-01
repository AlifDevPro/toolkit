"use server";

import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import CoverPage from "@/models/CoverPage.model";
import { z } from "zod";
import mongoose from "mongoose";

const logSchema = z.object({
  type: z.enum(["assignment", "lab-report", "project-report"]),
  department: z.string(),
  teacherName: z.string(),
  courseTitle: z.string(),
  courseCode: z.string(),
  semester: z.string(),
});

export async function logCoverPageGeneration(data: z.infer<typeof logSchema>) {
  try {
    const parsed = logSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: "Invalid data" };

    await connectDB();
    const session = await auth();
    let userId: mongoose.Types.ObjectId | null = null;
    if (session?.user?.email) {
      const User = (await import("@/models/User.model")).default;
      const user = await User.findOne({ email: session.user.email }).select("_id").lean();
      if (user?._id) userId = user._id as mongoose.Types.ObjectId;
    }

    await CoverPage.create({
      userId,
      type: parsed.data.type,
      department: parsed.data.department,
      teacherName: parsed.data.teacherName,
      courseTitle: parsed.data.courseTitle,
      courseCode: parsed.data.courseCode,
      semester: parsed.data.semester,
    });
    return { success: true };
  } catch {
    return { success: false, error: "Failed to log" };
  }
}
