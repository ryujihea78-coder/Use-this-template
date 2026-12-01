# 새 환경 변수(API 키) 더하기

키 이름 · 쓰임 · 비었을 때 하는 일은 `src/shared/config/env.ts` 한 곳에만 적습니다. 여기에 묶음 하나를 더하면 값 읽기(`env`)와 화면 맨 위 알림이 저절로 따라옵니다. 지도 API 키 `VITE_MAP_API_KEY`를 예로 듭니다.

## 먼저 — 브라우저로 가도 되는 값인가

`VITE_`로 시작하는 값은 빌드할 때 화면 코드에 그대로 들어가 누구나 볼 수 있습니다. Vite 문서(Env Variables and Modes) : 「VITE_* variables should not contain sensitive information such as API keys. The values of these variables are bundled into your source code at build time.」

- 넣어도 되는 것 — 공개용으로 만든 키(Firebase 웹 설정값 · GA 측정 ID · 지도 서비스의 JavaScript 키처럼 도메인으로 막는 키)
- 넣으면 안 되는 것 — 비밀 키 · 결제 키 · DB 비밀번호. 이런 값은 서버가 있어야 숨길 수 있습니다(이 저장소에는 서버가 없음)

## 1. env.ts에 묶음 하나

```ts
// src/shared/config/env.ts — ENV_GROUPS 안에
map: {
  label: "지도",
  fields: { apiKey: "VITE_MAP_API_KEY" },   // 앱에서 쓰는 이름 → .env.local의 키
  whenMissing: "지도를 그리지 않음",
  guide: "README 「환경 변수」",
},
```

- 키가 여럿이 함께 있어야 하는 기능이면 한 묶음의 `fields`에 모두 적습니다(Firebase 여섯처럼). 하나라도 비면 그 묶음은 꺼집니다.
- `readEnv`는 고치지 않습니다. 돌려주는 값에 `env.map`(`{ apiKey: string } | null`)이 저절로 생깁니다.
- 비어도 알릴 필요가 없는 선택 값이면 `OPTIONAL_ENV`에 적고 `readEnv`의 돌려주는 값에 한 줄 더합니다(`firebaseEmulator`처럼).

## 2. 쓰는 곳

```ts
import { env } from "@/shared/config/currentEnv.ts";

const mapKey = env.map?.apiKey ?? null;   // null이면 그 기능을 끄고 안내만 — 알림은 따로 쓰지 않아도 보임
```

- `import.meta.env.VITE_MAP_API_KEY`처럼 직접 읽지 않습니다. `VITE_` 이름을 env.ts 밖에 쓰거나 `import.meta.env`를 currentEnv.ts 밖에서 읽으면 `npm run check`의 층 검사가 줄 번호와 함께 막습니다.
- 바깥 SDK를 부르는 코드는 그 일을 맡는 층에 둡니다(데이터면 `src/api/<구현>/`).

## 3. 적어 둘 곳

- `.env.example` — 같은 키 한 줄과 한 줄 설명(비었을 때 하는 일)
- README 2장 「환경 변수」 표 — 키 · 쓰임 · 비어 있으면
- 배포 — Vercel의 Environment Variables에 같은 이름으로

## 4. 확인

1. 값을 비운 채 `npm run dev` → 화면 맨 위 알림에 「지도 — VITE_MAP_API_KEY → 지도를 그리지 않음」
2. `.env.local`에 값을 적고 개발 서버를 다시 켬(Vite는 켤 때 .env 파일을 읽음) → 알림에서 그 줄이 사라짐
3. `npm run check` 통과
