import { format } from "date-fns";
import type { AdminActivityReport } from "@/actions/admin.actions";

function typeLabel(type: string): string {
  if (type === "lab-report") return "Lab report";
  if (type === "final-lab-report") return "Final lab report";
  if (type === "assignment") return "Assignment";
  return type;
}

export default function ActivityReport({ report }: { report: AdminActivityReport }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-[18px] bg-white p-6">
          <p className="text-sm text-[#6e6e73]">Students tracked</p>
          <p className="mt-1 text-2xl font-semibold text-[#1d1d1f]">{report.uniqueStudents}</p>
        </div>
        <div className="rounded-[18px] bg-white p-6">
          <p className="text-sm text-[#6e6e73]">Most active department</p>
          <p className="mt-1 text-2xl font-semibold text-[#1d1d1f]">{report.topDepartment}</p>
          <p className="mt-1 text-sm text-[#6e6e73]">{report.topDepartmentCount} cover pages</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RankCard title="Generations by department" rows={report.byDepartment} />
        <RankCard
          title="Generations by cover type"
          rows={report.byType.map((row) => ({ name: typeLabel(row.name), count: row.count }))}
        />
      </div>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-[#1d1d1f]">Top students</h2>
        <StudentTable students={report.topStudents} emptyLabel="No student generations yet." />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-[#1d1d1f]">Recent activity</h2>
        <div className="overflow-hidden rounded-[18px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/5 text-[#6e6e73]">
              <tr>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Course</th>
                <th className="px-4 py-3 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {report.recentActivity.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#6e6e73]">
                    No activity yet. New generations will appear here.
                  </td>
                </tr>
              ) : (
                report.recentActivity.map((event) => (
                  <tr key={event.id} className="border-t border-black/5">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#1d1d1f]">{event.studentName}</p>
                      <p className="font-mono text-xs text-[#6e6e73]">
                        {event.studentId}
                        {event.section ? ` • Sec ${event.section}` : ""}
                        {event.department ? ` • ${event.department}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#1d1d1f]">{typeLabel(event.type)}</td>
                    <td className="hidden px-4 py-3 text-[#6e6e73] md:table-cell">
                      {event.courseCode} {event.courseTitle}
                    </td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {format(new Date(event.createdAt), "dd MMM, HH:mm")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-[#1d1d1f]">All saved students</h2>
        <StudentTable students={report.students} emptyLabel="No students saved yet." />
      </section>
    </div>
  );
}

function RankCard({ title, rows }: { title: string; rows: { name: string; count: number }[] }) {
  const max = rows[0]?.count ?? 0;
  return (
    <div className="rounded-[18px] bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-[#1d1d1f]">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-[#6e6e73]">No data yet.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.name}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-[#1d1d1f]">{row.name}</span>
                <span className="text-[#6e6e73]">{row.count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#f5f5f7]">
                <div
                  className="h-full rounded-full bg-[#0071e3]"
                  style={{ width: `${max ? Math.max(8, (row.count / max) * 100) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StudentTable({
  students,
  emptyLabel,
}: {
  students: AdminActivityReport["students"];
  emptyLabel: string;
}) {
  return (
    <div className="overflow-hidden rounded-[18px] bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-black/5 text-[#6e6e73]">
          <tr>
            <th className="px-4 py-3 font-medium">Student</th>
            <th className="px-4 py-3 font-medium">ID</th>
            <th className="hidden px-4 py-3 font-medium sm:table-cell">Section</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">Department</th>
            <th className="px-4 py-3 font-medium">Generated</th>
            <th className="hidden px-4 py-3 font-medium lg:table-cell">Last active</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-[#6e6e73]">
                {emptyLabel}
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.studentId} className="border-t border-black/5">
                <td className="px-4 py-3 font-medium text-[#1d1d1f]">{student.studentName}</td>
                <td className="px-4 py-3 font-mono text-[#1d1d1f]">{student.studentId}</td>
                <td className="hidden px-4 py-3 text-[#6e6e73] sm:table-cell">{student.section || "—"}</td>
                <td className="hidden px-4 py-3 text-[#6e6e73] md:table-cell">{student.department || "—"}</td>
                <td className="px-4 py-3 text-[#1d1d1f]">{student.generations}</td>
                <td className="hidden px-4 py-3 text-[#6e6e73] lg:table-cell">
                  {format(new Date(student.lastActive), "dd MMM yyyy")}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
