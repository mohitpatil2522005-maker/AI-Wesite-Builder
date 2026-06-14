/** Shared TypeScript types used across the backend + agent. */

export type Plan = "free" | "pro" | "business";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  googleId?: string;
  credits: number;
  plan: Plan;
  /**
   * Stripe idempotency list: we credit a user only once per successful
   * checkout session id.
   */
  stripeCheckoutSessionIds?: string[];
  createdAt: string;
}

/** A single file in a generated website (we mostly use one index.html). */
export interface WebsiteFile {
  path: string;
  content: string;
}

export type GenerationStatus = "draft" | "building" | "deployed" | "failed";

/** One entry in the agent's reasoning trace (ReAct style). */
export interface AgentStep {
  type: "thought" | "action" | "observation";
  content: string;
  tool?: string;
}

/** Structured metadata the agent extracts from the user's prompt. */
export interface WebsiteSpec {
  name: string;
  theme: string; // e.g. "green", "dark", "playful"
  primaryColor: string; // hex
  sections: string[]; // e.g. ["hero", "menu", "cart"]
  features: string[]; // e.g. ["add to cart", "contact form"]
  summary: string;
}

export interface WebsiteRecord {
  id: string;
  userId: string;
  prompt: string;
  name: string;
  theme: string;
  status: GenerationStatus;
  spec?: WebsiteSpec;
  files: WebsiteFile[];
  html: string; // full single-file preview document
  deployUrl?: string;
  steps: AgentStep[];
  creditsUsed: number;
  createdAt: string;
}
