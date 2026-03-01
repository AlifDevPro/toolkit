import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  image?: string;
  createdAt: string;
}

export default function UsersTable({
  users,
  total,
}: {
  users: UserRow[];
  total: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-white overflow-hidden">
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
      <p className="px-4 py-2 text-sm text-muted-foreground">Total: {total}</p>
    </div>
  );
}
