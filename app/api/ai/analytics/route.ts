import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CoverPage from "@/models/CoverPage.model";
import User from "@/models/User.model";
import groq from "@/lib/groq";

export async function GET() {
  try {
    if (!process.env.GROQ_API_KEY) {
      return new Response("GROQ_API_KEY not configured", { status: 500 });
    }
    await connectDB();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [totalUsers, totalGenerations, byType, byDepartment, recent] = await Promise.all([
      User.countDocuments(),
      CoverPage.countDocuments({ generatedAt: { $gte: thirtyDaysAgo } }),
      CoverPage.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
      CoverPage.aggregate([{ $group: { _id: "$department", count: { $sum: 1 } } }]),
      CoverPage.find().sort({ generatedAt: -1 }).limit(10).lean(),
    ]);
    const stats = {
      totalUsers,
      totalGenerationsLast30Days: totalGenerations,
      byType: Object.fromEntries(byType.map((t: { _id: string; count: number }) => [t._id, t.count])),
      byDepartment: Object.fromEntries(byDepartment.map((d: { _id: string; count: number }) => [d._id, d.count])),
      recentSample: recent,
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
