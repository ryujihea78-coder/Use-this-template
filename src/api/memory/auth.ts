import { signInFields, signUpFields, usernameFromEmail, type AuthUser, type User } from "@/models/user.ts";
import { parseFields } from "@/shared/lib/fields.ts";
import type { AuthApi } from "../contracts.ts";
import { apiErrors } from "../errors.ts";
import { USERS } from "../resources.ts";
import { run, type MemoryDatabase } from "./database.ts";

/** 예시 데이터 모드의 로그인 — 계정은 seed/data.ts(예 : demo@example.com · demo1234) */
export function createMemoryAuth(db: MemoryDatabase): AuthApi {
  const users = db.table<User>(USERS);

  return {
    onChange: (listener) => db.session.subscribe(listener),

    signUp: (input) =>
      run(db, () => {
        const { name, email, password } = parseFields(signUpFields, input);
        if (db.accounts.has(email)) throw apiErrors.emailInUse();
        const user: AuthUser = { id: crypto.randomUUID(), email };
        db.accounts.set(email, { userId: user.id, email, password });
        users.set(user.id, { id: user.id, name, username: usernameFromEmail(email) });
        db.session.set(user);
        return user;
      }),

    signIn: (input) =>
      run(db, () => {
        const { email, password } = parseFields(signInFields, input);
        const account = db.accounts.get(email);
        if (!account || account.password !== password) throw apiErrors.wrongCredential();
        const user: AuthUser = { id: account.userId, email };
        db.session.set(user);
        return user;
      }),

    signOut: () => run(db, () => db.session.set(null)),
  };
}
