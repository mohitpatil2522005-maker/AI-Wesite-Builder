import { Router } from "express";
import type Stripe from "stripe";
import { env, flags } from "../config/env.js";
import { getRepo } from "../data/index.js";
import { requireAuth } from "../middleware/auth.js";
import { CREDIT_PACKS, createCheckout, getPack, getStripe } from "../services/billing.js";

/**
 * Billing routes: list credit packs, start a checkout, and handle Stripe webhooks.
 *
 * - In mock mode (no Stripe key), credits are granted immediately by createCheckout().
 * - In real mode, credits are granted by the Stripe webhook handler.
 */
export const billingRouter = Router();

/** GET /api/billing/packs — the credit packs we sell. */
billingRouter.get("/packs", (_req, res) => {
  res.json({ packs: CREDIT_PACKS });
});

/** POST /api/billing/checkout — start buying a pack. */
billingRouter.post("/checkout", requireAuth, async (req, res) => {
  const pack = getPack(String(req.body?.packId || ""));
  if (!pack) {
    res.status(400).json({ error: "Unknown credit pack" });
    return;
  }

  const result = await createCheckout(pack, req.user!.id);

  // Mock mode: grant the credits right now (no real payment happens).
  if (result.mock && result.creditsGranted) {
    const repo = getRepo();
    const updated = await repo.updateUser(req.user!.id, {
      credits: req.user!.credits + result.creditsGranted,
    });
    res.json({
      mock: true,
      url: result.url,
      credits: updated?.credits ?? req.user!.credits,
    });
    return;
  }

  res.json({ mock: false, url: result.url });
});

/**
 * POST /api/billing/stripe-webhook
 *
 * IMPORTANT:
 * Stripe requires the raw request body for signature verification.
 * `server/src/index.ts` must mount a raw parser for this exact route.
 */
billingRouter.post("/stripe-webhook", async (req, res) => {
  try {
    if (!flags.hasStripe) {
      res.status(400).json({ error: "Stripe not configured" });
      return;
    }
    if (!env.STRIPE_WEBHOOK_SECRET) {
      res.status(400).json({ error: "STRIPE_WEBHOOK_SECRET not configured" });
      return;
    }

    const stripe = getStripe();
    const sig = req.headers["stripe-signature"];
    if (!sig || typeof sig !== "string") {
      res.status(400).json({ error: "Missing stripe-signature header" });
      return;
    }

    // Express raw body should be available as Buffer.
    const rawBody = (req as any).body;
    const event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      env.STRIPE_WEBHOOK_SECRET
    );

    // We only grant credits once the checkout session completes.
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      const metadata = session.metadata ?? {};
      const userId = metadata.userId;
      const creditsStr = metadata.credits;
      const credits = Number(creditsStr);

      if (!userId || !creditsStr || Number.isNaN(credits)) {
        res.status(400).json({ error: "Missing checkout metadata" });
        return;
      }

      const sessionId = session.id;

      const repo = getRepo();
      const user = await repo.findUserById(userId);
      if (!user) {
        // Could be a deleted user; acknowledge webhook to avoid retry storms.
        res.status(200).json({ received: true });
        return;
      }

      const alreadyProcessed = (user.stripeCheckoutSessionIds ?? []).includes(
        sessionId
      );
      if (alreadyProcessed) {
        res.status(200).json({ received: true, idempotent: true });
        return;
      }

      // Idempotency: record the session id before (or with) credit increment.
      await repo.updateUser(userId, {
        credits: user.credits + credits,
        stripeCheckoutSessionIds: [...(user.stripeCheckoutSessionIds ?? []), sessionId],
      });

      res.status(200).json({ received: true });
      return;
    }

    // For unrelated events, still acknowledge.
    res.status(200).json({ received: true, type: event.type });
  } catch (error) {
    console.error("[billing] stripe webhook failed:", error);
    res.status(400).json({ error: "Webhook error" });
  }
});
