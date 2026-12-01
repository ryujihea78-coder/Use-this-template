import type { Api } from "../contracts.ts";
import { resources } from "../resources.ts";
import { createMemoryAuth } from "./auth.ts";
import { createMemoryDatabase, type MemoryDatabaseOptions } from "./database.ts";
import { createMemoryRepository } from "./repository.ts";
import { commentRules, photoRules } from "./rules.ts";
import { createMemoryUsers } from "./users.ts";

export type { MemoryDatabaseOptions as MemoryApiOptions } from "./database.ts";

/** 예시 데이터(메모리) 구현 — Firebase 값이 없을 때, 그리고 npm run seed:dry가 씀 */
export function createMemoryApi(options: MemoryDatabaseOptions = {}): Api {
  const db = createMemoryDatabase(options);
  return {
    auth: createMemoryAuth(db),
    users: createMemoryUsers(db),
    posts: createMemoryRepository(db, resources.posts),
    comments: createMemoryRepository(db, resources.comments, commentRules),
    albums: createMemoryRepository(db, resources.albums),
    photos: createMemoryRepository(db, resources.photos, photoRules),
  };
}
