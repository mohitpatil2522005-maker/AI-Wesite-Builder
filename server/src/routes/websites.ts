import { Router } from "express";
import { getRepo } from "../data/index.js";
import { requireAuth } from "../middleware/auth.js";
import { WebsiteAgent } from "../agent/agent.js";
import { InsufficientCreditsError } from "../agent/tools.js";

/**
 * Website routes: generate a site, list the user's sites, fetch one.
 * The public preview (raw HTML at /sites/:id) is wired up in index.ts.
 */
export const websiteRouter = Router();

/** POST /api/websites/generate — run the agent for one prompt. */
websiteRouter.post("/generate", requireAuth, async (req, res) => {
  const prompt = String(req.body?.prompt || "").trim();
  if (!prompt) {
    res.status(400).json({ error: "prompt is required" });
    return;
  }
  if (prompt.length > 500) {
    res.status(400).json({ error: "prompt is too long (max 500 chars)" });
    return;
  }

  try {
    const agent = new WebsiteAgent(getRepo());
    const result = await agent.run(req.user!, prompt);
    res.json({
      website: result.website,
      remainingCredits: result.remainingCredits,
    });
  } catch (error) {
    if (error instanceof InsufficientCreditsError) {
      res.status(402).json({
        error: "Not enough credits",
        needed: error.needed,
        available: error.available,
      });
      return;
    }
    console.error("[websites] generation failed:", error);
    res.status(500).json({ error: "Generation failed. Please try again." });
  }
});

/** GET /api/websites — list the current user's sites (newest first). */
websiteRouter.get("/", requireAuth, async (req, res) => {
  const sites = await getRepo().listWebsitesByUser(req.user!.id);
  res.json({ websites: sites });
});

/** GET /api/websites/:id — one site (must belong to the user). */
websiteRouter.get("/:id", requireAuth, async (req, res) => {
  const site = await getRepo().findWebsiteById(req.params.id);
  if (!site || site.userId !== req.user!.id) {
    res.status(404).json({ error: "Website not found" });
    return;
  }
  res.json({ website: site });
});
