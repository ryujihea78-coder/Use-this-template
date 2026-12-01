import { userOrder, type User } from "@/models/user.ts";
import type { ReadRepository } from "@/shared/data/repository.ts";
import { USERS } from "../resources.ts";
import { run, type MemoryDatabase } from "./database.ts";

/** 사람 — 가입할 때 auth.ts가 표에 넣고, 여기서는 읽기만 */
export function createMemoryUsers(db: MemoryDatabase): ReadRepository<User> {
  const users = db.table<User>(USERS);
  return {
    list: () => run(db, () => [...users.values()].sort(userOrder).map((user) => ({ ...user }))),
    get: (id) =>
      run(db, () => {
        const user = users.get(id);
        return user ? { ...user } : null;
      }),
  };
}
