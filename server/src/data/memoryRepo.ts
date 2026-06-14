import { randomUUID } from "crypto";
import type { UserRecord, WebsiteRecord } from "../types.js";
import type { Repo } from "./repo.js";

/**
 * In-memory implementation of the Repo interface.
 * Used automatically when no MONGODB_URI is configured.
 * Data lives only in RAM and resets when the server restarts.
 */
export class MemoryRepo implements Repo {
  private users = new Map<string, UserRecord>();
  private websites = new Map<string, WebsiteRecord>();

  async findUserById(id: string) {
    return this.users.get(id) ?? null;
  }

  async findUserByEmail(email: string) {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async createUser(data: Omit<UserRecord, "id" | "createdAt">) {
    const user: UserRecord = {
      ...data,
      // Ensure new users have the idempotency list.
      stripeCheckoutSessionIds: data.stripeCheckoutSessionIds ?? [],
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, patch: Partial<UserRecord>) {
    const existing = this.users.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id: existing.id };
    this.users.set(id, updated);
    return updated;
  }

  async createWebsite(data: Omit<WebsiteRecord, "id" | "createdAt">) {
    const site: WebsiteRecord = {
      ...data,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.websites.set(site.id, site);
    return site;
  }

  async updateWebsite(id: string, patch: Partial<WebsiteRecord>) {
    const existing = this.websites.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id: existing.id };
    this.websites.set(id, updated);
    return updated;
  }

  async findWebsiteById(id: string) {
    return this.websites.get(id) ?? null;
  }

  async listWebsitesByUser(userId: string) {
    return [...this.websites.values()]
      .filter((w) => w.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
