/**
 * 주소 한 곳 — 라우트(app/routes.tsx)는 path를, 링크는 to()를 씁니다.
 * 주소를 바꿀 때 여기만 고치면 라우트와 링크가 함께 바뀝니다.
 */
export const paths = {
  home: { path: "/", to: () => "/" },
  post: { path: "/posts/:id", to: (id: string) => `/posts/${id}` },
  albums: { path: "/albums", to: () => "/albums" },
  album: { path: "/albums/:id", to: (id: string) => `/albums/${id}` },
  users: { path: "/users", to: () => "/users" },
  user: { path: "/users/:id", to: (id: string) => `/users/${id}` },
  login: { path: "/login", to: () => "/login" },
  signup: { path: "/signup", to: () => "/signup" },

  // 로그인해야 열림
  me: { path: "/me", to: () => "/me" },
  newPost: { path: "/me/posts/new", to: () => "/me/posts/new" },
  editPost: { path: "/me/posts/:id/edit", to: (id: string) => `/me/posts/${id}/edit` },

  // 개발할 때만(npm run dev) — 화면 부품 모음
  uiGallery: { path: "/dev/ui", to: () => "/dev/ui" },
} as const;
