"use server";

import connectDB from "@/lib/mongodb";
import User from "@/models/User.model";
import GenerationStats from "@/models/GenerationStats.model";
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

export async function getAdminUsers(
  page = 1,
  search = ""
): Promise<{ success: boolean; data: { users: unknown[]; total: number } | null; error?: string }> {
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
    return { success: true, data: { users, total } };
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
