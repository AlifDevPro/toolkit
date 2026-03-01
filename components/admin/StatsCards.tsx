import { Users, FileText, Calendar } from "lucide-react";

interface AdminStats {
  totalUsers: number;
  generatedToday: number;
  generatedThisWeek: number;
  generatedThisMonth: number;
}

export default function StatsCards({ stats }: { stats: AdminStats }) {
  const cards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users },
    { label: "Generated Today", value: stats.generatedToday, icon: FileText },
    { label: "This Week", value: stats.generatedThisWeek, icon: Calendar },
    { label: "This Month", value: stats.generatedThisMonth, icon: FileText },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <card.icon className="size-10 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
