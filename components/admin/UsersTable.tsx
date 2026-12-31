import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import type { AdminUserRow } from "@/actions/admin.actions";

const PAGE_SIZE = 10;

export default function UsersTable({
  users,
  total,
  page,
  search,
}: {
  users: AdminUserRow[];
  total: number;
  page: number;
  search: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const query = search ? `&search=${encodeURIComponent(search)}` : "";

  return (
    <div className="overflow-hidden rounded-[18px] bg-white">
      <table className="w-full">
        <thead className="border-b border-border bg-[var(--surface)]">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium">User</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                No users yet
              </td>
            </tr>
          ) : (
            users.map((u) => (
              <tr key={u._id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-8">
                      <AvatarImage src={u.image} alt={u.name} />
                      <AvatarFallback>{u.name?.[0] ?? "U"}</AvatarFallback>
                    </Avatar>
                    {u.name}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {format(new Date(u.createdAt), "MMM d, yyyy")}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      <div className="flex items-center justify-between px-4 py-2 text-sm text-muted-foreground">
        <p>Total: {total}</p>
        {totalPages > 1 ? (
          <div className="flex items-center gap-3">
            {currentPage > 1 ? (
              <Link href={`/admin?page=${currentPage - 1}${query}`} className="text-[#0071e3] hover:underline">
                Previous
              </Link>
            ) : (
              <span>Previous</span>
            )}
            <span>
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link href={`/admin?page=${currentPage + 1}${query}`} className="text-[#0071e3] hover:underline">
                Next
              </Link>
            ) : (
              <span>Next</span>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
