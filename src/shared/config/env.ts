/**
 * 환경 변수 — 이름 · 쓰임 · 비었을 때 앱이 하는 일은 여기 한 곳에만 적습니다.
 *
 *   읽기   readEnv(값 묶음) — 브라우저는 currentEnv.ts가 import.meta.env를, Node(npm run seed)는 process.env를 넘김
 *   알림   묶음의 키가 하나라도 비면 missing에 들어가고, 화면 맨 위 알림(app/layouts/EnvNotice)에 그 키 이름이 보임
 *   더하기 ENV_GROUPS에 묶음 하나(docs/recipes/add-env-key.md) — 다른 파일에는 VITE_ 이름을 쓰지 않음(npm run check가 막음)
 *
 * 화면 · 상태 도구를 쓰지 않는 순수 TypeScript라 Node에서도 돕니다.
 */

/** .env.local의 값 묶음 — import.meta.env 또는 process.env */
export type EnvSource = Readonly<Record<string, unknown>>;

/** 키 묶음 하나 — 묶음 안의 키가 모두 있어야 그 기능이 켜짐 */
interface EnvGroupSpec {
  /** 알림에 보이는 이름 */
  readonly label: string;
  /** 앱에서 쓰는 이름 → .env.local의 키 */
  readonly fields: Readonly<Record<string, string>>;
  /** 하나라도 비었을 때 앱이 하는 일 */
  readonly whenMissing: string;
  /** 값을 얻는 곳(README의 절) */
  readonly guide: string;
}

export const ENV_GROUPS = {
  firebase: {
    label: "Firebase",
    // firebaseConfig의 이름 그대로(DAY 33~35와 같은 VITE_ 이름)
    fields: {
      apiKey: "VITE_FIREBASE_API_KEY",
      authDomain: "VITE_FIREBASE_AUTH_DOMAIN",
      projectId: "VITE_FIREBASE_PROJECT_ID",
      storageBucket: "VITE_FIREBASE_STORAGE_BUCKET",
      messagingSenderId: "VITE_FIREBASE_MESSAGING_SENDER_ID",
      appId: "VITE_FIREBASE_APP_ID",
    },
    whenMissing: "예시 데이터(메모리)로 켜짐 — 새로고침하면 처음으로 돌아갑니다",
    guide: "README 「Firebase에 잇기」",
  },
  analytics: {
    label: "Google Analytics",
    fields: { measurementId: "VITE_GA_MEASUREMENT_ID" },
    whenMissing: "방문 통계를 모으지 않음",
    guide: "README 「Google Analytics 잇기」",
  },
} as const satisfies Record<string, EnvGroupSpec>;

/** 선택 값 — 비어 있어도 알림 없음 */
export const OPTIONAL_ENV = {
  /** true면 내 컴퓨터의 Firebase 에뮬레이터에 붙음(docs/recipes/emulator.md) */
  firebaseEmulator: "VITE_FIREBASE_EMULATOR",
} as const;

export type EnvGroupName = keyof typeof ENV_GROUPS;

/** 묶음의 값 — fields의 이름마다 글자 하나 */
export type EnvGroupValues<N extends EnvGroupName> = {
  readonly [F in keyof (typeof ENV_GROUPS)[N]["fields"]]: string;
};

/** 비어 있는 키가 있는 묶음 */
export interface MissingEnvGroup {
  readonly group: EnvGroupName;
  readonly label: string;
  /** 비어 있는 키만 — 묶음의 다른 키는 적혀 있음 */
  readonly keys: readonly string[];
  readonly whenMissing: string;
  readonly guide: string;
}

/** readEnv가 돌려주는 것 — 묶음마다 값(모두 있을 때만, 아니면 null) + 선택 값 + 비어 있는 키 */
export type Env = { readonly [N in EnvGroupName]: EnvGroupValues<N> | null } & {
  readonly firebaseEmulator: boolean;
  readonly missing: readonly MissingEnvGroup[];
};

/** 앞뒤 빈칸을 뺀 글자 — 비었으면 null */
function text(source: EnvSource, key: string): string | null {
  const value = source[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** 값 묶음 → Env. 묶음을 더해도 이 함수는 그대로입니다 */
export function readEnv(source: EnvSource): Env {
  const values: Record<string, Record<string, string> | null> = {};
  const missing: MissingEnvGroup[] = [];

  for (const group of Object.keys(ENV_GROUPS) as EnvGroupName[]) {
    const { label, fields, whenMissing, guide } = ENV_GROUPS[group];
    const found: Record<string, string> = {};
    const empty: string[] = [];
    for (const [field, key] of Object.entries(fields)) {
      const value = text(source, key);
      if (value === null) empty.push(key);
      else found[field] = value;
    }
    values[group] = empty.length === 0 ? found : null;
    if (empty.length > 0) missing.push({ group, label, keys: empty, whenMissing, guide });
  }

  return {
    ...(values as { [N in EnvGroupName]: EnvGroupValues<N> | null }),
    firebaseEmulator: text(source, OPTIONAL_ENV.firebaseEmulator) === "true",
    missing,
  };
}
