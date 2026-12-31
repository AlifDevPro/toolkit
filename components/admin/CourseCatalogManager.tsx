"use client";

import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { extractCourseOfferFromPdf } from "@/lib/extractCourseOfferPdf";
import type { CatalogCourseFields } from "@/lib/courseCatalog";
import {
  clearCatalogCourses,
  deleteCatalogCourse,
  getCatalogCourses,
  saveCatalogCourses,
  type CatalogCourseRecord,
} from "@/actions/course.actions";
import { FileUp, Loader2, Trash2 } from "lucide-react";

export default function CourseCatalogManager({
  initialCourses,
}: {
  initialCourses: CatalogCourseRecord[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [courses, setCourses] = useState(initialCourses);
  const [draft, setDraft] = useState<CatalogCourseFields[]>([]);
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const draftCount = draft.length;
  const savedCount = courses.length;

  const sortedDraft = useMemo(
    () =>
      [...draft].sort(
        (a, b) => a.section.localeCompare(b.section) || a.courseCode.localeCompare(b.courseCode)
      ),
    [draft]
  );

  const handleFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }

    setBusy(true);
    setError("");
    setDraft([]);
    setFileName(file.name);
    try {
      const parsed = await extractCourseOfferFromPdf(file, setStatus);
      if (parsed.courses.length === 0) {
        setError("No course codes and titles were found in this PDF.");
        setStatus("");
        return;
      }
      setDraft(parsed.courses);
      setStatus(`Found ${parsed.courses.length} courses. Review them, then save to the catalog.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read this PDF. Try a clearer file.");
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (draft.length === 0) return;
    setBusy(true);
    setError("");
    const result = await saveCatalogCourses({
      sourceFileName: fileName,
      courses: draft,
    });
    setBusy(false);
    if (!result.success) {
      setError(result.error ?? "Could not save courses.");
      return;
    }

    const refreshed = await getCatalogCourses();
    if (refreshed.success) {
      setCourses(refreshed.data);
    }
    setDraft([]);
    setStatus(`Saved ${result.data?.upserted ?? draftCount} courses to the catalog.`);
  };

  const handleDelete = async (id: string) => {
    const result = await deleteCatalogCourse(id);
    if (result.success) {
      setCourses((prev) => prev.filter((course) => course.id !== id));
    }
  };

  const handleClear = async () => {
    if (!confirm("Clear the entire course catalog? Students will no longer get suggestions.")) return;
    const result = await clearCatalogCourses();
    if (result.success) {
      setCourses([]);
      setStatus("Catalog cleared.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[18px] bg-white p-6 sm:p-8">
        <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Upload course offer PDF</h2>
        <p className="mt-2 text-[15px] text-[#6e6e73]">
          Upload a department course-offer PDF. OpenAI reads every batch table and stores section, term, code, and title for student search.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="mt-6 flex min-h-[160px] w-full flex-col items-center justify-center rounded-[18px] bg-[#f5f5f7] px-6 py-8 text-center transition-colors hover:bg-[#ececf0] disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-8 animate-spin text-[#0071e3]" /> : <FileUp className="size-8 text-[#0071e3]" />}
          <p className="mt-3 text-[17px] font-medium text-[#1d1d1f]">
            {busy ? "Reading PDF…" : "Drop or choose a course offer PDF"}
          </p>
          <p className="mt-1 text-[13px] text-[#6e6e73]">Digital or scanned PDFs are supported</p>
        </button>

        {status && <p className="mt-4 text-sm text-[#1d1d1f]">{status}</p>}
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {sortedDraft.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#1d1d1f]">{sortedDraft.length} courses ready to save</p>
              <Button onClick={() => void handleSave()} disabled={busy}>
                Save to catalog
              </Button>
            </div>
            <CourseTable courses={sortedDraft} />
          </div>
        )}
      </div>

      <div className="rounded-[18px] bg-white p-6 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">Saved catalog</h2>
            <p className="mt-1 text-sm text-[#6e6e73]">{savedCount} courses available for student search</p>
          </div>
          {savedCount > 0 && (
            <Button variant="outline" onClick={() => void handleClear()}>
              Clear catalog
            </Button>
          )}
        </div>
        {savedCount === 0 ? (
          <p className="text-sm text-[#6e6e73]">No courses saved yet.</p>
        ) : (
          <CourseTable courses={courses} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
}

function CourseTable({
  courses,
  onDelete,
}: {
  courses: Array<
    Pick<CatalogCourseRecord, "section" | "term" | "courseCode" | "courseTitle" | "department" | "credit"> & {
      id?: string;
    }
  >;
  onDelete?: (id: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-[14px] bg-[#f5f5f7]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-[#6e6e73]">
            <th className="px-4 py-3 font-medium">Section</th>
            <th className="px-4 py-3 font-medium">Term</th>
            <th className="px-4 py-3 font-medium">Code</th>
            <th className="px-4 py-3 font-medium">Course title</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">Credit</th>
            {onDelete && <th className="px-4 py-3 font-medium" />}
          </tr>
        </thead>
        <tbody>
          {courses.map((course, index) => (
            <tr
              key={course.id ?? `${course.courseCode}-${course.section}-${course.term}-${index}`}
              className="border-t border-black/5 bg-white"
            >
              <td className="px-4 py-3 text-[#1d1d1f]">{course.section || "—"}</td>
              <td className="px-4 py-3 font-mono text-[#1d1d1f]">{course.term || "—"}</td>
              <td className="px-4 py-3 font-mono text-[#1d1d1f]">{course.courseCode}</td>
              <td className="px-4 py-3 text-[#1d1d1f]">{course.courseTitle}</td>
              <td className="hidden px-4 py-3 text-[#6e6e73] md:table-cell">{course.credit || "—"}</td>
              {onDelete && (
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => course.id && onDelete(course.id)}
                    aria-label={`Delete ${course.courseCode}`}
                  >
                    <Trash2 className="size-4 text-red-600" />
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
