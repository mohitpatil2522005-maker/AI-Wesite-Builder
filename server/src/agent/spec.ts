import type { WebsiteSpec } from "../types.js";
import { askJson } from "../services/aiClient.js";

/**
 * STEP 1 of the agent loop: "Understand the user query".
 *
 * Turns a free-text prompt (e.g. "food delivery website with green theme and
 * add to cart") into a structured `WebsiteSpec` the rest of the pipeline can
 * use.  We try the AI model first; if it is unavailable we fall back to a
 * deterministic, keyword-based parser so the demo always works.
 */

/** A small palette of named themes -> primary colour (hex). */
const THEME_COLORS: Record<string, string> = {
  green: "#16a34a",
  emerald: "#059669",
  blue: "#2563eb",
  indigo: "#4f46e5",
  purple: "#7c3aed",
  violet: "#8b5cf6",
  pink: "#db2777",
  red: "#dc2626",
  orange: "#ea580c",
  amber: "#d97706",
  teal: "#0d9488",
  cyan: "#0891b2",
  dark: "#111827",
  black: "#0f172a",
};

/** Common section keywords we look for in the prompt. */
const SECTION_KEYWORDS: Record<string, string[]> = {
  hero: ["hero", "landing", "banner"],
  menu: ["menu", "dishes", "food", "catalog", "products", "shop"],
  features: ["feature", "benefit", "why"],
  gallery: ["gallery", "portfolio", "photos", "images"],
  pricing: ["pricing", "plans", "subscription"],
  testimonials: ["testimonial", "review", "rating"],
  cart: ["cart", "checkout", "add to cart", "basket"],
  contact: ["contact", "form", "get in touch", "reach"],
  footer: ["footer"],
};

/** Feature keywords -> human-readable feature label. */
const FEATURE_KEYWORDS: Record<string, string[]> = {
  "Add to cart": ["add to cart", "cart", "checkout"],
  "Contact form": ["contact form", "contact", "enquiry"],
  "Online ordering": ["order", "delivery", "booking"],
  "Newsletter signup": ["newsletter", "subscribe"],
  "Image gallery": ["gallery", "portfolio"],
  "Pricing table": ["pricing", "plans"],
};

/** Build the JSON-only prompt we send to Gemini. */
function buildSpecPrompt(userPrompt: string): string {
  return `You are a website planning assistant. Read the user's request and
return ONLY a JSON object (no prose, no markdown) with this exact shape:
{
  "name": string,            // short site name, e.g. "GreenBite"
  "theme": string,           // one word, e.g. "green", "dark", "playful"
  "primaryColor": string,    // hex colour matching the theme, e.g. "#16a34a"
  "sections": string[],      // ordered list from: hero, menu, features, gallery, pricing, testimonials, cart, contact, footer
  "features": string[],      // user-facing features, e.g. ["Add to cart"]
  "summary": string          // one sentence describing the site
}

User request: "${userPrompt}"`;
}

/** Deterministic fallback parser (no AI needed). */
function heuristicSpec(prompt: string): WebsiteSpec {
  const lower = prompt.toLowerCase();

  // Theme + colour.
  let theme = "modern";
  let primaryColor = "#4f46e5";
  for (const [name, color] of Object.entries(THEME_COLORS)) {
    if (lower.includes(name)) {
      theme = name;
      primaryColor = color;
      break;
    }
  }

  // Sections — always include hero + footer, add others when mentioned.
  const sections = new Set<string>(["hero"]);
  for (const [section, words] of Object.entries(SECTION_KEYWORDS)) {
    if (words.some((w) => lower.includes(w))) sections.add(section);
  }
  // Give every site a reasonable default body if nothing was detected.
  if (sections.size <= 1) {
    sections.add("features");
    sections.add("gallery");
    sections.add("contact");
  }
  sections.add("footer");

  // Features.
  const features = new Set<string>();
  for (const [feature, words] of Object.entries(FEATURE_KEYWORDS)) {
    if (words.some((w) => lower.includes(w))) features.add(feature);
  }

  // Name — try to use the first meaningful noun, else a generic name.
  const name = guessName(prompt);

  return {
    name,
    theme,
    primaryColor,
    sections: [...sections],
    features: [...features],
    summary: `A ${theme} themed website generated from: "${prompt.trim()}".`,
  };
}

/** Make a friendly site name out of the prompt's keywords. */
function guessName(prompt: string): string {
  const words = prompt
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 2 &&
        !["website", "site", "with", "theme", "and", "the", "for", "page"].includes(
          w.toLowerCase()
        )
    );
  if (words.length === 0) return "My Site";
  const first = words[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/**
 * Public entry: extract a spec from the prompt.
 * Uses AI when configured, otherwise the heuristic parser.
 */
export async function extractSpec(prompt: string): Promise<WebsiteSpec> {
  const ai = await askJson<Partial<WebsiteSpec>>(buildSpecPrompt(prompt));
  const fallback = heuristicSpec(prompt);

  if (!ai) return fallback;

  // Merge AI output over the fallback so any missing field is still valid.
  return {
    name: ai.name?.trim() || fallback.name,
    theme: ai.theme?.trim() || fallback.theme,
    primaryColor: /^#?[0-9a-fA-F]{6}$/.test(ai.primaryColor || "")
      ? ai.primaryColor!.startsWith("#")
        ? ai.primaryColor!
        : `#${ai.primaryColor}`
      : fallback.primaryColor,
    sections:
      Array.isArray(ai.sections) && ai.sections.length > 0
        ? ai.sections
        : fallback.sections,
    features: Array.isArray(ai.features) ? ai.features : fallback.features,
    summary: ai.summary?.trim() || fallback.summary,
  };
}
