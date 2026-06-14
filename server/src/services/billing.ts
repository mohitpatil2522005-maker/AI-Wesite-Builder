import Stripe from "stripe";
import { env, flags } from "../config/env.js";

/**
 * Billing / credits service (Stripe).
 *
 * Credits are the "currency" a user spends to generate websites.  Users top
 * up by buying a credit pack.  If no STRIPE_SECRET_KEY is configured we run
 * in "mock" mode: the API returns a fake success URL and the credits are
 * granted immediately, so the whole flow is testable with zero setup.
 */

export interface CreditPack {
  id: string;
  label: string;
  credits: number;
  priceUsd: number;
}

/** The packs we sell.  Keep ids stable — the client references them. */
export const CREDIT_PACKS: CreditPack[] = [
  { id: "starter", label: "Starter — 100 credits", credits: 100, priceUsd: 5 },
  { id: "pro", label: "Pro — 500 credits", credits: 500, priceUsd: 20 },
  { id: "business", label: "Business — 2000 credits", credits: 2000, priceUsd: 60 },
];

export function getPack(id: string): CreditPack | undefined {
  return CREDIT_PACKS.find((p) => p.id === id);
}

const stripe = flags.hasStripe
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" as any })
  : null;

/**
 * Expose Stripe client to other modules (e.g., webhook handlers).
 * Throws if Stripe is not configured.
 */
export function getStripe(): Stripe {
  if (!stripe) throw new Error("Stripe not configured");
  return stripe;
}

export interface CheckoutResult {
  mock: boolean;
  url: string;
  /** In mock mode we credit immediately and report how many were added. */
  creditsGranted?: number;
}

/**
 * Create a Stripe Checkout session for a credit pack.
 * Returns a redirect URL the frontend sends the user to.
 */
export async function createCheckout(
  pack: CreditPack,
  userId: string
): Promise<CheckoutResult> {
  if (!stripe) {
    // Mock mode: pretend payment succeeded and grant credits right away.
    return {
      mock: true,
      url: `${env.CLIENT_URL}/billing?success=mock&credits=${pack.credits}`,
      creditsGranted: pack.credits,
    };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: pack.priceUsd * 100,
          product_data: { name: pack.label },
        },
      },
    ],
    success_url: `${env.CLIENT_URL}/billing?success=1`,
    cancel_url: `${env.CLIENT_URL}/billing?canceled=1`,
    metadata: { userId, packId: pack.id, credits: String(pack.credits) },
  });

  return { mock: false, url: session.url ?? `${env.CLIENT_URL}/billing` };
}
