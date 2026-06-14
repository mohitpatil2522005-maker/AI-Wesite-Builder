import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { getRepo } from "../data/index.js";
import type { UserRecord } from "../types.js";

/**
 * Authentication middleware.
 *
 * We use stateless JWTs: on login the server signs a token containing the
 * user id; the client sends it back as `Authorization: Bearer <token>` on
 * every request.  This middleware verifies the token and attaches the full
 * user record to `req.user` for downstream handlers.
 */

// Extend Express's Request type so `req.user` is type-safe everywhere.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserRecord;
    }
  }
}

/** Create a signed JWT for a user id (valid for 7 days). */
export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "7d" });
}

/** Require a valid token; responds 401 when missing/invalid. */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const user = await getRepo().findUserById(payload.sub);
    if (!user) {
      res.status(401).json({ error: "User no longer exists" });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
