import { email, newPassword, required, text, type FieldRules } from "@/shared/lib/fields.ts";
import { byText, type Comparator } from "@/shared/lib/sort.ts";

/** 사람 — JSONPlaceholder의 users처럼 누구나 보는 프로필(가입할 때 만들어짐) */
export interface User {
  id: string;
  name: string;
  username: string;
}

/** 로그인한 사람 — 이메일은 본인만 봄 */
export interface AuthUser {
  id: string;
  email: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export const signUpFields: FieldRules<SignUpInput> = {
  name: text("이름", 50),
  email: email(),
  password: newPassword(),
};

// 로그인할 때는 비밀번호 규칙을 알려 주지 않음 — 틀리면 「이메일 또는 비밀번호가 맞지 않습니다.」
export const signInFields: FieldRules<SignInInput> = {
  email: email(),
  password: required("비밀번호"),
};

/** 사람 목록 차례 — 이름 가나다 */
export const userOrder: Comparator<User> = byText("name");

/** 아이디(username) — 이메일의 @ 앞(소문자, 30자까지) */
export function usernameFromEmail(address: string): string {
  return address.split("@")[0].toLowerCase().slice(0, 30);
}
