import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI ?? "";

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

function resolveDbName(uri: string): string {
  if (process.env.MONGODB_DB) {
    return process.env.MONGODB_DB;
  }

  try {
    const normalized = uri.replace(/^mongodb\+srv/i, "https").replace(/^mongodb/i, "http");
    const pathname = new URL(normalized).pathname.replace(/^\//, "").split("/")[0] ?? "";
    if (pathname) {
      return decodeURIComponent(pathname);
    }
  } catch {
    // Fall through to the project database name.
  }

  // Atlas URIs without a database path default to "test", which hid real users.
  return "Coverpage";
}

async function connectDB(): Promise<typeof mongoose> {
  const cached = global.mongoose;
  if (cached?.conn) {
    return cached.conn;
  }
  if (!global.mongoose) {
    global.mongoose = { conn: null, promise: null };
  }
  if (!global.mongoose.promise) {
    global.mongoose.promise = mongoose.connect(MONGODB_URI, {
      dbName: resolveDbName(MONGODB_URI),
    });
  }
  const conn = await global.mongoose.promise;
  global.mongoose.conn = conn;
  return conn;
}

export default connectDB;
