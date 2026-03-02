import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";

/**
 * Warm-up endpoint to reduce Next.js cold start latency.
 * Called in the background when users land on any page.
 * Warms: serverless function, MongoDB connection.
 */
export async function GET() {
  try {
    await connectDB();
  } catch {
    // Ignore DB errors during warm-up; connection will retry on real requests
  }
  return NextResponse.json({ ok: true });
}
