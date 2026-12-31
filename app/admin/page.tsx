import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAdminActivityReport, getAdminStats, getAdminUsers } from "@/actions/admin.actions";
import StatsCards from "@/components/admin/StatsCards";
import UsersTable from "@/components/admin/UsersTable";
import ActivityReport from "@/components/admin/ActivityReport";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "DIU Toolkit admin dashboard",
};

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    redirect("/");
  }

  const { page = "1", search = "" } = await searchParams;
  const [statsResult, usersResult, reportResult] = await Promise.all([
    getAdminStats(),
    getAdminUsers(Number(page) || 1, search),
    getAdminActivityReport(),
  ]);

  const stats = statsResult.success && statsResult.data ? statsResult.data : {
    totalUsers: 0,
    generatedToday: 0,
    generatedThisWeek: 0,
    generatedThisMonth: 0,
  };

  const usersData = usersResult.success && usersResult.data ? usersResult.data : { users: [], total: 0 };
  const report = reportResult.success && reportResult.data ? reportResult.data : {
    uniqueStudents: 0,
    topDepartment: "—",
    topDepartmentCount: 0,
    byDepartment: [],
    byType: [],
    topStudents: [],
    recentActivity: [],
    students: [],
  };

  return (
    <div className="p-8">
      <h1 className="apple-headline mb-8 text-[40px]">Admin Dashboard</h1>
      <div className="space-y-8">
        <Link href="/admin/courses" className="inline-flex h-11 items-center rounded-full bg-[#0071e3] px-5 text-[15px] text-white hover:bg-[#0077ed]">
          Upload course catalog
        </Link>
        <StatsCards stats={stats} />
        <ActivityReport report={report} />
        <section>
          <h2 className="mb-4 text-xl font-semibold">Signed-in users</h2>
          <UsersTable
            users={usersData.users}
            total={usersData.total}
            page={Number(page) || 1}
            search={search}
          />
        </section>
      </div>
    </div>
  );
}
