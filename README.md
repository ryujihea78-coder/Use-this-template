# 오즈 스타터 — 가벼운 판 (oz-starter-lite)

화면 · 로그인 · 데이터 저장 · 방문 통계 · 배포까지 갖춘 React 시작 코드입니다. 데이터는 JSONPlaceholder처럼 사람 · 글 · 댓글 · 앨범 · 사진이고, 여기서 출발해 내 서비스의 데이터로 바꿔 나갑니다.

- Vite 8 · React 19 · TypeScript · React Router 8 · Tailwind CSS 4 · Zustand 5 · Firebase 13(Authentication · Firestore) · Google Analytics 4
- 층을 나눈 폴더 — `app` · `pages` · `features` · `api` · `models` · `shared`, 층의 방향은 `npm run check`가 검사
- 데이터 종류마다 같은 틀 — 저장 정의 한 줄로 Firebase · 예시 데이터 구현이 생기고, store · 훅도 한 줄씩
- 환경 변수는 한 곳(`src/shared/config/env.ts`)에서 — 비어 있는 키는 화면 맨 위 알림에 이름으로 보임
- 화면 부품(`src/shared/ui`)과 디자인 토큰(`src/app/styles.css`), 부품 모아 보기(`/dev/ui`)
- AI 코딩 도구가 읽는 `AGENTS.md`

## 1. 바로 켜 보기

```bash
npm install
npm run dev
```

http://localhost:5173 — 환경 변수가 없어도 켜집니다. 머리말 위 노란 알림에 비어 있는 키 이름과 그래서 앱이 어떻게 켜졌는지가 보입니다(2장). Firebase 값이 없으면 예시 데이터로 켜지고, 예시 계정은 demo@example.com · demo1234(그 밖에 sky@example.com · sky12345, sea@example.com · sea12345)입니다. 예시 데이터는 메모리에만 있어 새로고침하면 처음으로 돌아갑니다.

Node.js 22.18 이상이 필요합니다(`npm run seed`가 TypeScript 파일을 Node로 바로 돌림).

## 2. 환경 변수

`.env.example`을 복사해 `.env.local`을 만들고 `=` 뒤에 값을 적습니다. `.env.local`은 git에 올라가지 않습니다.

```bash
cp .env.example .env.local
```

| 키 | 쓰임 | 비어 있으면 |
|---|---|---|
| `VITE_FIREBASE_API_KEY` · `VITE_FIREBASE_AUTH_DOMAIN` · `VITE_FIREBASE_PROJECT_ID` · `VITE_FIREBASE_STORAGE_BUCKET` · `VITE_FIREBASE_MESSAGING_SENDER_ID` · `VITE_FIREBASE_APP_ID` | Firebase 웹 앱의 firebaseConfig(3장) | 예시 데이터(메모리)로 켜짐 — 여섯 가운데 하나만 비어도 |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics 4의 측정 ID(4장) | 방문 통계를 모으지 않음 |
| `VITE_FIREBASE_EMULATOR` | 선택 — `true`면 내 컴퓨터의 Firebase 에뮬레이터에 붙음 | 알림 없음 |

- **알림** — 비어 있는 키가 있으면 화면 맨 위에 묶음마다 키 이름 · 하는 일 · 읽을 곳이 보입니다. 키를 모두 적으면 사라지고, 「닫기」는 지금 열린 동안만 숨깁니다(새로고침하면 다시 보임). 배포한 사이트에서도 보이므로 Vercel에 넣는 것을 빠뜨렸을 때도 알 수 있습니다.
- **값을 바꾸면** — Vite는 빌드할 때 값을 넣으므로 개발 서버를 다시 켜고, 배포는 다시 합니다.
- **키를 더할 때** — 키 이름 · 쓰임 · 비었을 때 하는 일은 `src/shared/config/env.ts` 한 곳에만 적습니다. 다른 파일에 `VITE_` 이름을 쓰면 `npm run check`가 막습니다(`docs/recipes/add-env-key.md`).

## 3. Firebase에 잇기

