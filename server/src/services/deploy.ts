import { env } from "../config/env.js";

/**
 * STEP 5 (final tool): "Deploy to cloud".
 *
 * In a production system this would push the generated files to a hosting
 * provider (Vercel / Netlify / S3 + CloudFront) via their API.  For a
 * beginner-friendly prototype we instead "host" the site on THIS server:
 * the HTML is already saved on the website record, and Express serves it at
 * `/sites/:id`.  This function just computes the public URL for that route.
 *
 * Swapping in a real provider later only means changing this one file.
 */
export interface DeployResult {
  url: string;
  provider: string;
}

export async function deployToCloud(websiteId: string): Promise<DeployResult> {
  // Simulate the small delay a real deployment API would take.
  await new Promise((r) => setTimeout(r, 300));
  return {
    url: `${env.DEPLOY_BASE_URL}/${websiteId}`,
    provider: "local-static",
  };
}
