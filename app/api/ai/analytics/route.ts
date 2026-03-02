import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User.model";
import GenerationStats from "@/models/GenerationStats.model";
import groq from "@/lib/groq";

function toDateString(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  try {
    if (!process.env.GROQ_API_KEY) {
      return new Response("GROQ_API_KEY not configured", { status: 500 });
    }
    await connectDB();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const fromStr = toDateString(thirtyDaysAgo);

    const [totalUsers, docs] = await Promise.all([
      User.countDocuments(),
      GenerationStats.find({ date: { $gte: fromStr } }).lean(),
    ]);

    const totalGenerationsLast30Days = docs.reduce((s, d) => s + (d.count ?? 0), 0);
    const byType: Record<string, number> = {};
    const byDepartment: Record<string, number> = {};
    for (const d of docs) {
      for (const [k, v] of Object.entries(d.byType ?? {})) {
        byType[k] = (byType[k] ?? 0) + (typeof v === "number" ? v : 0);
      }
      for (const [k, v] of Object.entries(d.byDepartment ?? {})) {
        byDepartment[k] = (byDepartment[k] ?? 0) + (typeof v === "number" ? v : 0);
      }
    }

    const stats = {
      totalUsers,
      totalGenerationsLast30Days,
      byType,
      byDepartment,
      recentSample: docs.slice(-10).reverse(),
    };
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      stream: true,
      messages: [
        {
          role: "system",
          content: "You are an academic platform analyst. Give 5 bullet point insights based on the data. Be specific with numbers.",
        },
        { role: "user", content: `Platform analytics: ${JSON.stringify(stats)}` },
      ],
    });
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          controller.enqueue(new TextEncoder().encode(text));
        }
        controller.close();
      },
    });
    return new Response(readable, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });
  } catch {
    return new Response("Failed to generate insights", { status: 500 });
  }
}
