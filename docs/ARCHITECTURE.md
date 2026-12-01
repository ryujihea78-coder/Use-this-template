# 짜임

이 저장소는 「화면」과 「데이터를 어디에 저장하는지」를 떼어 놓았습니다. 화면은 데이터 조회부의 계약만 알고, 계약을 Firebase가 채우는지 메모리(예시 데이터)가 채우는지는 모릅니다. 그래서 백엔드를 바꾸거나 데이터 종류를 늘려도 고치는 곳이 정해져 있습니다.

## 1. 층

```
app        라우트 · 레이아웃 · 로그인 가드 · 디자인 토큰
 ↓
pages      주소 하나에 화면 하나 — 기능을 조립
 ↓
features   기능마다 store · 훅 · 화면 부품
 ↓
api        계약 · 저장 정의 · 구현(firebase · memory) · 예시 데이터
 ↓
models     데이터 모양과 규칙
 ↓
shared     ui(화면 부품) · data(데이터 틀) · lib(도구) · config(주소 · 환경 변수) · analytics(방문 통계)
```

위 층만 아래 층을 import합니다. 아래 층은 위 층을 모르므로, 아래 층은 위 층을 고쳐도 바뀌지 않습니다. `scripts/check-layers.mjs`가 import 줄을 읽어 방향과 경계를 검사하고(`npm run check`), 어긴 곳을 `파일:줄`로 알려 줍니다. 검사하는 경계는 `AGENTS.md` 2장에 있습니다.

## 2. 데이터가 흐르는 길 — 글 목록을 예로

```
pages/HomePage.tsx            const posts = usePostList();
  ↓                           <AsyncContent state={posts}>{(items) => <PostList posts={items} />}</AsyncContent>
features/posts/hooks.ts       usePostList(filter) = useResourceList(usePostsStore, filter)
  ↓
features/posts/store.ts       usePostsStore = createResourceStore(api.posts, { order })
  ↓
api/index.ts                  api.posts — Repository<Post, PostInput, PostFilter> (어떤 구현인지 모름)
  ↓
api/firebase/repository.ts    getDocs(query(posts, where("userId", "==", …)))
api/memory/repository.ts      표(Map)에서 filter가 맞는 것
```

쓰기도 같은 길입니다. `usePostMutations().create(input)` → store가 `api.posts.create` → 구현이 `models/post.ts`의 규칙으로 확인하고 저장 → store가 필터가 맞는 목록에 새 글을 넣음(다시 받지 않아도 화면이 바뀜).

## 3. 데이터 조회부(api)

| 파일 | 하는 일 |
|---|---|
| `contracts.ts` | 앱이 바라는 것 — `Api`(auth · users · posts · comments · albums · photos) |
| `resources.ts` | 저장 정의 — 데이터 종류마다 컬렉션 이름 · 모델 규칙 · 함께 지울 데이터 |
| `firebase/repository.ts` | 저장 정의 하나를 받아 Firestore로 Repository를 만드는 제네릭 저장소 |
| `memory/repository.ts` | 같은 일을 메모리 표로 — 권한은 `memory/rules.ts`(firestore.rules와 같은 뜻) |
| `firebase/auth.ts` · `memory/auth.ts` | 로그인 — 가입할 때 누구나 보는 프로필(users)도 만듦 |
| `seed/data.ts` · `seed/run.ts` | 예시 데이터와, 그것을 같은 api로 넣는 차례 |
| `index.ts` | 구현 고르기 — Firebase 값 여섯이 모두 있으면(`env.firebase`) Firebase, 하나라도 비면 메모리 |

계약(`src/shared/data/repository.ts`)은 JSONPlaceholder의 주소와 같은 뜻입니다.

| 계약 | JSONPlaceholder |
|---|---|
| `posts.list({ userId })` | `GET /posts?userId=` |
| `posts.get(id)` | `GET /posts/:id` |
| `posts.create(input)` | `POST /posts` |
| `posts.update(id, patch)` | `PATCH /posts/:id` |
| `posts.remove(id)` | `DELETE /posts/:id` |
| `comments.list({ postId })` | `GET /posts/:id/comments` |
| `photos.list({ albumId })` | `GET /albums/:id/photos` |

구현이 하는 일 :

