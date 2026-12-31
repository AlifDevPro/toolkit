import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CatalogCourse from "@/models/CatalogCourse.model";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();

  if (query.length < 1) {
    return NextResponse.json({ courses: [] });
  }

  try {
    await connectDB();
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const compact = query.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const courses = await CatalogCourse.find({
      $or: [
        { courseCode: { $regex: escaped, $options: "i" } },
        { courseTitle: { $regex: escaped, $options: "i" } },
        { section: { $regex: escaped, $options: "i" } },
        { term: { $regex: escaped, $options: "i" } },
        { semester: { $regex: escaped, $options: "i" } },
        { searchKey: { $regex: compact || escaped, $options: "i" } },
      ],
    })
      .sort({ courseCode: 1, section: 1 })
      .limit(12)
      .select("section term termLabel courseCode courseTitle department semester")
      .lean();

    return NextResponse.json({
      courses: courses.map((course) => ({
        id: String(course._id),
        section: course.section ?? "",
        term: course.term ?? "",
        termLabel: course.termLabel ?? "",
        courseCode: course.courseCode,
        courseTitle: course.courseTitle,
        department: course.department ?? "",
        semester: course.semester ?? "",
      })),
    });
  } catch {
    return NextResponse.json({ courses: [] });
  }
}
