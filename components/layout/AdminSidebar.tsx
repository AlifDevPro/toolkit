import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

export default function AdminSidebar() {
  return (
    <aside className="w-64 border-r border-border bg-[var(--surface)] p-4">
      <Link href="/admin" className="flex items-center gap-2 rounded-lg px-4 py-2 font-medium hover:bg-primary/10">
        <LayoutDashboard className="size-5" />
        Dashboard
      </Link>
    </aside>
  );
}
