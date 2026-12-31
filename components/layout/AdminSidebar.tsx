import Link from "next/link";

export default function AdminSidebar() {
  return (
    <aside className="w-60 border-r border-black/[0.06] bg-[rgba(251,251,253,0.9)] p-5 backdrop-blur-xl">
      <Link href="/" className="mb-8 block text-[15px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
        DIU Toolkit
      </Link>
      <div className="space-y-2">
        <Link
          href="/admin"
          className="flex items-center rounded-xl bg-white px-4 py-2.5 text-[14px] text-[#1d1d1f]"
        >
          Dashboard
        </Link>
        <Link
          href="/admin/courses"
          className="flex items-center rounded-xl px-4 py-2.5 text-[14px] text-[#1d1d1f] hover:bg-white"
        >
          Course catalog
        </Link>
      </div>
    </aside>
  );
}
