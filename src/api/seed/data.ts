/**
 * 예시 데이터 — 여기 한 곳을 고치면 두 곳에 들어갑니다.
 *   예시 데이터 모드(Firebase 값이 없을 때) : 앱이 켜질 때 메모리에 바로 넣음(memory/database.ts)
 *   Firebase : npm run seed 로 한 번 넣음(seed/run.ts — 앱과 같은 api로 넣어 보안 규칙도 그대로 지남)
 *
 * 글 · 앨범은 key로, 댓글 · 사진은 그 key로 서로를 가리킵니다.
 * 배열은 만든 차례(먼저 만든 것이 위) — 목록에서는 새것이 앞에 보입니다.
 * 계정은 개발용입니다. 서비스를 열기 전에 Firebase 콘솔 Authentication에서 지웁니다.
 */

export interface SeedUser {
  key: string;
  name: string;
  email: string;
  password: string;
}

export interface SeedPost {
  key: string;
  user: string; // SeedUser.key
  title: string;
  body: string;
}

export interface SeedAlbum {
  key: string;
  user: string; // SeedUser.key
  title: string;
}

export interface SeedPhoto {
  album: string; // SeedAlbum.key — 사진은 앨범 주인이 올림
  title: string;
  url: string;
}

export interface SeedComment {
  post: string; // SeedPost.key
  user: string; // SeedUser.key
  body: string;
}

export interface SeedData {
  users: SeedUser[];
  posts: SeedPost[];
  albums: SeedAlbum[];
  photos: SeedPhoto[];
  comments: SeedComment[];
}

// Lorem Picsum(picsum.photos)의 사진 주소
const picsum = (id: number) => `https://picsum.photos/id/${id}/600/400`;

export const seedData: SeedData = {
  users: [
    { key: "demo", name: "오즈", email: "demo@example.com", password: "demo1234" },
    { key: "sky", name: "김하늘", email: "sky@example.com", password: "sky12345" },
    { key: "sea", name: "이바다", email: "sea@example.com", password: "sea12345" },
  ],
  posts: [
    {
      key: "sea-first",
      user: "sea",
      title: "처음 할 일",
      body: "docs/PRODUCT.md에 내 서비스를 한 장으로 적고,\nAI에게 「docs/recipes/add-resource.md 차례대로 ○○를 더해 줘」라고 해 보세요.",
    },
    {
      key: "sky-first",
      user: "sky",
      title: "첫 글",
      body: "JSONPlaceholder의 posts처럼 글마다 쓴 사람(userId)이 있습니다.",
    },
    {
      key: "layers",
      user: "demo",
      title: "폴더와 층",
      body: "pages(화면)는 features(기능)를 조립하고, features는 api 계약으로 데이터를 받습니다.\nFirebase를 부르는 코드는 src/api/firebase에만 있고, npm run check가 층을 검사합니다.",
    },
    {
      key: "welcome",
      user: "demo",
      title: "오즈 스타터에 오신 것을 환영합니다",
      body: "이 글은 예시 데이터입니다.\n.env.local에 Firebase 값을 넣고 npm run seed를 하면 같은 데이터가 Firestore에 들어갑니다.",
    },
  ],
  albums: [
    { key: "walk", user: "sky", title: "산책길" },
    { key: "trip", user: "demo", title: "여행" },
  ],
  photos: [
    { album: "walk", title: "강아지", url: picsum(1025) },
    { album: "walk", title: "풍경", url: picsum(1050) },
    { album: "trip", title: "강", url: picsum(1015) },
    { album: "trip", title: "폭포", url: picsum(1039) },
    { album: "trip", title: "숲", url: picsum(1043) },
  ],
  comments: [
    { post: "sky-first", user: "demo", body: "첫 글 축하해요." },
    { post: "layers", user: "sky", body: "화면에서 Firebase를 바로 부르면 npm run check가 실패합니다." },
    { post: "welcome", user: "sky", body: "반갑습니다!" },
    { post: "welcome", user: "sea", body: "잘 쓸게요." },
  ],
};
