import { collection, doc, getDoc, getDocs, type DocumentSnapshot } from "firebase/firestore";
import { userOrder, type User } from "@/models/user.ts";
import type { ReadRepository } from "@/shared/data/repository.ts";
import { USERS } from "../resources.ts";
import type { FirebaseContext } from "./context.ts";
import { asString } from "./convert.ts";
import { call } from "./errors.ts";

/** users/{로그인 사용자 id} — 이름(name) · 아이디(username). 가입할 때 auth.ts가 만듦 */
export function createFirebaseUsers(ctx: FirebaseContext): ReadRepository<User> {
  const users = collection(ctx.db, USERS);

  const toUser = (snap: DocumentSnapshot): User => {
    const data = snap.data() ?? {};
    return { id: snap.id, name: asString(data.name), username: asString(data.username) };
  };

  return {
    list: () => call(async () => (await getDocs(users)).docs.map(toUser).sort(userOrder)),
    get: (id) =>
      call(async () => {
        const snap = await getDoc(doc(users, id));
        return snap.exists() ? toUser(snap) : null;
      }),
  };
}
