import { Router } from "express";
import { env, flags } from "../config/env.js";
import { getRepo } from "../data/index.js";
import { requireAuth, signToken } from "../middleware/auth.js";

/**
 * Authentication routes.
 *
 * Two ways to log in:
 *  1. Demo login (POST /demo) — email + name, no password. Perfect for local
 *     testing and works with zero configuration.
 *  2. Google OAuth (GET /google -> /google/callback) — enabled only when
 *     GOOGLE_CLIENT_ID / SECRET are set in the environment.
 *
 * New users automatically receive SIGNUP_CREDITS free credits.
 */
export const authRouter = Router();

/** Tells the client which login options are available. */
authRouter.get("/config", (_req, res) => {
  res.json({
    googleEnabled: flags.hasGoogleOAuth,
    aiEnabled: flags.hasGemini,
    stripeEnabled: flags.hasStripe,
    generationCost: env.GENERATION_COST,
  });
});

/** Demo login: find-or-create a user by email, return a JWT. */
authRouter.post("/demo", async (req, res) => {
  const { email, name } = req.body ?? {};
  if (!email || typeof email !== "string") {
    res.status(400).json({ error: "email is required" });
    return;
  }

  const repo = getRepo();
  let user = await repo.findUserByEmail(email);
  if (!user) {
    user = await repo.createUser({
      email,
      name: name || email.split("@")[0],
      avatar: "",
      credits: env.SIGNUP_CREDITS,
      plan: "free",
    });
  }

  res.json({ token: signToken(user.id), user });
});

/** Current logged-in user. */
authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

/* --------------------------- Google OAuth flow --------------------------- */

/** Step 1: redirect the user to Google's consent screen. */
authRouter.get("/google", (_req, res) => {
  if (!flags.hasGoogleOAuth) {
    res.status(400).json({ error: "Google OAuth is not configured" });
    return;
  }
  const redirectUri = `${env.SERVER_URL}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

/** Step 2: Google redirects back here with a `code` we exchange for profile. */
authRouter.get("/google/callback", async (req, res) => {
  try {
    const code = String(req.query.code || "");
    if (!code) throw new Error("Missing authorization code");

    const redirectUri = `${env.SERVER_URL}/api/auth/google/callback`;

    // Exchange the code for an access token.
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) throw new Error("Token exchange failed");

    // Fetch the user's Google profile.
    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${tokenJson.access_token}` } }
    );
    const profile = (await profileRes.json()) as {
      id: string;
      email: string;
      name: string;
      picture?: string;
    };

    // Find or create the user.
    const repo = getRepo();
    let user = await repo.findUserByEmail(profile.email);
    if (!user) {
      user = await repo.createUser({
        email: profile.email,
        name: profile.name,
        avatar: profile.picture || "",
        googleId: profile.id,
        credits: env.SIGNUP_CREDITS,
        plan: "free",
      });
    }

    // Send the token back to the client via the URL fragment.
    const token = signToken(user.id);
    res.redirect(`${env.CLIENT_URL}/login?token=${token}`);
  } catch (error) {
    console.error("[auth] Google callback failed:", error);
    res.redirect(`${env.CLIENT_URL}/login?error=oauth`);
  }
});
