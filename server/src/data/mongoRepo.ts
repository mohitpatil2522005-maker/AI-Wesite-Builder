import { UserModel } from "../models/User.js";
import { WebsiteModel } from "../models/Website.js";
import type { UserRecord, WebsiteRecord } from "../types.js";
import type { Repo } from "./repo.js";

/** Convert a Mongoose user document into our plain UserRecord type. */
function toUser(doc: any): UserRecord {
  return {
    id: String(doc._id),
    email: doc.email,
    name: doc.name,
    avatar: doc.avatar,
    googleId: doc.googleId,
    credits: doc.credits,
    plan: doc.plan,
    stripeCheckoutSessionIds: doc.stripeCheckoutSessionIds ?? [],
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
  };
}

/** Convert a Mongoose website document into our plain WebsiteRecord type. */
function toWebsite(doc: any): WebsiteRecord {
  return {
    id: String(doc._id),
    userId: doc.userId,
    prompt: doc.prompt,
    name: doc.name,
    theme: doc.theme,
    status: doc.status,
    spec: doc.spec,
    files: doc.files ?? [],
    html: doc.html ?? "",
    deployUrl: doc.deployUrl,
    steps: doc.steps ?? [],
    creditsUsed: doc.creditsUsed ?? 0,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
  };
}

/** MongoDB-backed implementation of the Repo interface. */
export class MongoRepo implements Repo {
  async findUserById(id: string) {
    const doc = await UserModel.findById(id);
    return doc ? toUser(doc) : null;
  }

  async findUserByEmail(email: string) {
    const doc = await UserModel.findOne({ email });
    return doc ? toUser(doc) : null;
  }

  async createUser(data: Omit<UserRecord, "id" | "createdAt">) {
    const doc = await UserModel.create(data);
    return toUser(doc);
  }

  async updateUser(id: string, patch: Partial<UserRecord>) {
    const doc = await UserModel.findByIdAndUpdate(id, patch, { new: true });
    return doc ? toUser(doc) : null;
  }

  async createWebsite(data: Omit<WebsiteRecord, "id" | "createdAt">) {
    const doc = await WebsiteModel.create(data);
    return toWebsite(doc);
  }

  async updateWebsite(id: string, patch: Partial<WebsiteRecord>) {
    const doc = await WebsiteModel.findByIdAndUpdate(id, patch, { new: true });
    return doc ? toWebsite(doc) : null;
  }

  async findWebsiteById(id: string) {
    const doc = await WebsiteModel.findById(id);
    return doc ? toWebsite(doc) : null;
  }

  async listWebsitesByUser(userId: string) {
    const docs = await WebsiteModel.find({ userId }).sort({ createdAt: -1 });
    return docs.map(toWebsite);
  }
}
