import type { UserRecord, WebsiteRecord } from "../types.js";

/**
 * Repository interface — the rest of the app talks to this, never to
 * Mongoose / Maps directly. This lets us swap MongoDB for an in-memory
 * store without touching business logic.
 */
export interface Repo {
  // Users
  findUserById(id: string): Promise<UserRecord | null>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  createUser(data: Omit<UserRecord, "id" | "createdAt">): Promise<UserRecord>;
  updateUser(id: string, patch: Partial<UserRecord>): Promise<UserRecord | null>;

  // Websites
  createWebsite(
    data: Omit<WebsiteRecord, "id" | "createdAt">
  ): Promise<WebsiteRecord>;
  updateWebsite(
    id: string,
    patch: Partial<WebsiteRecord>
  ): Promise<WebsiteRecord | null>;
  findWebsiteById(id: string): Promise<WebsiteRecord | null>;
  listWebsitesByUser(userId: string): Promise<WebsiteRecord[]>;
}
