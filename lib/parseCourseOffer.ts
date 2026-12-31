export interface ParsedCatalogCourse {
  courseCode: string;
  courseTitle: string;
  department: string;
  faculty: string;
  semester: string;
  credit: string;
  prerequisite: string;
}

export interface ParsedCourseOffer {
  department: string;
  faculty: string;
  semester: string;
  courses: ParsedCatalogCourse[];
}

export interface PositionedToken {
  str: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
}

interface CourseMeta {
  department: string;
  faculty: string;
  semester: string;
}

interface HeaderColumns {
  codeX: number;
  prereqX: number;
  creditX: number;
}

const COURSE_CODE_RE = /^[A-Z]{2,4}\d{3}[A-Z]?$/;
const COURSE_CODE_FIND_RE = /\b([A-Z]{2,4})\s*(\d{3}[A-Z]?)\b/gi;
const NONE_RE = /^(none|null|nil|n\/a)$/i;
const EMPTY_CELL_RE = /^(-|—|–)$/;
const CREDIT_RE = /^\d+(?:\.\d+)?$/;
const SKIP_LINE_RE =
  /^(code|batch|total credits|pre-?requisite|credit|l-\d|faculty of|department of|course offer)\b/i;

function cleanSpaces(value: string): string {
  return value.replace(/[|]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeCourseCode(value: string): string | null {
  const match = cleanSpaces(value).toUpperCase().match(/^([A-Z]{2,4})\s*(\d{3}[A-Z]?)$/);
  if (!match) return null;
  return `${match[1]}${match[2]}`;
}

function isCourseCode(value: string): boolean {
  return COURSE_CODE_RE.test(value.toUpperCase()) || normalizeCourseCode(value) !== null;
}

function extractMeta(text: string): CourseMeta {
  const facultyMatch = text.match(/Faculty of ([^\n]+)/i);
  const departmentMatch = text.match(/Department of ([^\n]+)/i);
  const semesterMatch =
    text.match(/Course Offer for ([^\n]+)/i) ?? text.match(/\b((?:Spring|Summer|Fall|Autumn)[-\s]?\d{4})\b/i);

  return {
    faculty: facultyMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "",
    department: departmentMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "",
    semester: semesterMatch?.[1]?.replace(/\s+/g, " ").trim() ?? "",
  };
}

function titleLooksDirty(title: string): boolean {
  if (/\b(none|null|nil|n\/a)\b/i.test(title)) return true;
  COURSE_CODE_FIND_RE.lastIndex = 0;
  return COURSE_CODE_FIND_RE.test(title);
}

export function sanitizeCourseTitle(title: string): string {
  let cleaned = cleanSpaces(title);
  cleaned = cleaned.replace(/\b(none|null|nil|n\/a)\b/gi, " ");
  cleaned = cleaned.replace(/\b[A-Z]{2,4}\s*\d{3}[A-Z]?\b/gi, " ");
  cleaned = cleaned.replace(/\b\d+(?:\.\d+)?\s*$/g, " ");
  cleaned = cleaned.replace(/^[-:.,]+|[-:.,]+$/g, " ");
  return cleanSpaces(cleaned);
}

function isUsableTitle(title: string): boolean {
  if (title.length < 3) return false;
  if (/^(none|null|nil|n\/a|total credits|pre-?requisite|credit|code)$/i.test(title)) return false;
  if (!/[A-Za-z]/.test(title)) return false;
  return true;
}

function makeCourse(
  courseCode: string,
  courseTitle: string,
  meta: CourseMeta,
  credit = "",
  prerequisite = ""
): ParsedCatalogCourse | null {
  const title = sanitizeCourseTitle(courseTitle);
  if (!isUsableTitle(title)) return null;
  const prereqCode = normalizeCourseCode(prerequisite);
  return {
    courseCode,
    courseTitle: title,
    department: meta.department,
    faculty: meta.faculty,
    semester: meta.semester,
    credit: CREDIT_RE.test(credit) ? credit : "",
    prerequisite: prereqCode ?? (NONE_RE.test(prerequisite) ? prerequisite : ""),
  };
}

function titleScore(course: ParsedCatalogCourse): number {
  let score = course.courseTitle.length;
  if (titleLooksDirty(course.courseTitle)) score -= 80;
  if (course.credit) score += 4;
  if (course.prerequisite) score += 2;
  return score;
}

function mergeCourses(groups: ParsedCatalogCourse[][]): ParsedCatalogCourse[] {
  const byCode = new Map<string, ParsedCatalogCourse>();
  for (const group of groups) {
    for (const course of group) {
      const existing = byCode.get(course.courseCode);
      if (!existing || titleScore(course) > titleScore(existing)) {
        byCode.set(course.courseCode, course);
      }
    }
  }
  return Array.from(byCode.values()).sort((a, b) => a.courseCode.localeCompare(b.courseCode));
}

function tokenize(text: string): string[] {
  const normalized = text
    .replace(/[|]/g, " ")
    .replace(/[–—]/g, "-")
    .replace(/\r?\n/g, " \n ");
  const raw = normalized.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];

  for (let i = 0; i < raw.length; i++) {
    const current = raw[i];
    const next = raw[i + 1];
    if (next && /^[A-Za-z]{2,4}$/.test(current) && /^\d{3}[A-Za-z]?$/.test(next)) {
      tokens.push(`${current.toUpperCase()}${next.toUpperCase()}`);
      i += 1;
      continue;
    }
    tokens.push(current);
  }

  return tokens;
}

function nextContentToken(tokens: string[], index: number): string | undefined {
  for (let i = index + 1; i < tokens.length; i++) {
    if (tokens[i] !== "\n") return tokens[i];
  }
  return undefined;
}

function isTitleToken(token: string): boolean {
  if (token === "\n") return false;
  if (NONE_RE.test(token) || CREDIT_RE.test(token) || isCourseCode(token)) return false;
  if (/^(code|batch-?\d*|pre-?requisite|credit|total|credits)$/i.test(token)) return false;
  return /[A-Za-z]/.test(token);
}

function contentIndexAfter(tokens: string[], index: number): number {
  for (let i = index + 1; i < tokens.length; i++) {
    if (tokens[i] !== "\n") return i;
  }
  return -1;
}

function looksLikeCourseStart(tokens: string[], index: number, currentHasTitle: boolean): boolean {
  const nextIndex = contentIndexAfter(tokens, index);
  if (nextIndex < 0) return !currentHasTitle;
  const next = tokens[nextIndex];
  if (isTitleToken(next)) return true;
  if (NONE_RE.test(next) || EMPTY_CELL_RE.test(next)) return true;
  if (CREDIT_RE.test(next)) return false;
  if (isCourseCode(next)) {
    const afterIndex = contentIndexAfter(tokens, nextIndex);
    if (afterIndex < 0) return !currentHasTitle;
    const after = tokens[afterIndex];
    if (CREDIT_RE.test(after) || NONE_RE.test(after)) return true;
    if (isTitleToken(after)) return !currentHasTitle;
    return !currentHasTitle;
  }
  return false;
}

function parseCourseStream(text: string, meta: CourseMeta): ParsedCatalogCourse[] {
  const tokens = tokenize(text);
  const courses: ParsedCatalogCourse[] = [];
  let current:
    | {
        courseCode: string;
        titleParts: string[];
        credit: string;
        prerequisite: string;
      }
    | null = null;

  const flush = () => {
    if (!current) return;
    const parsed = makeCourse(
      current.courseCode,
      current.titleParts.join(" "),
      meta,
      current.credit,
      current.prerequisite
    );
    if (parsed) courses.push(parsed);
    current = null;
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === "\n") continue;

    if (/^total$/i.test(token) && /^credits$/i.test(tokens[i + 1] ?? "")) {
      flush();
      i += 1;
      if (CREDIT_RE.test(tokens[i + 1] ?? "")) i += 1;
      continue;
    }

    if (SKIP_LINE_RE.test(token) || /^batch-?\d+/i.test(token) || /^l-\d/i.test(token)) {
      continue;
    }

    const code = normalizeCourseCode(token);
    if (code) {
      const next = nextContentToken(tokens, i);
      const currentHasTitle = Boolean(current && current.titleParts.length > 0);
      const canStart = !current || Boolean(current.credit) || currentHasTitle;
      if (canStart && looksLikeCourseStart(tokens, i, currentHasTitle)) {
        flush();
        current = { courseCode: code, titleParts: [], credit: "", prerequisite: "" };
        continue;
      }
      if (current && current.titleParts.length > 0 && next && (CREDIT_RE.test(next) || next === "\n" || !isTitleToken(next))) {
        current.prerequisite = code;
        continue;
      }
      if (current && current.titleParts.length === 0) {
        current.prerequisite = code;
        continue;
      }
      if (!current) {
        current = { courseCode: code, titleParts: [], credit: "", prerequisite: "" };
      }
      continue;
    }

    if (!current) continue;

    if (NONE_RE.test(token)) {
      current.prerequisite = token;
      continue;
    }

    if (EMPTY_CELL_RE.test(token)) {
      if (current.titleParts.length > 0) {
        current.titleParts.push("-");
      }
      continue;
    }

    if (CREDIT_RE.test(token) && (current.titleParts.length > 0 || current.prerequisite)) {
      current.credit = token;
      continue;
    }

    if (isTitleToken(token) || /^[-:/]$/.test(token) || /^(I|II|III|IV|V|VI)$/i.test(token)) {
      current.titleParts.push(token);
    }
  }

  flush();
  return courses;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function tokenBox(token: PositionedToken): { x: number; y: number; w: number; h: number; cx: number } {
  const w = token.width && token.width > 0 ? token.width : Math.max(8, token.str.length * 6);
  const h = token.height && token.height > 0 ? token.height : 12;
  return { x: token.x, y: token.y, w, h, cx: token.x + w / 2 };
}

function groupTokensIntoRows(tokens: PositionedToken[], yDown: boolean): PositionedToken[][] {
  const usable = tokens.filter((token) => cleanSpaces(token.str));
  if (usable.length === 0) return [];

  const heights = usable.map((token) => tokenBox(token).h);
  const tolerance = Math.max(5, median(heights) * 0.65);
  const sorted = [...usable].sort((a, b) => (yDown ? a.y - b.y : b.y - a.y));
  const rows: { y: number; items: PositionedToken[] }[] = [];

  for (const token of sorted) {
    const row = rows.find((candidate) => Math.abs(candidate.y - token.y) <= tolerance);
    if (row) {
      row.items.push(token);
      row.y = row.items.reduce((sum, item) => sum + item.y, 0) / row.items.length;
    } else {
      rows.push({ y: token.y, items: [token] });
    }
  }

  return rows.map((row) => row.items.sort((a, b) => a.x - b.x));
}

function rowText(row: PositionedToken[]): string {
  return cleanSpaces(row.map((token) => token.str).join(" "));
}

function findHeaderColumns(row: PositionedToken[]): HeaderColumns | null {
  const text = rowText(row);
  if (!/\bcode\b/i.test(text)) return null;
  if (!/pre-?requisite/i.test(text) && !/\bcredit\b/i.test(text)) return null;

  const codeToken = row.find((token) => /^code$/i.test(cleanSpaces(token.str)));
  const prereqToken = row.find((token) => /pre-?requisite/i.test(token.str) || /^pre-?$/i.test(cleanSpaces(token.str)));
  const creditToken = row.find((token) => /^credit$/i.test(cleanSpaces(token.str)));
  if (!codeToken || !prereqToken || !creditToken) return null;

  return {
    codeX: codeToken.x,
    prereqX: prereqToken.x,
    creditX: creditToken.x,
  };
}

function columnForToken(token: PositionedToken, headers: HeaderColumns): "code" | "title" | "prereq" | "credit" {
  const { cx } = tokenBox(token);
  const value = cleanSpaces(token.str);
  const tableWidth = Math.max(120, headers.creditX - headers.codeX);
  const codeTitleSplit = headers.codeX + Math.max(36, tableWidth * 0.16);
  const titlePrereqSplit = headers.prereqX - tableWidth * 0.04;
  const prereqCreditSplit = headers.creditX - tableWidth * 0.04;

  if (CREDIT_RE.test(value) && cx >= titlePrereqSplit) return "credit";
  if ((NONE_RE.test(value) || EMPTY_CELL_RE.test(value) || normalizeCourseCode(value)) && cx >= titlePrereqSplit) {
    return "prereq";
  }
  if (normalizeCourseCode(value) && cx < titlePrereqSplit) return "code";

  if (cx >= prereqCreditSplit) return "credit";
  if (cx >= titlePrereqSplit) return "prereq";
  if (cx < codeTitleSplit) return "code";
  return "title";
}

function parsePositionedTables(
  tokens: PositionedToken[],
  meta: CourseMeta,
  yDown: boolean
): ParsedCatalogCourse[] {
  const rows = groupTokensIntoRows(tokens, yDown);
  const courses: ParsedCatalogCourse[] = [];
  let headers: HeaderColumns | null = null;
  let pending: { courseCode: string; title: string; credit: string; prerequisite: string } | null = null;

  const flushPending = () => {
    if (!pending) return;
    const parsed = makeCourse(pending.courseCode, pending.title, meta, pending.credit, pending.prerequisite);
    if (parsed) courses.push(parsed);
    pending = null;
  };

  for (const row of rows) {
    const header = findHeaderColumns(row);
    if (header) {
      flushPending();
      headers = header;
      continue;
    }

    const text = rowText(row);
    if (!text || SKIP_LINE_RE.test(text) || /^batch[-\s]?\d+/i.test(text) || /^l-\d/i.test(text)) {
      if (/^total credits/i.test(text)) flushPending();
      continue;
    }

    if (!headers) continue;

    const buckets = { code: [] as string[], title: [] as string[], prereq: [] as string[], credit: [] as string[] };
    for (const token of row) {
      buckets[columnForToken(token, headers)].push(cleanSpaces(token.str));
    }

    const code = buckets.code.map(normalizeCourseCode).find((value): value is string => Boolean(value)) ?? null;
    let title = cleanSpaces(buckets.title.join(" "));
    let prerequisite = cleanSpaces(buckets.prereq.join(" "));
    let credit = buckets.credit.find((value) => CREDIT_RE.test(value)) ?? "";

    const leakedCode = title.match(/\b([A-Z]{2,4}\s*\d{3}[A-Z]?)\b/i);
    if (leakedCode && !prerequisite) {
      prerequisite = leakedCode[1];
      title = title.replace(leakedCode[0], " ");
    }
    if ((NONE_RE.test(title) || EMPTY_CELL_RE.test(title)) && !prerequisite) {
      prerequisite = NONE_RE.test(title) ? title : "";
      title = "";
    }
    if (EMPTY_CELL_RE.test(prerequisite)) prerequisite = "";

    if (code) {
      flushPending();
      pending = { courseCode: code, title, credit, prerequisite };
      continue;
    }

    if (pending && title && !/^total credits/i.test(title)) {
      pending.title = cleanSpaces(`${pending.title} ${title}`);
      if (!pending.prerequisite && prerequisite) pending.prerequisite = prerequisite;
      if (!pending.credit && credit) pending.credit = credit;
    }
  }

  flushPending();
  return courses;
}

function rowsToText(tokens: PositionedToken[], yDown: boolean): string {
  return groupTokensIntoRows(tokens, yDown)
    .map((row) => rowText(row))
    .filter(Boolean)
    .join("\n");
}

export function parseCourseOfferText(text: string): ParsedCourseOffer {
  const meta = extractMeta(text);
  const courses = mergeCourses([parseCourseStream(text, meta)]);
  return { ...meta, courses };
}

export function parseCourseOfferTokens(
  tokens: PositionedToken[],
  options?: { yDown?: boolean; fallbackText?: string }
): ParsedCourseOffer {
  const yDown = options?.yDown ?? false;
  const reconstructed = rowsToText(tokens, yDown);
  const text = [options?.fallbackText ?? "", reconstructed].filter(Boolean).join("\n");
  const meta = extractMeta(text);
  const courses = mergeCourses([
    parsePositionedTables(tokens, meta, yDown),
    parseCourseStream(reconstructed, meta),
    parseCourseStream(text, meta),
  ]);
  return { ...meta, courses };
}

export function courseParseNeedsOcr(parsed: ParsedCourseOffer, sourceText: string): boolean {
  if (parsed.courses.length < 2) return true;
  if (parsed.courses.some((course) => titleLooksDirty(course.courseTitle))) return true;
  if (sourceText.replace(/\s+/g, "").length < 40) return true;
  const untitledCodes = sourceText.match(/\b[A-Z]{2,4}\d{3}[A-Z]?\b/g) ?? [];
  const uniqueCodes = new Set(untitledCodes.map((code) => code.toUpperCase()));
  if (uniqueCodes.size >= parsed.courses.length + 3) return true;
  return false;
}
