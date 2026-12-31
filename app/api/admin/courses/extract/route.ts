import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { extractCoursesWithOpenAI } from "@/lib/openaiCourseExtract";

export const runtime = "nodejs";
export const maxDuration = 60;

const extractSchema = z.object({
  text: z.string().max(40000).optional().default(""),
  images: z.array(z.string().startsWith("data:image/")).max(8).optional().default([]),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  if (!process.env.OPENAI_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured. Add it to .env.local and restart the server." },
      { status: 500 }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = extractSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid course offer payload." }, { status: 400 });
    }

    if (!parsed.data.text.trim() && parsed.data.images.length === 0) {
      return NextResponse.json({ error: "No PDF text or page images were provided." }, { status: 400 });
    }

    const extracted = await extractCoursesWithOpenAI(parsed.data);
    if (extracted.courses.length === 0) {
      return NextResponse.json({ error: "No courses were found in this PDF." }, { status: 422 });
    }

    return NextResponse.json(extracted);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not extract courses.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
