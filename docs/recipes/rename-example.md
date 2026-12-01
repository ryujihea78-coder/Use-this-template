# 예시를 내 서비스의 이름으로 바꾸기

예 : posts(글) → recipes(레시피). 먼저 `docs/PRODUCT.md`의 데이터 표를 채웁니다.

## 이름 하나를 바꿀 때 고칠 곳

| 층 | 파일 | 고칠 것 |
|---|---|---|
| models | `src/models/post.ts` → `recipe.ts` | 타입 이름(Recipe · RecipeInput · RecipeFilter) · `recipeModel` · 필드 · 규칙, `index.ts`의 export |
| api | `src/api/resources.ts` | 키 · `name`(Firestore 컬렉션 이름) · `label` · children의 foreignKey |
| api | `src/api/contracts.ts` | `Api`의 키와 타입 |
| api | `src/api/firebase/index.ts` · `src/api/memory/index.ts` | 키 |
| api | `src/api/memory/rules.ts` | 그 데이터를 쓰는 규칙(댓글의 postId 등) |
| api | `src/api/seed/data.ts` · `memory/database.ts` · `seed/run.ts` | 예시 데이터 |
| features | `src/features/posts/` → `recipes/` | store · hooks(usePostList → useRecipeList) · components · index.ts |
| pages | `src/pages/` | 페이지 이름 · 쓰는 훅 · 화면 글 |
| app · shared | `src/shared/config/paths.ts` · `src/app/routes.tsx` · `RootLayout.tsx`의 NAV | 주소 · 라우트 · 메뉴 |
| 규칙 | `firestore.rules` | match 경로 · 필드 · 글자 수 |

## 쓰지 않는 예시를 지울 때

예 : 앨범 · 사진이 필요 없으면

1. `src/features/albums` · `src/features/photos` 폴더
2. `src/pages/AlbumsPage.tsx` · `AlbumPage.tsx`, `MyPage` · `UserPage`의 앨범 칸
3. `paths.ts`의 album · albums, `routes.tsx`의 라우트, `RootLayout.tsx`의 NAV
4. api — `resources.ts`의 albums · photos, `contracts.ts`의 두 줄, 구현 둘의 두 줄, `memory/rules.ts`의 photoRules
5. 예시 데이터 — `seed/data.ts`의 albums · photos, `memory/database.ts` · `seed/run.ts`의 반복
6. `src/models/album.ts` · `photo.ts`와 `index.ts`의 export
7. `firestore.rules`의 albums · photos

## 끝나면

`npm run check` — 남은 import는 타입 검사가 알려 줍니다. 예시 데이터 모드에서 화면을 눌러 보고, Firebase 모드에서는 고친 규칙을 게시한 뒤 확인합니다.

AI에게 시킬 때 : 「docs/PRODUCT.md를 읽고 docs/recipes/rename-example.md 차례대로 posts를 recipes로 바꿔 줘. 끝나면 npm run check」
