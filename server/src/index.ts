import express from "express";
import cors from "cors";
import { env, flags } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { initRepo, getRepo } from "./data/index.js";
import { authRouter } from "./routes/auth.js";
import { websiteRouter } from "./routes/websites.js";
import { billingRouter } from "./routes/billing.js";

/**
 * Server entry point.
 *
 * Boots Express, picks a storage backend (MongoDB or in-memory), mounts the
 * API routes, and serves every generated website as a live page at
 * `/sites/:id` (this is our "one-click deployment" target for the prototype).
 */
async function main() {
  // 1. Choose storage: MongoDB when configured, otherwise in-memory.
  const useMongo = await connectDatabase();
  initRepo(useMongo);

  const app = express();
  app.use(cors({ origin: env.CLIENT_URL }));

  /**
   * Stripe requires the raw request body to verify the signature.
   * Mount the raw parser BEFORE express.json() for this route.
   */
  app.use(
    "/api/billing/stripe-webhook",
    express.raw({ type: "application/json" })
  );

  app.use(express.json({ limit: "1mb" }));

  // 2. Health + feature flags (handy for debugging the setup).
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, storage: useMongo ? "mongodb" : "memory", flags });
  });

  // 3. API routes.
  app.use("/api/auth", authRouter);
  app.use("/api/websites", websiteRouter);
  app.use("/api/billing", billingRouter);

  // 4. "Deployment" target: serve a generated site's HTML as a live page.
  app.get("/sites/:id", async (req, res) => {
    const site = await getRepo().findWebsiteById(req.params.id);
    if (!site || !site.html) {
      res.status(404).send("<h1>404 — site not found</h1>");
      return;
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(site.html);
  });

  app.listen(env.PORT, () => {
    console.log(`\n  AI Website Builder API running on ${env.SERVER_URL}`);
    console.log(`  Storage: ${useMongo ? "MongoDB" : "in-memory (demo)"}`);
    console.log(
      `  AI: ${flags.hasGemini ? "Gemini" : "template (no key)"} | ` +
        `Stripe: ${flags.hasStripe ? "live" : "mock"} | ` +
        `Google: ${flags.hasGoogleOAuth ? "on" : "off"}\n`
    );
  });
}

main().catch((error) => {
  console.error("Fatal startup error:", error);
  process.exit(1);
});
