import type { Repo } from "../data/repo.js";
import type { WebsiteSpec } from "../types.js";
import { extractSpec } from "./spec.js";
import { generateHtml } from "./htmlGenerator.js";
import { deployToCloud } from "../services/deploy.js";

/**
 * The agent's TOOLBOX.
 *
 * Each exported function here is a "tool" the agent can call during its
 * think -> act -> observe loop.  Keeping them small and pure makes the agent
 * easy to read and test.  Tools either talk to the database (via `Repo`) or
 * perform a focused piece of work (generate / verify / deploy).
 */

/** Tool: understand the prompt -> structured spec. */
export async function planSpec(prompt: string): Promise<WebsiteSpec> {
  return extractSpec(prompt);
}

/** Tool: write the website code (single animated HTML document). */
export function writeComponent(spec: WebsiteSpec): string {
  return generateHtml(spec);
}

/**
 * Tool: "check for errors" before we finalise.
 * A lightweight sanity check that the generated HTML looks complete.
 */
export function checkBuild(html: string): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!html.includes("<!doctype html>")) errors.push("Missing doctype");
  if (!/<body[\s>]/.test(html)) errors.push("Missing <body>");
  if (!html.includes("</html>")) errors.push("Document not closed");
  if (html.length < 500) errors.push("Output suspiciously small");
  return { ok: errors.length === 0, errors };
}

/** Custom error so routes can return HTTP 402 (Payment Required). */
export class InsufficientCreditsError extends Error {
  constructor(public needed: number, public available: number) {
    super(`Not enough credits: need ${needed}, have ${available}`);
    this.name = "InsufficientCreditsError";
  }
}

/**
 * Tool: deduct credits from a user.
 * Throws `InsufficientCreditsError` when the balance is too low.
 */
export async function deductCredits(
  repo: Repo,
  userId: string,
  amount: number
): Promise<number> {
  const user = await repo.findUserById(userId);
  if (!user) throw new Error("User not found");
  if (user.credits < amount) {
    throw new InsufficientCreditsError(amount, user.credits);
  }
  const updated = await repo.updateUser(userId, { credits: user.credits - amount });
  return updated?.credits ?? 0;
}

/** Tool: deploy the finished site and return its live URL. */
export async function deploy(websiteId: string): Promise<string> {
  const result = await deployToCloud(websiteId);
  return result.url;
}
