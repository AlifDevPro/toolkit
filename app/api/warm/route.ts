import { NextResponse } from "next/server";

/**
 * Warm-up endpoint to reduce Next.js cold start latency.
 * Called in the background when users land on any page.
 * Warms: serverless function, MongoDB connection.
 * Uses dynamic import so build succeeds even when MONGODB_URI is not set.
 */
export async function GET() {
  try {
    const { default: connectDB } = await import("@/lib/mongodb");
    await connectDB();
  } catch {
    // Ignore DB errors during warm-up; connection will retry on real requests
  }
  return NextResponse.json({ ok: true });
}