- 만들기 — 모델 규칙으로 확인한 필드만 저장하고, 만든 사람(`userId`)과 만든 때(`createdAt`)는 구현이 붙임
- 고치기 — 모델의 `editable` 필드만(댓글의 `postId`, 사진의 `albumId`는 만들 때만)
- 지우기 — 저장 정의의 `children`도 함께(글 → 댓글, 앨범 → 사진). Firebase는 writeBatch로 한 번에
- 목록 — filter의 필드마다 같은 값만. 차례는 받은 뒤에 모델의 `order`로 맞춤(Firestore에서 `where`와 `orderBy`를 함께 쓰면 복합 색인을 따로 만들어야 해서)
- 오류 — 모두 `ApiError(code, message)`. 화면은 message를 그대로 보여 주고, 코드는 갈라 볼 때(예 : `already-exists`)

## 4. 모델(models)

`src/models/post.ts` 한 파일에 글의 모양과 규칙이 모두 있습니다.

```ts
export interface PostInput { title: string; body: string }   // 사용자가 보내는 필드
export interface Post extends Entity, PostInput {}            // + id · userId · createdAt
export type PostFilter = Partial<Pick<Post, "userId">>;       // 목록 필터

export const postModel = defineModel<Post, PostInput>({
  fields: { title: text("제목", 100), body: text("본문", 10000) },  // 확인 규칙
  editable: ["title", "body"],                                       // 고칠 수 있는 필드
  order: newestFirst,                                                // 목록 차례
});
```

이 규칙을 세 곳이 같이 씁니다. 입력 칸의 `maxLength`, 두 구현의 확인(실패하면 「제목은 1~100자로 적어 주세요.」), store의 목록 차례입니다. 서버 쪽 확인은 `firestore.rules`가 같은 숫자로 합니다.

## 5. 상태(store)와 훅

- `createResourceStore(api.posts, { order })` — 데이터 한 종류의 Zustand store(DAY 38)
  - `lists` — 필터마다 목록 하나(모든 글 · sky가 쓴 글 …), `items` — id마다 하나
  - 같은 목록을 동시에 두 번 받지 않음. 하나 보기는 목록에서 받은 것을 먼저 보여 주고 새로 받음
  - 쓰기 · 고치기 · 지우기가 성공하면 맞는 목록과 항목을 함께 바꿈
- 불러오는 값은 모두 `Loadable<T>` = `{ data, status, error }`, status는 `"idle" | "loading" | "success" | "error"`
- 훅(DAY 39) — `useResourceList` · `useResourceItem` · `useResourceMutations`를 기능의 `hooks.ts`가 이름 붙여 내보냄(`usePostList` 등). 화면이 열릴 때 받고, 받는 동안에는 전 데이터를 그대로 보여 줌
- 로그인(`features/auth/store.ts`)만 따로 짠 store — 데이터 목록이 아니라 「지금 누가 로그인했는지」라서

## 6. 화면 부품

| 자리 | 무엇 | 규칙 |
|---|---|---|
| `src/shared/ui` | 여러 기능이 쓰는 모양 — Button · ButtonLink · Field · Input · Textarea · Card · Alert · Banner · EmptyState · Spinner · Avatar · Page · Section · AsyncContent · ErrorBoundary | 데이터를 모름. `className`을 받아 `cn()`으로 덧붙임. 갈래는 `cva`의 variants. 색은 토큰 |
| `src/features/<이름>/components` | 한 기능의 데이터를 그리는 부품 — PostCard · CommentList · PhotoGrid … | props로만 그림(store · hooks · api를 import하지 않음 — 층 검사) |
| `src/pages` | 화면 한 장 | 훅을 부르고 부품에 props를 넘김. 다른 기능의 부품은 `ReactNode` 자리로 넘김(예 : `PostArticle`의 `author`에 `<UserName>`) |

- 디자인 토큰 — `src/app/styles.css`의 `@theme`(primary · muted · border · danger · notice …). 이름은 shadcn/ui와 같은 체계(DAY 32)라 나중에 shadcn 부품을 들여와도 색이 맞습니다.
- `<AsyncContent state={…} empty={…}>` — 받는 중이면 Spinner, 실패하면 Alert, 비었으면 empty, 데이터가 있으면 children
- 부품 모아 보기 — `npm run dev` → `/dev/ui`(배포한 사이트에는 없음)

## 7. 데이터와 권한

