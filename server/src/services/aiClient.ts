import { GoogleGenerativeAI } from "@google/generative-ai";
import { env, flags } from "../config/env.js";

/**
 * Thin wrapper around the Gemini SDK.
 *
 * Why a wrapper?  The rest of the app should not care *which* AI provider
 * we use, nor whether a key is configured.  If no GEMINI_API_KEY is set we
 * simply return `null` and callers fall back to their built-in templates.
 * This keeps the whole project runnable with ZERO API keys (great for demos).
 */

const client = flags.hasGemini ? new GoogleGenerativeAI(env.GEMINI_API_KEY) : null;

/**
 * Ask the model for plain text.  Returns `null` when AI is not configured
 * or when the request fails, so the caller can gracefully degrade.
 */
export async function askText(prompt: string): Promise<string | null> {
  if (!client) return null;
  try {
    const model = client.getGenerativeModel({ model: env.GEMINI_MODEL });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("[ai] generateContent failed:", error);
    return null;
  }
}

/**
 * Ask the model for JSON and parse it.  Handles the common case where the
 * model wraps JSON in ```json fences.  Returns `null` on any failure.
 */
export async function askJson<T>(prompt: string): Promise<T | null> {
  const text = await askText(prompt);
  if (!text) return null;
  try {
    // Strip markdown code fences if the model added them.
    const cleaned = text
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "")
      .trim();
    // Grab the outermost {...} just in case there is extra prose.
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    const json = start >= 0 && end >= 0 ? cleaned.slice(start, end + 1) : cleaned;
    return JSON.parse(json) as T;
  } catch (error) {
    console.error("[ai] failed to parse JSON response:", error);
    return null;
  }
}
