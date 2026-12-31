"use server";

import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import StudentProfile from "@/models/StudentProfile.model";
import { z } from "zod";
import mongoose from "mongoose";

const profileSchema = z.object({
  studentName: z.string().min(1),
  studentId: z.string().min(1),
  department: z.string().min(1),
  section: z.string().min(1),
  semester: z.string().min(1),
  batch: z.string().optional().default(""),
  currentCourses: z.array(z.object({ courseTitle: z.string(), courseCode: z.string() })).optional(),
});

export async function saveStudentProfile(data: z.infer<typeof profileSchema>) {
  try {
    const parsed = profileSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: "Invalid profile data" };

    const session = await auth();
    await connectDB();

    let userId: mongoose.Types.ObjectId | null = null;
    if (session?.user?.email) {
      const User = (await import("@/models/User.model")).default;
      const user = await User.findOne({ email: session.user.email }).select("_id").lean();
      userId = (user?._id as mongoose.Types.ObjectId | undefined) ?? null;
    }

    const existing = await StudentProfile.findOne({ studentId: parsed.data.studentId }).sort({ lastUsed: -1 });
    if (existing) {
      existing.studentName = parsed.data.studentName;
      existing.department = parsed.data.department;
      existing.section = parsed.data.section;
      existing.semester = parsed.data.semester;
      existing.batch = parsed.data.batch || existing.batch || "—";
      existing.currentCourses = parsed.data.currentCourses ?? existing.currentCourses;
      existing.lastUsed = new Date();
      if (userId && !existing.userId) existing.userId = userId;
      await existing.save();
      return { success: true };
    }

    await StudentProfile.create({
      userId,
      studentName: parsed.data.studentName,
      studentId: parsed.data.studentId,
      department: parsed.data.department,
      section: parsed.data.section,
      semester: parsed.data.semester,
      batch: parsed.data.batch || "—",
      currentCourses: parsed.data.currentCourses ?? [],
      lastUsed: new Date(),
    });
    return { success: true };
  } catch {
    return { success: false, error: "Failed to save profile" };
  }
}

export async function deleteStudentProfile(studentId: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { success: true };

    await connectDB();
    const User = (await import("@/models/User.model")).default;
    const user = await User.findOne({ email: session.user.email }).select("_id").lean();
    if (!user?._id) return { success: true };

    await StudentProfile.deleteOne({ userId: user._id, studentId });
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete profile" };
  }
}

export async function clearAllStudentProfiles() {
  try {
    const session = await auth();
    if (!session?.user?.email) return { success: true };

    await connectDB();
    const User = (await import("@/models/User.model")).default;
    const user = await User.findOne({ email: session.user.email }).select("_id").lean();
    if (!user?._id) return { success: true };

    await StudentProfile.deleteMany({ userId: user._id });
    return { success: true };
  } catch {
    return { success: false, error: "Failed to clear profiles" };
  }
}

export async function getStudentProfiles() {
  try {
    const session = await auth();
    if (!session?.user?.email) return { success: true, data: [] };

    await connectDB();
    const User = (await import("@/models/User.model")).default;
    const user = await User.findOne({ email: session.user.email }).select("_id").lean();
    if (!user?._id) return { success: true, data: [] };

    const profiles = await StudentProfile.find({ userId: user._id })
      .sort({ lastUsed: -1 })
      .limit(5)
      .lean();

    const data = profiles.map((p) => ({
      studentId: p.studentId,
      studentName: p.studentName,
      department: p.department,
      section: p.section,
      semester: p.semester,
      batch: p.batch,
      lastUsed: p.lastUsed.toISOString(),
    }));
    return { success: true, data };
  } catch {
    return { success: false, data: [], error: "Failed to fetch profiles" };
  }
}
