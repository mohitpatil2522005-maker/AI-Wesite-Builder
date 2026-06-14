import dotenv from "dotenv";

// Load variables from the .env file into process.env.
dotenv.config();

/**
 * Central place for all configuration.
 * Every value has a sensible default so the app still boots
 * even when the engineer has not filled in a .env file yet.
 */
export const env = {
  PORT: Number(process.env.PORT || 5000),
  // Where the frontend runs (used for CORS + OAuth redirects).
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  // Public URL of THIS server (used to build live preview/deploy links).
  SERVER_URL: process.env.SERVER_URL || "http://localhost:5000",

  // Database. If empty, we fall back to an in-memory store (great for demos).
  MONGODB_URI: process.env.MONGODB_URI || "",

  // Auth.
  JWT_SECRET: process.env.JWT_SECRET || "dev-secret-change-me",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",

  // AI provider (Gemini). If empty, a template-based mock generator is used.
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-1.5-flash",

  // Stripe. If empty, billing runs in "mock" mode (no real charges).
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  // Stripe webhook signing secret (required for real credit granting).
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",

  // Deployment. Mocked — we serve generated sites from this server.
  DEPLOY_BASE_URL: process.env.DEPLOY_BASE_URL || "http://localhost:5000/sites",

  // Business rules.
  GENERATION_COST: Number(process.env.GENERATION_COST || 10),
  SIGNUP_CREDITS: Number(process.env.SIGNUP_CREDITS || 50),
};

/**
 * Feature flags derived from the config above.
 * The app reads these to decide between "real" and "mock" behaviour.
 */
export const flags = {
  hasMongo: Boolean(env.MONGODB_URI),
  hasGemini: Boolean(env.GEMINI_API_KEY),
  hasStripe: Boolean(env.STRIPE_SECRET_KEY),
  hasGoogleOAuth: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
};
