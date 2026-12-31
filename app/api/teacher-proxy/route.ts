import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Teacher from "@/models/Teacher.model";

interface ParsedTeacher {
  teacherApiId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
}

/** Extract designation (title) from full name. Order matters: try longer patterns first. */
function extractDesignationAndName(fullName: string): { designation: string; name: string } {
  const trimmed = fullName.replace(/\s+/g, " ").trim();
  const patterns = [
    /^(Professor\s+Dr\.?\s+)/i,
    /^(Associate\s+Professor\s+)/i,
    /^(Assistant\s+Professor\s+)/i,
    /^(Professor\s+)/i,
    /^(Mr\.?\s+)/i,
    /^(Mrs\.?\s+)/i,
    /^(Ms\.?\s+)/i,
    /^(Dr\.?\s+)/i,
    /^(Md\.?\s+)/i,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match) {
      const designation = match[0].trim();
      const name = trimmed.slice(match[0].length).trim();
      return { designation, name: name || trimmed };
    }
  }
  return { designation: "", name: trimmed };
}

/** Parse faculty HTML: <ul id="country-list"><a href="..."><li>Name &nbsp; (dept)<img...></li></a>...</ul> */
function parseFacultyHtml(html: string): ParsedTeacher[] {
  const teachers: ParsedTeacher[] = [];
  const linkRegex = /<a\s+href="([^"]+)"[^>]*>\s*<li>\s*([^<]+)/gi;
  let m;
  while ((m = linkRegex.exec(html)) !== null) {
    const href = m[1].trim();
    const rawText = m[2].trim();
    const deptMatch = rawText.match(/\s*\(([^)]+)\)\s*$/);
    const department = deptMatch ? deptMatch[1].trim().toUpperCase() : "";
    const namePart = deptMatch ? rawText.substring(0, deptMatch.index) : rawText;
    const fullName = namePart.replace(/\s*&nbsp;*\s*/g, " ").trim();
    const { designation, name } = extractDesignationAndName(fullName);
    const idMatch = href.match(/\/([^/]+)\.html?$/i);
    const teacherApiId = idMatch ? idMatch[1] : href;
    if (name || fullName) {
      teachers.push({
        teacherApiId,
        name: name || fullName,
        designation,
        department,
        email: "",
        phone: "",
      });
    }
  }
  return dedupeTeachers(teachers);
}

function teacherCacheKey(teacher: { teacherApiId: string; department?: string }): string {
  return `${(teacher.department ?? "").toLowerCase()}:${teacher.teacherApiId}`;
}

function dedupeTeachers<T extends { teacherApiId: string; department?: string }>(teachers: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const teacher of teachers) {
    const key = teacherCacheKey(teacher);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(teacher);
  }
  return unique;
}

async function cacheTeachers(teachers: ParsedTeacher[]) {
  if (teachers.length === 0) return;

  try {
    const collection = Teacher.collection;
    const indexes = await collection.indexes();
    if (indexes.some((index) => index.name === "teacherApiId_1" && index.unique)) {
      await collection.dropIndex("teacherApiId_1");
    }
    await Teacher.syncIndexes();
  } catch {
    // Continue caching even if index migration fails.
  }

  await Teacher.bulkWrite(
    teachers.map((teacher) => ({
      updateOne: {
        filter: { teacherApiId: teacher.teacherApiId, department: teacher.department ?? "" },
        update: {
          $set: {
            teacherApiId: teacher.teacherApiId,
            name: teacher.name,
            designation: teacher.designation ?? "",
            department: teacher.department ?? "",
            email: teacher.email ?? "",
            phone: teacher.phone ?? "",
            cachedAt: new Date(),
          },
        },
        upsert: true,
      },
    }))
  );
}

// Demo teachers for when no external API or empty results
const DEMO_TEACHERS = [
  { teacherApiId: "demo-1", name: "Dr. Ahmed Hassan", designation: "Professor", department: "CSE" },
  { teacherApiId: "demo-2", name: "Dr. Fatima Khan", designation: "Associate Professor", department: "ECE" },
  { teacherApiId: "demo-3", name: "Dr. Mohammad Rahman", designation: "Assistant Professor", department: "CSE" },
  { teacherApiId: "demo-4", name: "Dr. Sultana Begum", designation: "Professor", department: "BBA" },
  { teacherApiId: "demo-5", name: "Dr. Karim Hossain", designation: "Lecturer", department: "EEE" },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query || query.trim().length < 1) {
    return NextResponse.json({ teachers: [] });
  }

  const searchQuery = query.trim();

  try {
    await connectDB();

    const mapTeacher = (t: {
      teacherApiId: string;
      name: string;
      designation?: string;
      department?: string;
      email?: string;
      phone?: string;
    }) => ({
      teacherApiId: t.teacherApiId,
      name: t.name,
      designation: t.designation || "",
      department: t.department || "",
      email: t.email || "",
      phone: t.phone || "",
    });

    // 1. Prefer the live faculty search so department variants of the same slug are all returned.
    const apiUrl = process.env.TEACHER_API_BASE_URL;
    if (apiUrl && !apiUrl.includes("yourteachersource")) {
      try {
        const formData = new FormData();
        formData.append("keyword", searchQuery);

        const res = await fetch(apiUrl, {
          method: "POST",
          body: formData,
          next: { revalidate: 3600 },
        });
        const html = await res.text();
        const teachers = parseFacultyHtml(html);
        if (teachers.length > 0) {
          await cacheTeachers(teachers).catch(() => {});
          return NextResponse.json({ teachers: teachers.map(mapTeacher) });
        }
      } catch {
        // Fall through to cache
      }
    }

    // 2. Search MongoDB cache if the live search is unavailable
    const cached = await Teacher.find({
      name: { $regex: searchQuery, $options: "i" },
    })
      .limit(10)
      .lean();

    if (cached.length > 0) {
      return NextResponse.json({
        teachers: dedupeTeachers(cached).map(mapTeacher),
      });
    }

    // 3. Return demo teachers matching search
    const filtered = DEMO_TEACHERS.filter(
      (t) =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.department.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return NextResponse.json({
      teachers: filtered.length > 0 ? filtered : DEMO_TEACHERS.slice(0, 5),
    });
  } catch {
    return NextResponse.json({ teachers: DEMO_TEACHERS });
  }
}
