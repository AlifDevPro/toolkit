export interface CatalogCourseFields {
  section: string;
  term: string;
  termLabel: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  faculty: string;
  semester: string;
  credit: string;
  prerequisite: string;
}

export function normalizeSection(value: string): string {
  const match = value.toUpperCase().match(/(\d{1,3})/);
  return match?.[1] ?? value.replace(/batch[-\s]*/i, "").trim();
}

export function normalizeTerm(value: string): string {
  const compact = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const labeled = compact.match(/l(\d+)t(\d+)/);
  if (labeled) return `l${labeled[1]}t${labeled[2]}`;
  const digits = compact.match(/(\d+)(\d+)/);
  if (compact.startsWith("l") && digits) return `l${digits[1]}t${digits[2]}`;
  return compact;
}

export function formatTermLabel(term: string, fallback = ""): string {
  const match = term.toLowerCase().match(/^l(\d+)t(\d+)$/);
  if (!match) return fallback || term;
  return `L-${match[1]}, T-${match[2]}`;
}

export function buildCourseSearchKey(course: Pick<CatalogCourseFields, "section" | "term" | "courseCode" | "courseTitle" | "department" | "semester">): string {
  return [
    course.courseCode,
    course.courseTitle,
    course.section,
    `batch${course.section}`,
    course.term,
    course.department,
    course.semester,
  ]
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function courseOfferingKey(course: Pick<CatalogCourseFields, "courseCode" | "section" | "semester">): string {
  return `${course.courseCode.toUpperCase()}::${course.section}::${course.semester}`.trim();
}

export function courseDraftKey(
  course: Pick<CatalogCourseFields, "courseCode" | "section" | "term" | "semester">
): string {
  return `${course.courseCode.toUpperCase()}::${course.section}::${course.term}::${course.semester}`.trim();
}

export function dedupeCatalogCourses(courses: CatalogCourseFields[]): CatalogCourseFields[] {
  const byKey = new Map<string, CatalogCourseFields>();

  for (const course of courses) {
    const key = courseDraftKey(course);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, course);
      continue;
    }

    const existingScore = existing.courseTitle.length + (existing.credit ? 2 : 0) + (existing.prerequisite ? 1 : 0);
    const nextScore = course.courseTitle.length + (course.credit ? 2 : 0) + (course.prerequisite ? 1 : 0);
    if (nextScore > existingScore) {
      byKey.set(key, course);
    }
  }

  return Array.from(byKey.values());
}
