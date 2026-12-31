import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getCatalogCourses } from "@/actions/course.actions";
import CourseCatalogManager from "@/components/admin/CourseCatalogManager";

export const metadata: Metadata = {
  title: "Course Catalog",
  description: "Upload course offer PDFs and manage the DIU course catalog",
};

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    redirect("/");
  }

  const result = await getCatalogCourses();

  return (
    <div className="p-8">
      <h1 className="apple-headline mb-3 text-[40px]">Course catalog</h1>
      <p className="mb-8 max-w-2xl text-[17px] text-[#6e6e73]">
        Upload a course offer PDF to extract every batch section, term, course code, and title. Students can then search and autofill those courses.
      </p>
      <CourseCatalogManager initialCourses={result.data} />
    </div>
  );
}
