# AGENTS.md — oz-starter-lite

AI 코딩 도구(Codex · Claude Code 등)가 이 저장소에서 일하기 전에 읽는 파일입니다. 사람도 같은 규칙을 따릅니다.

## 1. 이 저장소

- 아이디어를 화면 · 로그인 · 저장 · 배포 주소까지 가장 짧게 검증하는 React 시작 코드
- 스택 : Vite 8 · React 19 · TypeScript · React Router 8 · Tailwind CSS 4 · Zustand 5 · Firebase 13(Authentication · Firestore) · Google Analytics 4 · Vercel
- 예시 데이터 : JSONPlaceholder처럼 사람(users) · 글(posts) · 댓글(comments) · 앨범(albums) · 사진(photos)
- 서비스 기획은 `docs/PRODUCT.md` — 일을 시작하기 전에 먼저 읽음
- 짜임의 까닭은 `docs/ARCHITECTURE.md`

## 2. 층

위 층만 아래 층을 import합니다. `npm run check`의 층 검사(`scripts/check-layers.mjs`)가 어긴 줄을 알려 줍니다.

| 층 | 폴더 | 하는 일 | import해도 되는 층 |
|---|---|---|---|
| app | `src/app` | 라우트 · 레이아웃 · 로그인 가드 · 디자인 토큰 | 아래 모두 |
| pages | `src/pages` | 주소 하나에 화면 하나. 기능의 훅과 부품을 조립 | features · models · shared |
| features | `src/features/<이름>` | 기능 하나의 store · 훅 · 화면 부품 | api · models · shared |
| api | `src/api` | 데이터 조회부 — 계약 · 저장 정의 · 구현 · 예시 데이터 | models · shared |
| models | `src/models` | 데이터 모양과 규칙 | shared |
| shared | `src/shared` | 화면 부품(ui) · 데이터 틀(data) · 도구(lib) · 설정(config — 주소 · 환경 변수) · 방문 통계(analytics) | shared |

층 검사가 함께 보는 경계 :

- `firebase` 패키지는 `src/api/firebase`에서만
- `src/api` · `src/models` · `src/shared/lib` · `src/shared/config` · `src/shared/analytics`는 react · zustand · react-router를 쓰지 않음(화면 없이 돎 — `npm run seed`는 Node)
- 환경 변수 이름(`VITE_…`)은 `src/shared/config/env.ts`에만, `import.meta.env`는 `src/shared/config/currentEnv.ts`에서만 읽음(Vite가 정한 `DEV` · `PROD` · `MODE` · `BASE_URL` · `SSR`은 어디서나)
- 기능끼리는 서로 import하지 않음 — 두 기능을 함께 쓰는 곳은 pages
- 기능의 `components/`는 store · hooks · api를 import하지 않음 — props로만 그림
- pages · app은 기능의 공개 목록(`@/features/<이름>`)만, 기능 · pages · app은 api의 공개 목록(`@/api`)만
- `src/api/firebase`와 `src/api/memory`는 서로 import하지 않음

## 3. 명령

- 설치 `npm ci` — package-lock.json 그대로
- 개발 `npm run dev` → http://localhost:5173 (Firebase 값이 없으면 예시 데이터 — 비어 있는 키는 화면 맨 위 알림에 이름으로)
- 확인 `npm run check` — lint(oxlint) · 층 검사 · 타입 검사(`tsc -b`) · build
- 예시 데이터 `npm run seed`(Firebase) · `npm run seed:dry`(메모리에서 미리 보기)

## 4. 규칙

