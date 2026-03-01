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

async function connectDB(): Promise<typeof mongoose> {
  const cached = global.mongoose;
  if (cached?.conn) {
    return cached.conn;
  }
  if (!global.mongoose) {
    global.mongoose = { conn: null, promise: null };
  }
  if (!global.mongoose.promise) {
    global.mongoose.promise = mongoose.connect(MONGODB_URI);
  }
  const conn = await global.mongoose.promise;
  global.mongoose.conn = conn;
  return conn;
}

export default connectDB;
