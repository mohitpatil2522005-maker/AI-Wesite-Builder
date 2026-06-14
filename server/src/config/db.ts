import mongoose from "mongoose";
import { env, flags } from "./env.js";

/**
 * Connect to MongoDB if a connection string is provided.
 * Returns `true` when connected, `false` when we should use the
 * in-memory fallback store instead (so the demo always runs).
 */
export async function connectDatabase(): Promise<boolean> {
  if (!flags.hasMongo) {
    console.warn(
      "[db] MONGODB_URI not set — using in-memory store (data resets on restart)."
    );
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log("[db] Connected to MongoDB");
    return true;
  } catch (error) {
    console.error("[db] MongoDB connection failed, using in-memory store:", error);
    return false;
  }
}
