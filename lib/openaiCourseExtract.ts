import { z } from "zod";
import {
  dedupeCatalogCourses,
  formatTermLabel,
  normalizeSection,
  normalizeTerm,
  type CatalogCourseFields,
} from "@/lib/courseCatalog";

const extractedCourseSchema = z.object({
  section: z.string(),
  term: z.string(),
  termLabel: z.string().optional().default(""),
  code: z.string(),
  title: z.string(),
  credit: z.string().optional().default(""),
  prerequisite: z.string().optional().default(""),
});

const extractedOfferSchema = z.object({
  department: z.string().optional().default(""),
  faculty: z.string().optional().default(""),
  semester: z.string().optional().default(""),
  courses: z.array(extractedCourseSchema),
});

export interface ExtractedCourseOffer {
  department: string;
  faculty: string;
  semester: string;
  courses: CatalogCourseFields[];
}

const COURSE_OFFER_SCHEMA = {
  name: "course_offer_extraction",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["department", "faculty", "semester", "courses"],
    properties: {
      department: { type: "string" },
      faculty: { type: "string" },
      semester: { type: "string" },
      courses: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["section", "term", "termLabel", "code", "title", "credit", "prerequisite"],
          properties: {
            section: { type: "string" },
            term: { type: "string" },
            termLabel: { type: "string" },
            code: { type: "string" },
            title: { type: "string" },
            credit: { type: "string" },
            prerequisite: { type: "string" },
          },
        },
      },
    },
  },
} as const;

const SYSTEM_PROMPT = `You extract every offered course from a university course-offer PDF or photo.

The document is grouped into batch tables. Each table header looks like:
- Batch-74 or Batch 68  -> section is the number only, e.g. "74" or "68"
- L-1, T-1 or L-1, T-2 -> termLabel is the original text, term is compact lowercase like l1t1 or l1t2

Each row has: Code | Course title | Pre-requisite | Credit.

Rules:
- Extract EVERY course row from EVERY batch table. Do not skip labs or short titles.
- Return each course only once per batch section and term. Do not duplicate rows.
- The same course code offered to two batches is two separate records.
- title must be the course name only. Never put prerequisite codes, None, Null, credit, or batch text in the title.
- code must be the row course code, e.g. CSE123, not the prerequisite code.
- prerequisite is None, Null, or the prerequisite course code.
- Ignore Total Credits rows and decorative headers.
- If a value is missing, use an empty string.
- Return JSON only.`;

function getModelName(): string {
  return process.env.OPENAI_COURSE_MODEL?.trim() || "gpt-4.1-mini";
}

function sanitizeCourse(
  course: z.infer<typeof extractedCourseSchema>,
  meta: { department: string; faculty: string; semester: string }
): CatalogCourseFields | null {
  const courseCode = course.code.toUpperCase().replace(/\s+/g, "");
  const courseTitle = course.title.replace(/\s+/g, " ").trim();
  if (!/^[A-Z]{2,4}\d{3}[A-Z]?$/.test(courseCode) || courseTitle.length < 2) return null;

  const section = normalizeSection(course.section);
  const term = normalizeTerm(course.term || course.termLabel);
  const termLabel = course.termLabel.trim() || formatTermLabel(term);

  return {
    section,
    term,
    termLabel,
    courseCode,
    courseTitle,
    department: meta.department,
    faculty: meta.faculty,
    semester: meta.semester,
    credit: course.credit.trim(),
    prerequisite: course.prerequisite.trim(),
  };
}

export async function extractCoursesWithOpenAI(input: {
  text: string;
  images: string[];
}): Promise<ExtractedCourseOffer> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const userContent: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string; detail: "high" } }
  > = [
    {
      type: "text",
      text: [
        "Extract every course from this course-offer document.",
        "Keep the batch section and L/T term from the table header above each course.",
        input.text.trim()
          ? `PDF text layer:\n${input.text.slice(0, 20000)}`
          : "No reliable PDF text layer was found. Read the page images.",
      ].join("\n\n"),
    },
  ];

  for (const image of input.images.slice(0, 8)) {
    userContent.push({
      type: "image_url",
      image_url: { url: image, detail: "high" },
    });
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: getModelName(),
      temperature: 0,
      response_format: {
        type: "json_schema",
        json_schema: COURSE_OFFER_SCHEMA,
      },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${errorText.slice(0, 300)}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned an empty extraction.");
  }

  const parsedJson: unknown = JSON.parse(content);
  const parsed = extractedOfferSchema.safeParse(parsedJson);
  if (!parsed.success) {
    throw new Error("OpenAI returned course data in an unexpected format.");
  }

  const meta = {
    department: parsed.data.department.trim(),
    faculty: parsed.data.faculty.trim(),
    semester: parsed.data.semester.trim(),
  };

  const courses = dedupeCatalogCourses(
    parsed.data.courses
      .map((course) => sanitizeCourse(course, meta))
      .filter((course): course is CatalogCourseFields => course !== null)
  );

  return { ...meta, courses };
}
