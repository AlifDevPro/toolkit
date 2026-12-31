import { ReactNode } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f5f5f7]">
      <AdminSidebar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
