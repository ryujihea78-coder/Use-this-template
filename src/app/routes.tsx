import { useRoutes, type RouteObject } from "react-router";
import { AlbumPage } from "@/pages/AlbumPage.tsx";
import { AlbumsPage } from "@/pages/AlbumsPage.tsx";
import { UiGalleryPage } from "@/pages/dev/UiGalleryPage.tsx";
import { HomePage } from "@/pages/HomePage.tsx";
import { LoginPage } from "@/pages/LoginPage.tsx";
import { MyPage } from "@/pages/MyPage.tsx";
import { NotFoundPage } from "@/pages/NotFoundPage.tsx";
import { PostEditorPage } from "@/pages/PostEditorPage.tsx";
import { PostPage } from "@/pages/PostPage.tsx";
import { SignupPage } from "@/pages/SignupPage.tsx";
import { UserPage } from "@/pages/UserPage.tsx";
import { UsersPage } from "@/pages/UsersPage.tsx";
import { paths } from "@/shared/config/paths.ts";
import { RequireAuth } from "./guards/RequireAuth.tsx";
import { RootLayout } from "./layouts/RootLayout.tsx";

/** 라우트 표 — 주소는 shared/config/paths.ts, 화면은 pages/ */
const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: paths.home.path, element: <HomePage /> },
      { path: paths.post.path, element: <PostPage /> },
      { path: paths.albums.path, element: <AlbumsPage /> },
      { path: paths.album.path, element: <AlbumPage /> },
      { path: paths.users.path, element: <UsersPage /> },
      { path: paths.user.path, element: <UserPage /> },
      { path: paths.login.path, element: <LoginPage /> },
      { path: paths.signup.path, element: <SignupPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: paths.me.path, element: <MyPage /> },
          { path: paths.newPost.path, element: <PostEditorPage /> },
          { path: paths.editPost.path, element: <PostEditorPage /> },
        ],
      },
      // 개발할 때만 — 배포한 사이트에는 없음
      ...(import.meta.env.DEV ? [{ path: paths.uiGallery.path, element: <UiGalleryPage /> }] : []),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export function AppRoutes() {
  return useRoutes(routes);
}
