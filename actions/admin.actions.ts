"use server";

import connectDB from "@/lib/mongodb";
import User from "@/models/User.model";
import CoverPage from "@/models/CoverPage.model";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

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
    const [totalUsers, generatedToday, generatedThisWeek, generatedThisMonth] = await Promise.all([
      User.countDocuments(),
      CoverPage.countDocuments({ generatedAt: { $gte: startOfDay(now) } }),
      CoverPage.countDocuments({ generatedAt: { $gte: startOfWeek(now) } }),
      CoverPage.countDocuments({ generatedAt: { $gte: startOfMonth(now) } }),
    ]);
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
    const daily = await CoverPage.aggregate([
      { $match: { generatedAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$generatedAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    const byType = await CoverPage.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]);
    const byDepartment = await CoverPage.aggregate([{ $group: { _id: "$department", count: { $sum: 1 } } }]);
    return {
      success: true,
      data: {
        daily: daily.map((d) => ({ date: d._id, count: d.count })),
        byType: Object.fromEntries(byType.map((t) => [t._id, t.count])),
        byDepartment: Object.fromEntries(byDepartment.map((d) => [d._id, d.count])),
      },
    };
  } catch (err) {
    return { success: false, data: null, error: String(err) };
  }
}
