import { env } from "@/shared/config/currentEnv.ts";
import type { Api, DataSource } from "./contracts.ts";
import { createFirebaseApi } from "./firebase/index.ts";
import { createMemoryApi } from "./memory/index.ts";
import { seedData } from "./seed/data.ts";

/**
 * 구현을 고르는 곳은 여기 하나 — 앱의 나머지(features · pages)는 Api 계약만 압니다.
 * Firebase 값 여섯이 모두 있으면 Firebase, 하나라도 비면 예시 데이터(메모리)로 켜집니다(비어 있는 키는 화면 맨 위 알림에).
 * 다른 백엔드(예 : Supabase)를 붙이려면 Api를 따르는 createXxxApi를 만들고 여기서 고릅니다.
 */
export const dataSource: DataSource = env.firebase ? "firebase" : "memory";

export const api: Api = env.firebase
  ? createFirebaseApi({ config: env.firebase, emulator: env.firebaseEmulator })
  : createMemoryApi({ seed: seedData, latencyMs: 150 });

/** 예시 데이터 모드일 때만 — 첫 예시 계정(화면 알림에 보여 줌) */
export const demoAccount =
  dataSource === "memory" ? { email: seedData.users[0].email, password: seedData.users[0].password } : null;

export { ApiError } from "./errors.ts";
export type * from "./contracts.ts";
