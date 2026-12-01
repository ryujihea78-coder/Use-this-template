import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { signInFields, signUpFields, usernameFromEmail, type AuthUser } from "@/models/user.ts";
import { parseFields } from "@/shared/lib/fields.ts";
import type { AuthApi } from "../contracts.ts";
import { USERS } from "../resources.ts";
import type { FirebaseContext } from "./context.ts";
import { call } from "./errors.ts";

const toAuthUser = (user: FirebaseUser): AuthUser => ({ id: user.uid, email: user.email ?? "" });

/** DAY 33~35와 같은 이메일 · 비밀번호 로그인. 가입하면 users/{id}에 프로필(이름 · 아이디)을 만듦 */
export function createFirebaseAuth(ctx: FirebaseContext): AuthApi {
  return {
    onChange: (listener) => onAuthStateChanged(ctx.auth, (user) => listener(user ? toAuthUser(user) : null)),

    signUp: (input) =>
      call(async () => {
        // 계정을 만들기 전에 확인 — 이름이 틀려 프로필만 못 만드는 일이 없게
        const { name, email, password } = parseFields(signUpFields, input);
        const { user } = await createUserWithEmailAndPassword(ctx.auth, email, password);
        await setDoc(doc(ctx.db, USERS, user.uid), { name, username: usernameFromEmail(email) });
        return toAuthUser(user);
      }),

    signIn: (input) =>
      call(async () => {
        const { email, password } = parseFields(signInFields, input);
        const { user } = await signInWithEmailAndPassword(ctx.auth, email, password);
        return toAuthUser(user);
      }),

    signOut: () => call(() => signOut(ctx.auth)),
  };
}
