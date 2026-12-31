"use server";

import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import User from "@/models/User.model";
import GenerationLog from "@/models/GenerationLog.model";
import GenerationStats from "@/models/GenerationStats.model";
import StudentProfile from "@/models/StudentProfile.model";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

function toDateString(d: Date) {
  return d.toISOString().slice(0, 10);
}

export interface AdminStats {
  totalUsers: number;
  generatedToday: number;
  generatedThisWeek: number;
  generatedThisMonth: number;
}

export async function getAdminStats(): Promise<{ success: boolean; data: AdminStats | null; error?: string }> {
  if (!(await requireAdmin())) {
    return { success: false, data: null, error: "Admin access required" };
  }

  try {
    await connectDB();
    const now = new Date();
    const todayStr = toDateString(startOfDay(now));
    const weekStr = toDateString(startOfWeek(now));
    const monthStr = toDateString(startOfMonth(now));

    const [totalUsers, todayDoc, weekDocs, monthDocs] = await Promise.all([
      User.countDocuments(),
      GenerationStats.findOne({ date: todayStr }).select("count").lean(),
      GenerationStats.find({ date: { $gte: weekStr } }).select("count").lean(),
      GenerationStats.find({ date: { $gte: monthStr } }).select("count").lean(),
    ]);

    const generatedToday = todayDoc?.count ?? 0;
    const generatedThisWeek = weekDocs.reduce((s, d) => s + (d.count ?? 0), 0);
    const generatedThisMonth = monthDocs.reduce((s, d) => s + (d.count ?? 0), 0);

    return {
      success: true,
      data: { totalUsers, generatedToday, generatedThisWeek, generatedThisMonth },
    };
  } catch (err) {
    return { success: false, data: null, error: String(err) };
  }
}

export interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  image?: string;
  createdAt: string;
}

export async function getAdminUsers(
  page = 1,
  search = ""
): Promise<{ success: boolean; data: { users: AdminUserRow[]; total: number } | null; error?: string }> {
  if (!(await requireAdmin())) {
    return { success: false, data: null, error: "Admin access required" };
  }

  try {
    await connectDB();
    const limit = 10;
    const skip = (page - 1) * limit;
    const filter = search
      ? { $or: [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] }
      : {};
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    return {
      success: true,
      data: {
        users: users.map((user) => ({
          _id: String(user._id),
          name: user.name,
          email: user.email,
          image: user.image || undefined,
          createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString(),
        })),
        total,
      },
    };
  } catch (err) {
    return { success: false, data: null, error: String(err) };
  }
}

export async function getAdminChartData(): Promise<{
  success: boolean;
  data: { daily: { date: string; count: number }[]; byType: Record<string, number>; byDepartment: Record<string, number> } | null;
  error?: string;
}> {
  try {
    await connectDB();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const fromStr = toDateString(thirtyDaysAgo);

    const docs = await GenerationStats.find({ date: { $gte: fromStr } })
      .sort({ date: 1 })
      .lean();

    const daily = docs.map((d) => ({ date: d.date, count: d.count ?? 0 }));

    const byType: Record<string, number> = {};
    const byDepartment: Record<string, number> = {};
    for (const d of docs) {
      for (const [k, v] of Object.entries(d.byType ?? {})) {
        byType[k] = (byType[k] ?? 0) + (typeof v === "number" ? v : 0);
      }
      for (const [k, v] of Object.entries(d.byDepartment ?? {})) {
        byDepartment[k] = (byDepartment[k] ?? 0) + (typeof v === "number" ? v : 0);
      }
    }

    return {
      success: true,
      data: { daily, byType, byDepartment },
    };
  } catch (err) {
    return { success: false, data: null, error: String(err) };
  }
}

export interface AdminStudentActivity {
  studentId: string;
  studentName: string;
  department: string;
  section: string;
  semester: string;
  batch: string;
  generations: number;
  lastActive: string;
}

export interface AdminActivityEvent {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  section: string;
  type: string;
  courseCode: string;
  courseTitle: string;
  createdAt: string;
}

export interface AdminActivityReport {
  uniqueStudents: number;
  topDepartment: string;
  topDepartmentCount: number;
  byDepartment: { name: string; count: number }[];
  byType: { name: string; count: number }[];
  topStudents: AdminStudentActivity[];
  recentActivity: AdminActivityEvent[];
  students: AdminStudentActivity[];
}

async function requireAdmin() {
  const session = await auth();
  return Boolean(session?.user && (session.user as { role?: string }).role === "admin");
}

export async function getAdminActivityReport(): Promise<{
  success: boolean;
  data: AdminActivityReport | null;
  error?: string;
}> {
  if (!(await requireAdmin())) {
    return { success: false, data: null, error: "Admin access required" };
  }

  try {
    await connectDB();

    const [uniqueStudents, departmentRows, typeRows, studentRows, recentRows, profiles] = await Promise.all([
      GenerationLog.distinct("studentId").then((ids) => ids.length),
      GenerationLog.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      GenerationLog.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$type", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      GenerationLog.aggregate<{
        _id: string;
        studentName: string;
        department: string;
        section: string;
        semester: string;
        batch: string;
        generations: number;
        lastActive: Date;
      }>([
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$studentId",
            studentName: { $first: "$studentName" },
            department: { $first: "$department" },
            section: { $first: "$section" },
            semester: { $first: "$semester" },
            batch: { $first: "$batch" },
            generations: { $sum: 1 },
            lastActive: { $first: "$createdAt" },
          },
        },
        { $sort: { generations: -1, lastActive: -1 } },
      ]),
      GenerationLog.find({}).sort({ createdAt: -1 }).limit(25).lean(),
      StudentProfile.find({}).sort({ lastUsed: -1 }).lean(),
    ]);

    const activityByStudent = new Map(
      studentRows.map((row) => [
        row._id,
        {
          studentId: row._id,
          studentName: row.studentName,
          department: row.department,
          section: row.section,
          semester: row.semester,
          batch: row.batch,
          generations: row.generations,
          lastActive: row.lastActive.toISOString(),
        } satisfies AdminStudentActivity,
      ])
    );

    for (const profile of profiles) {
      if (activityByStudent.has(profile.studentId)) continue;
      activityByStudent.set(profile.studentId, {
        studentId: profile.studentId,
        studentName: profile.studentName,
        department: profile.department,
        section: profile.section,
        semester: profile.semester,
        batch: profile.batch,
        generations: 0,
        lastActive: (profile.lastUsed ?? profile.createdAt ?? new Date()).toISOString(),
      });
    }

    const students = Array.from(activityByStudent.values()).sort(
      (a, b) => b.generations - a.generations || b.lastActive.localeCompare(a.lastActive)
    );
    const byDepartment = departmentRows.map((row) => ({
      name: row._id || "Unknown",
      count: row.count,
    }));

    return {
      success: true,
      data: {
        uniqueStudents: Math.max(uniqueStudents, students.length),
        topDepartment: byDepartment[0]?.name ?? "—",
        topDepartmentCount: byDepartment[0]?.count ?? 0,
        byDepartment,
        byType: typeRows.map((row) => ({ name: row._id || "Unknown", count: row.count })),
        topStudents: students.slice(0, 10),
        recentActivity: recentRows.map((row) => ({
          id: String(row._id),
          studentId: row.studentId,
          studentName: row.studentName,
          department: row.department,
          section: row.section,
          type: row.type,
          courseCode: row.courseCode,
          courseTitle: row.courseTitle,
          createdAt: row.createdAt.toISOString(),
        })),
        students,
      },
    };
  } catch (err) {
    return { success: false, data: null, error: String(err) };
  }
}
