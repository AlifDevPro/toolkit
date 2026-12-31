import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAdminStats, getAdminUsers } from "@/actions/admin.actions";
import StatsCards from "@/components/admin/StatsCards";
import UsersTable from "@/components/admin/UsersTable";
import AiInsightsPanel from "@/components/admin/AiInsightsPanel";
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
  const [statsResult, usersResult] = await Promise.all([
    getAdminStats(),
    getAdminUsers(Number(page) || 1, search),
  ]);

  const stats = statsResult.success && statsResult.data ? statsResult.data : {
    totalUsers: 0,
    generatedToday: 0,
    generatedThisWeek: 0,
    generatedThisMonth: 0,
  };

  const usersData = usersResult.success && usersResult.data ? usersResult.data : { users: [], total: 0 };

  return (
    <div className="p-8">
      <h1 className="apple-headline mb-8 text-[40px]">Admin Dashboard</h1>
      <div className="space-y-8">
        <Link href="/admin/courses" className="inline-flex h-11 items-center rounded-full bg-[#0071e3] px-5 text-[15px] text-white hover:bg-[#0077ed]">
          Upload course catalog
        </Link>
        <StatsCards stats={stats} />
        <section>
          <h2 className="mb-4 text-xl font-semibold">Users</h2>
          <UsersTable users={usersData.users as { _id: string; name: string; email: string; image?: string; createdAt: string }[]} total={usersData.total} />
        </section>
        <section>
          <h2 className="mb-4 text-xl font-semibold">AI Insights</h2>
          <AiInsightsPanel />
        </section>
      </div>
    </div>
  );
}
