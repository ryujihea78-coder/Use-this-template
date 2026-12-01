# 새 데이터 종류 더하기

예 : 「북마크(bookmarks)」 — 누구나 보는 링크 모음. 만든 사람만 고치고 지웁니다. 필드는 이름(title) · 주소(url) · 고정(pinned, 참 · 거짓).

데이터 종류가 늘어도 store · Firestore 코드를 새로 짜지 않습니다. 모델과 저장 정의를 한 줄씩 더하면 같은 틀(Repository · createResourceStore · useResource*)이 나머지를 맡습니다. 아래 차례대로, 층을 건너뛰지 않습니다.

## 1. 모양과 규칙 — `src/models/bookmark.ts`

```ts
import { defineModel } from "@/shared/data/model.ts";
import { flag, httpsUrl, text } from "@/shared/lib/fields.ts";
import { newestFirst } from "@/shared/lib/sort.ts";
import type { Entity } from "./entity.ts";

export interface BookmarkInput {
  title: string;
  url: string;
  pinned: boolean;
}

export interface Bookmark extends Entity, BookmarkInput {}

export type BookmarkFilter = Partial<Pick<Bookmark, "userId">>;

export const bookmarkModel = defineModel<Bookmark, BookmarkInput>({
  fields: { title: text("이름", 100), url: httpsUrl("주소"), pinned: flag("고정") },
  editable: ["title", "url", "pinned"],
  order: newestFirst,
});
```

`src/models/index.ts`에 `export * from "./bookmark.ts";`를 더합니다. 필드 규칙은 `src/shared/lib/fields.ts`에 있습니다(text · ref · httpsUrl · flag · email …). 숫자처럼 없는 규칙이 필요하면 같은 모양(parse · read)으로 하나 더 만듭니다.

## 2. 저장 정의 — `src/api/resources.ts`

```ts
bookmarks: defineResource<BookmarkInput>({ name: "bookmarks", label: "북마크", model: bookmarkModel }),
```

지울 때 함께 지울 데이터가 있으면 `children: [{ name: "…", foreignKey: "bookmarkId" }]`.

## 3. 계약 — `src/api/contracts.ts`

`Api`에 한 줄 :

```ts
bookmarks: Repository<Bookmark, BookmarkInput, BookmarkFilter>;
```

## 4. 구현 둘 — 한 줄씩

```ts
// src/api/firebase/index.ts
bookmarks: createFirestoreRepository(ctx, resources.bookmarks),

// src/api/memory/index.ts
bookmarks: createMemoryRepository(db, resources.bookmarks),
```

기본 권한(만들기는 로그인한 사람, 고치기 · 지우기는 만든 사람)과 다른 규칙이 있으면 `src/api/memory/rules.ts`에 `MemoryRules`를 만들어 셋째 인자로 넘깁니다(예 : `commentRules`).

## 5. 보안 규칙 — `firestore.rules`

```
match /bookmarks/{bookmarkId} {
  function validBookmark(data) {
    return data.keys().hasOnly(['userId', 'title', 'url', 'pinned', 'createdAt'])
      && textOk(data.title, 100)
      && urlOk(data.url)
      && data.pinned is bool;
  }
  allow read: if true;
  allow create: if createdByMe() && validBookmark(request.resource.data);
  allow update: if updatedByOwner() && validBookmark(request.resource.data);
  allow delete: if isMe(resource.data.userId);
}
```

글자 수는 1의 규칙과 같게 둡니다. 고친 뒤 Firebase 콘솔 → Firestore Database → 규칙에 붙여 넣고 게시합니다.

## 6. 예시 데이터(선택)

1. `src/api/seed/data.ts` — `SeedBookmark`(user · title · url · pinned)를 만들고 `SeedData`에 `bookmarks`, `seedData`에 몇 개
2. `src/api/memory/database.ts`의 `loadSeed` — 표 `resources.bookmarks.name`에 넣는 반복 하나
3. `src/api/seed/run.ts`의 `seed` — `await session.as(bookmark.user)` 뒤 `api.bookmarks.create(…)` 반복 하나

`npm run seed:dry`로 차례와 개수를 확인합니다.

## 7. 기능 — `src/features/bookmarks/`

```ts
// store.ts
export const useBookmarksStore = createResourceStore(api.bookmarks, { order: bookmarkModel.order });

// hooks.ts
export function useBookmarkList(filter?: BookmarkFilter) {
  return useResourceList(useBookmarksStore, filter);
}
export function useBookmarkMutations() {
  return useResourceMutations(useBookmarksStore);
}
```

- `components/` — `BookmarkList`(props : bookmarks · 고칠 수 있는지 · onTogglePin · onDelete), `BookmarkForm`. props로만 그리고, 칸의 maxLength는 `bookmarkModel.fields`에서 읽습니다.
- `index.ts` — 훅과 부품을 내보냄(store는 내보내지 않음)

## 8. 화면

1. `src/shared/config/paths.ts` — `bookmarks: { path: "/bookmarks", to: () => "/bookmarks" }`
2. `src/pages/BookmarksPage.tsx` — `useBookmarkList()`를 `<AsyncContent>`로 그리고, 고정은 `update(id, { pinned: !bookmark.pinned })`
3. `src/app/routes.tsx` — 라우트 한 줄(로그인해야 열리면 `RequireAuth` 안에)
4. `src/app/layouts/RootLayout.tsx` — `NAV`에 한 줄

## 9. 확인

- `npm run check` — 빠뜨린 곳은 타입 검사가, 층을 건너뛴 import는 층 검사가 알려 줍니다
- `npm run dev` → `/bookmarks`에서 만들기 · 고정 · 지우기, 다른 계정으로 고치기 단추가 없는지
- Firebase 모드 — 규칙을 게시한 뒤 같은 차례로

AI에게 시킬 때 : 「docs/recipes/add-resource.md 차례대로 bookmarks(북마크)를 더해 줘. 끝나면 npm run check」