1. **비밀값** — 저장소에는 `.env.example`만 둔다. `.env.local` · 비밀번호 · 서비스 계정 키는 코드 · 문서 · 대화에 넣지 않는다. Firebase 웹 설정값(apiKey 등)은 브라우저로 가는 값이라 숨길 수 없고, 누가 무엇을 읽고 쓰는지는 `firestore.rules`가 정한다.
2. **데이터의 길** — pages는 기능의 훅만, 훅은 store만, store는 `@/api`의 계약만 쓴다. 바깥 서비스를 부르는 코드는 `src/api/<구현>/`에만 둔다.
3. **새 데이터 종류** — `docs/recipes/add-resource.md` 차례대로 : models → resources.ts → contracts.ts → 구현 둘(firebase · memory) → firestore.rules → (예시 데이터) → features → pages · 주소 · 라우트.
4. **같은 틀을 쓴다** — 읽고 쓰는 데이터는 `Repository` 계약 · `createResourceStore` · `useResource*` 훅으로 만든다. 데이터마다 store나 Firestore 코드를 따로 짜지 않는다. 틀에 없는 일(예 : 좋아요 수 올리기)이 필요하면 계약에 함수를 더하고 구현 둘에 같이 넣는다.
5. **규칙은 한 곳** — 글자 수 · 고칠 수 있는 필드 · 목록 차례는 `src/models/`에. 입력 칸의 maxLength도 거기서 읽는다. 바꾸면 `firestore.rules`의 숫자와 `src/api/memory/rules.ts`를 같이 고친다.
6. **화면 부품** — 여러 기능이 쓰는 모양은 `src/shared/ui`(cva로 갈래, `cn`으로 className 덧붙이기, 색은 토큰). 한 기능의 부품은 `features/<이름>/components`. 다른 기능의 부품이 들어갈 자리는 `ReactNode` props로 받고 pages에서 채운다. 새 부품은 `/dev/ui`에 한 줄 더한다(`docs/recipes/add-component.md`).
7. **불러오는 값** — `Loadable<T>`(`{ data, status, error }`)를 `<AsyncContent>`로 그린다. 받는 중 · 오류 · 비었음 처리를 페이지마다 따로 쓰지 않는다.
8. **주소** — `src/shared/config/paths.ts`에서만 정한다. 라우트는 `path`, 링크는 `to()`.
9. **import** — 같은 기능 · 같은 층 안은 상대 경로, 다른 층은 `@/`. 파일에는 확장자(`.ts` · `.tsx`)를 붙인다. 공개 목록은 폴더로 : `@/api` · `@/models` · `@/shared/ui` · `@/features/<이름>`.
10. **이름** — 컴포넌트는 named export(`export function PostCard`), 파일 이름은 컴포넌트와 같게. 화면 글 · 주석은 한국어, 코드 이름은 영어.
11. **패키지** — package.json의 판은 묻고 올린다. 새 패키지를 더하면 까닭을 적는다.
12. **환경 변수** — 새 키는 `src/shared/config/env.ts`의 `ENV_GROUPS`에만 더한다(키 이름 · 쓰임 · 비었을 때 하는 일). 값 읽기와 화면 맨 위 알림이 저절로 따라온다. 다른 파일은 `env`(`@/shared/config/currentEnv.ts`)의 값만 쓴다. `.env.example`과 README 2장 표도 같이 고친다(`docs/recipes/add-env-key.md`).
13. **방문 통계** — 이벤트는 `trackEvent`(`@/shared/analytics`)로 보낸다. page_view는 코드에서 보내지 않는다(GA 향상된 측정이 주소 바뀜을 셈 — 보내면 두 번 셈, README 4장). 이메일 · 이름처럼 사람을 알아볼 수 있는 값은 이벤트에 넣지 않는다.
14. **한 번에 한 기능** — 관계없는 파일은 고치지 않는다.

## 5. 끝났다고 말하기 전에

- `npm run check` 통과
- 화면을 어떻게 확인했는지 — 예시 데이터 모드(`npm run dev`)에서 어느 주소에서 무엇을 눌렀는지
- 바뀐 docs(PRODUCT · ARCHITECTURE · recipes)
- Firebase 콘솔 · GA · Vercel에서 사람이 할 일(규칙 게시 · 새 환경 변수 넣기 등)은 따로 적음

## 6. 자주 하는 일 → `docs/recipes/`

- `add-resource.md` — 새 데이터 종류 더하기(예 : 할 일)
- `add-component.md` — 화면 부품 만들기 · 색 바꾸기
- `rename-example.md` — 예시(posts 등)를 내 서비스의 이름으로 바꾸기 · 쓰지 않는 예시 지우기
- `add-env-key.md` — 새 환경 변수(API 키) 더하기 — 비면 화면 알림에 저절로
- `emulator.md` — 내 컴퓨터의 Firebase 에뮬레이터로 켜기(선택)