1. Firebase 콘솔(https://console.firebase.google.com)에서 프로젝트를 만들고 웹 앱을 추가해 firebaseConfig 값을 복사합니다(수업 DAY 33과 같은 차례).
2. Authentication → 로그인 방법에서 이메일/비밀번호를 사용 설정합니다.
3. Firestore Database를 만들고(DAY 34), 규칙 탭에 `firestore.rules` 내용을 붙여 넣고 게시합니다.
4. `.env.local`의 `VITE_FIREBASE_…` 여섯에 firebaseConfig 값을 적습니다(2장).
5. `npm run dev` — 알림에서 Firebase 줄이 사라지면 Firebase로 켜진 것입니다. 처음에는 데이터가 비어 있습니다(5장).

## 4. Google Analytics 잇기

1. https://analytics.google.com 에서 속성을 만들고 웹 데이터 스트림을 추가합니다(GA 도움말 「Set up Analytics for a website and/or app」 — https://support.google.com/analytics/answer/9304153). 스트림을 만들 때 향상된 측정(Enhanced measurement)은 켠 채로 둡니다.
2. 측정 ID(G-로 시작)를 복사합니다. GA 도움말(https://support.google.com/analytics/answer/12270356) : 「In Admin, under Data collection and modification, click Data streams.」 → 「Select the Web tab.」 → 「Click the web data stream.」 → 「Find the measurement ID in the first row of the stream details.」
3. `.env.local`의 `VITE_GA_MEASUREMENT_ID`에 적고 개발 서버를 다시 켭니다 — 알림에서 Google Analytics 줄이 사라집니다.
4. GA의 보고서 → 실시간(Realtime)에서 들어온 것을 봅니다. 도움말 : 「Data collection may take up to 30 minutes to begin.」

코드가 하는 일(`src/shared/analytics/ga.ts`) :

- 앱이 켜질 때 한 번 Google 태그(`https://www.googletagmanager.com/gtag/js?id=측정 ID`)를 붙이고 `gtag('js', …)` · `gtag('config', 측정 ID)`를 부릅니다. config가 첫 화면의 page_view를 보냅니다.
- **주소가 바뀔 때의 page_view는 코드에서 보내지 않습니다.** React Router는 주소를 바꿀 때 History API(pushState)를 쓰고, GA 문서는 이런 앱에 향상된 측정을 권합니다 — 「Browser history changes (recommended): If your SPA uses the History API, specifically the pushState() and replaceState() method to update screens, use this option.」(https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications). 향상된 측정의 페이지 조회(Page views)는 「This measurement option listens for pushState, popState, and replaceState.」(https://support.google.com/analytics/answer/9216061)이고, 기본으로 켜져 있습니다 — 「By default, Enhanced Measurement listens for history events, like those used in single-page applications」(위 views 문서).
- 코드에서도 page_view를 보내면 두 번 세어집니다 — 「If you send manual pageviews without disabling pageview measurement, you may end up with duplicate pageviews.」(https://developers.google.com/analytics/devguides/collection/ga4/views). 그래서 GA의 이 설정은 켜 둡니다(위 SPA 문서의 차례) : 「In Admin, under Data collection and modification, click Data Streams > Web.」 → 「Under Page Views, click Show advanced settings. Make sure to enable both Page loads and Page changes based on browser history events.」
- 이벤트 — 가입 · 로그인이 성공하면 GA 추천 이벤트 `sign_up` · `login`(`{ method: "email" }`)을 보냅니다(`features/auth/store.ts`, 이벤트 이름 · 매개변수는 https://developers.google.com/analytics/devguides/collection/ga4/reference/events). 다른 이벤트는 `trackEvent("이름", { … })`. 이메일 · 이름처럼 사람을 알아볼 수 있는 값은 넣지 않습니다.
- 측정 ID가 없으면 태그를 붙이지 않고 `trackEvent`도 아무 일도 하지 않습니다.

알아 둘 것 :

- 개발 중 방문까지 세지 않으려면 `.env.local`은 비워 두고 Vercel에만 넣습니다(그러면 개발 화면 알림에 GA 줄이 보이는 것이 정상).
- Google 태그 문서(https://developers.google.com/tag-platform/gtagjs/reference)는 지금 `gtag('config')`를 deprecated로 적고 태그 설정 화면을 권하면서도, 「If you are using gtag.js today and use gtag('config') commands, you do not need to retag your website. Your setup will continue working as it does today.」라고 적습니다. GA4의 측정 문서가 측정 ID와 config로 설명하므로 이 저장소는 config를 씁니다.
- 방문자 동의 — GA 개발 문서 : 「You are responsible for complying with all applicable privacy laws and regulations, including obtaining necessary user consent for data collection and usage.」 서비스를 열기 전에 개인정보 처리방침에 방문 통계를 적습니다.

## 5. 데이터 초기화

예시 데이터는 `src/api/seed/data.ts` 한 곳에 있습니다. 여기를 고치면 두 곳에 같이 들어갑니다.

| 켜진 곳 | 언제 들어가나 |
|---|---|
| 예시 데이터 모드 | 앱이 켜질 때마다 자동으로(새로고침하면 처음으로) |
| Firebase | `npm run seed`를 한 번 — 빈 프로젝트에서 |

### Firebase에 예시 데이터 넣기

3장의 1~4를 마친 뒤(이메일/비밀번호 사용 설정 · 규칙 게시 · `.env.local`) :

```bash
npm run seed
```

- 앱과 같은 api로 넣습니다. 사람마다 회원가입(이미 있으면 로그인)한 뒤 그 사람으로 글 · 앨범 · 사진 · 댓글을 만들어, 보안 규칙(`firestore.rules`)을 그대로 지납니다.
- Firebase 값이 비어 있으면 비어 있는 키 이름을 알려 주고 멈춥니다. 글이나 앨범이 이미 있어도 겹치지 않게 멈춥니다.
- 무엇이 들어갈지만 먼저 보려면 `npm run seed:dry` — Firebase에 붙지 않고 빈 메모리에 넣어 보며 차례와 개수를 보여 줍니다.

### 처음부터 다시

Firebase 콘솔에서 Firestore Database의 `users` · `posts` · `comments` · `albums` · `photos` 컬렉션을 지우고, Authentication → 사용자에서 예시 계정 셋을 지운 뒤 `npm run seed`를 다시 합니다.

예시 계정은 개발용입니다. 서비스를 열기 전에 Authentication에서 지웁니다.

### 내 데이터로 바꾸기

- 내용만 바꿀 때 — `src/api/seed/data.ts`의 글 · 앨범 · 사진 · 댓글을 고칩니다. 배열은 만든 차례(먼저 만든 것이 위)이고, 글 · 앨범은 `key`로 서로를 가리킵니다.
- 새 데이터 종류를 넣을 때 — `docs/recipes/add-resource.md`의 「예시 데이터」 단계.

## 6. 폴더

```
src/
  app/          앱 조립 — 라우트(routes.tsx) · 레이아웃 · 환경 변수 알림(layouts/EnvNotice) · 로그인 가드 · 디자인 토큰(styles.css)
  pages/        주소 하나에 화면 하나 — 기능의 훅과 부품을 조립
  features/     기능마다 한 폴더 — auth · users · posts · comments · albums · photos
    posts/
      store.ts        상태(Zustand) — createResourceStore 한 줄
      hooks.ts        화면이 쓰는 훅 — usePostList · usePost · usePostMutations
      components/     이 기능의 화면 부품 — props로만 그림
      index.ts        공개 목록 — 밖에서는 여기서만 꺼내 씀
  api/          데이터 조회부
    contracts.ts      앱이 바라는 것(Api)
    resources.ts      저장 정의 — 데이터 종류마다 한 줄
    firebase/         Firebase 구현(바깥 서비스를 부르는 곳은 여기뿐)
    memory/           예시 데이터 구현(같은 규칙 · 권한)
    seed/             예시 데이터와 넣는 차례
    index.ts          구현 고르기(Firebase 값 여섯이 모두 있는지)
  models/       데이터 모양과 규칙(글자 수 · 고칠 수 있는 필드 · 차례)
  shared/       어디서나 쓰는 것
    ui/               화면 부품 — Button · Field · Card · Banner · AsyncContent …
    data/             데이터 틀 — Repository 계약 · Loadable · createResourceStore · 훅
    lib/              작은 도구 — cn · 필드 규칙 · 날짜 · 정렬
    config/           앱 이름 · 주소(paths.ts) · 환경 변수(env.ts — 키 목록, currentEnv.ts — 지금 값)
    analytics/        방문 통계(GA4) — Google 태그 붙이기 · 이벤트 보내기
scripts/        check-layers.mjs(층 검사) · seed.ts(예시 데이터 넣기) · alias.mjs
firestore.rules 보안 규칙 — Firebase 콘솔에 붙여 넣고 게시
docs/           PRODUCT.md(내 서비스 한 장) · ARCHITECTURE.md(짜임) · DEPLOY.md · recipes/
```

## 7. 데이터가 흐르는 길

```
pages          화면 — 훅을 부르고 부품에 props를 넘김
  ↓
features       훅(hooks.ts) → store(Zustand)
  ↓
api            계약(Api) — 어떤 구현인지 모름
  ↓
firebase/ · memory/   같은 저장 정의(resources.ts)로 동작
```

화면은 Firebase를 모릅니다. 다른 백엔드로 바꿀 때는 `src/api`에 구현을 하나 더 만들고 `src/api/index.ts`에서 고릅니다. 자세한 것은 `docs/ARCHITECTURE.md`.

## 8. 명령

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run check` | lint(oxlint) · 층 검사 · 타입 검사 · build — 고친 뒤 한 번 |
| `npm run seed` | Firebase에 예시 데이터 넣기(5장) |
| `npm run seed:dry` | 넣을 예시 데이터를 메모리에서 미리 보기 |
| `npm run build` | 배포할 `dist/` |
| `npm run preview` | `dist/` 미리 보기 |

## 9. 주소

| 주소 | 화면 |
|---|---|
| `/` · `/posts/:id` | 글 목록 · 글과 댓글 |
| `/albums` · `/albums/:id` | 앨범 목록 · 앨범의 사진 |
| `/users` · `/users/:id` | 사람 목록 · 한 사람의 글과 앨범 |
| `/me` · `/me/posts/new` · `/me/posts/:id/edit` | 내 공간, 글 쓰기 · 고치기(로그인해야 열림) |
| `/login` · `/signup` | 로그인 · 회원가입 |
| `/dev/ui` | 화면 부품 모아 보기(`npm run dev`에서만) |

주소는 `src/shared/config/paths.ts` 한 곳에서 정합니다.

## 10. 내 서비스로 바꾸기

1. `docs/PRODUCT.md`를 내 서비스로 채웁니다.
2. 필요한 안내를 고릅니다.
   - 새 데이터 종류 — `docs/recipes/add-resource.md`
   - 예시(posts 등)의 이름 바꾸기 · 지우기 — `docs/recipes/rename-example.md`
   - 화면 부품 만들기 · 색 바꾸기 — `docs/recipes/add-component.md`
   - 새 환경 변수(API 키) 더하기 — `docs/recipes/add-env-key.md`
3. AI에게 시킬 때 : 「docs/PRODUCT.md를 읽고 docs/recipes/add-resource.md 차례대로 bookmarks(북마크)를 더해 줘. 끝나면 npm run check」

## 11. 배포

`docs/DEPLOY.md` — Vercel. Environment Variables에 `.env.local`과 같은 키를 넣습니다(빠뜨리면 배포한 화면 맨 위 알림에 보임). `vercel.json`이 어느 주소로 들어와도 화면을 돌려줘 `/posts/…`를 새로고침해도 열립니다.

## 라이선스

MIT — 자기 서비스에 그대로 써도 됩니다.
