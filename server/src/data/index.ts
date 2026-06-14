import type { Repo } from "./repo.js";
import { MemoryRepo } from "./memoryRepo.js";
import { MongoRepo } from "./mongoRepo.js";

let repo: Repo = new MemoryRepo();

/** Called once at startup to pick the right storage backend. */
export function initRepo(useMongo: boolean) {
  repo = useMongo ? new MongoRepo() : new MemoryRepo();
}

/** Access the active repository anywhere in the app. */
export function getRepo(): Repo {
  return repo;
}
