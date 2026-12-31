"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import {
  buildCourseSearchKey,
  courseDraftKey,
  formatTermLabel,
  normalizeSection,
  normalizeTerm,
} from "@/lib/courseCatalog";
import CatalogCourse from "@/models/CatalogCourse.model";

const courseSchema = z.object({
  section: z.string().max(16).optional().default(""),
  term: z.string().max(16).optional().default(""),
  termLabel: z.string().max(32).optional().default(""),
  courseCode: z.string().min(2).max(16),
  courseTitle: z.string().min(2).max(200),
  department: z.string().max(160).optional().default(""),
  faculty: z.string().max(160).optional().default(""),
  semester: z.string().max(80).optional().default(""),
  credit: z.string().max(8).optional().default(""),
  prerequisite: z.string().max(32).optional().default(""),
});

const saveSchema = z.object({
  sourceFileName: z.string().max(200).optional().default(""),
  courses: z.array(courseSchema).min(1).max(500),
});

export interface CatalogCourseRecord {
  id: string;
  section: string;
  term: string;
  termLabel: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  semester: string;
  credit: string;
  prerequisite: string;
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    return null;
  }
  return session;
}

async function ensureCatalogIndexes() {
  const collection = CatalogCourse.collection;
  const indexes = await collection.indexes();
  const legacyUnique = indexes.find((index) => index.name === "courseCode_1" && index.unique);
  if (legacyUnique) {
    await collection.dropIndex("courseCode_1");
  }
  await CatalogCourse.syncIndexes();
}

function toRecord(course: {
  _id: { toString(): string };
  section?: string;
  term?: string;
  termLabel?: string;
  courseCode: string;
  courseTitle: string;
  department?: string;
  semester?: string;
  credit?: string;
  prerequisite?: string;
}): CatalogCourseRecord {
  return {
    id: course._id.toString(),
    section: course.section ?? "",
    term: course.term ?? "",
    termLabel: course.termLabel ?? "",
    courseCode: course.courseCode,
    courseTitle: course.courseTitle,
    department: course.department ?? "",
    semester: course.semester ?? "",
    credit: course.credit ?? "",
    prerequisite: course.prerequisite ?? "",
  };
}

export async function saveCatalogCourses(
  input: z.infer<typeof saveSchema>
): Promise<{ success: boolean; data?: { upserted: number }; error?: string }> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid course data" };
  }

  const session = await requireAdmin();
  if (!session) return { success: false, error: "Admin access required" };

  try {
    await connectDB();
    await ensureCatalogIndexes();

    const uniqueCourses = new Map<string, (typeof parsed.data.courses)[number]>();
    for (const course of parsed.data.courses) {
      uniqueCourses.set(
        courseDraftKey({
          courseCode: course.courseCode,
          section: normalizeSection(course.section ?? ""),
          term: normalizeTerm(course.term || course.termLabel || ""),
          semester: course.semester ?? "",
        }),
        course
      );
    }

    const ops = Array.from(uniqueCourses.values()).map((course) => {
      const section = normalizeSection(course.section ?? "");
      const term = normalizeTerm(course.term || course.termLabel || "");
      const termLabel = course.termLabel?.trim() || formatTermLabel(term);
      const courseCode = course.courseCode.toUpperCase();
      const courseTitle = course.courseTitle.trim();
      const semester = course.semester ?? "";

      return {
        updateOne: {
          filter: { courseCode, section, semester },
          update: {
            $set: {
              section,
              term,
              termLabel,
              courseCode,
              courseTitle,
              department: course.department ?? "",
              faculty: course.faculty ?? "",
              semester,
              credit: course.credit ?? "",
              prerequisite: course.prerequisite ?? "",
              searchKey: buildCourseSearchKey({
                section,
                term,
                courseCode,
                courseTitle,
                department: course.department ?? "",
                semester,
              }),
              sourceFileName: parsed.data.sourceFileName,
            },
          },
          upsert: true,
        },
      };
    });

    await CatalogCourse.bulkWrite(ops);
    return {
      success: true,
      data: { upserted: ops.length },
    };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function getCatalogCourses(): Promise<{
  success: boolean;
  data: CatalogCourseRecord[];
  error?: string;
}> {
  const session = await requireAdmin();
  if (!session) return { success: false, data: [], error: "Admin access required" };

  try {
    await connectDB();
    await ensureCatalogIndexes();
    const courses = await CatalogCourse.find({})
      .sort({ section: 1, courseCode: 1 })
      .select("section term termLabel courseCode courseTitle department semester credit prerequisite")
      .lean();

    return {
      success: true,
      data: courses.map((course) => toRecord(course)),
    };
  } catch (err) {
    return { success: false, data: [], error: String(err) };
  }
}

export async function deleteCatalogCourse(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const parsed = z.string().min(8).max(32).safeParse(id);
  if (!parsed.success) return { success: false, error: "Invalid course id" };

  const session = await requireAdmin();
  if (!session) return { success: false, error: "Admin access required" };

  try {
    await connectDB();
    await CatalogCourse.deleteOne({ _id: parsed.data });
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function clearCatalogCourses(): Promise<{ success: boolean; error?: string }> {
  const session = await requireAdmin();
  if (!session) return { success: false, error: "Admin access required" };

  try {
    await connectDB();
    await CatalogCourse.deleteMany({});
    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}