| 이름 | 필드 | Firestore |
|---|---|---|
| users | id · name · username | `users/{로그인 사용자 id}` — 가입할 때 만듦 |
| posts | id · userId · title · body · createdAt | `posts` |
| comments | id · postId · userId · body · createdAt | `comments` |
| albums | id · userId · title · createdAt | `albums` |
| photos | id · albumId · userId · title · url · createdAt | `photos` — 이미지 파일은 올리지 않고 주소만 |

모두 누구나 읽습니다. 글 · 앨범은 만든 사람만 고치고 지웁니다. 댓글은 로그인하면 있는 글에 쓰고, 쓴 사람이 고치며, 쓴 사람이나 글 쓴 사람이 지웁니다. 사진은 앨범 주인만 더하고 고치고 지웁니다. 같은 규칙이 `firestore.rules`(Firebase)와 `src/api/memory/rules.ts`(예시 데이터)에 있습니다.

## 8. 경로와 설정

- `@/` = `src/` — TypeScript는 `tsconfig.app.json`의 paths, Vite는 `resolve.tsconfigPaths`, Node(`npm run seed`)는 `scripts/alias.mjs`
- 주소 — `src/shared/config/paths.ts`(라우트의 `path`와 링크의 `to()`)
- 환경 변수 — 아래 9장

## 9. 환경 변수와 빠진 키 알림

```
.env.local · Vercel Environment Variables
  ↓  Vite가 빌드할 때 넣음
shared/config/currentEnv.ts   env = readEnv(import.meta.env)      ← import.meta.env를 읽는 곳은 여기 하나
shared/config/env.ts          ENV_GROUPS(키 묶음) · readEnv        ← VITE_ 이름을 적는 곳은 여기 하나
  ↓
api/index.ts                  env.firebase가 있으면 Firebase, 없으면 메모리
app/App.tsx                   initAnalytics(env.analytics?.measurementId)
app/layouts/EnvNotice.tsx     env.missing → 화면 맨 위 Banner(키 이름 · 하는 일 · 읽을 곳)
scripts/seed.ts               readEnv(process.env) — 같은 규칙, 비면 키 이름을 찍고 멈춤
```

- **묶음** — 키는 기능마다 묶습니다(Firebase 여섯 · GA 하나). 묶음 안의 키가 모두 있어야 그 기능이 켜지고(`env.firebase` · `env.analytics`), 하나라도 비면 그 묶음은 `null` · 비어 있는 키만 `env.missing`에 들어갑니다. Firebase 값이 일부만 있으면 Firebase를 켜지 않고 예시 데이터로 켭니다 — 반쯤 적힌 설정으로 Firebase를 부르다 알기 어려운 오류가 나지 않게.
- **알림** — `EnvNotice`는 `env.missing`을 받아 그리기만 합니다(props). 배포한 사이트에서도 보이고, 「닫기」는 지금 열린 동안만 숨깁니다.
- **새 키** — `ENV_GROUPS`에 묶음 하나를 더하면 `readEnv`의 돌려주는 모양(타입)과 알림이 함께 바뀝니다. `readEnv`는 고치지 않습니다(`docs/recipes/add-env-key.md`).
- **검사** — 층 검사가 `VITE_` 이름이 env.ts 밖에 있는지, `import.meta.env`를 currentEnv.ts 밖에서 읽는지 봅니다(`DEV` · `PROD`처럼 Vite가 정한 값은 어디서나).

## 10. 방문 통계(Google Analytics 4)

- `shared/analytics/ga.ts` — `initAnalytics(측정 ID)`가 Google 태그(gtag.js)를 한 번 붙이고 `config`를 부름(첫 화면 page_view). `trackEvent(이름, 값)`은 이벤트 하나. 측정 ID가 없으면 둘 다 아무 일도 하지 않습니다.
- 주소가 바뀔 때의 page_view는 코드에서 보내지 않습니다. GA 향상된 측정이 History API(pushState)를 보고 셉니다 — 코드에서도 보내면 두 번 셉니다(README 4장의 Google 문서).
- 가입 · 로그인 이벤트(`sign_up` · `login`)는 `features/auth/store.ts`가 성공했을 때 보냅니다. 이메일 같은 값은 넣지 않습니다.
- 화면 · 상태 도구를 쓰지 않는 순수 TypeScript라 층 검사가 react · zustand를 막습니다.
