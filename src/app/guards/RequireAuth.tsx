import { Navigate, Outlet, useLocation } from "react-router";
import { useSession } from "@/features/auth";
import { paths } from "@/shared/config/paths.ts";
import { Spinner } from "@/shared/ui";

/** 로그인해야 들어가는 라우트를 감쌈(DAY 31 · 35의 PrivateRoute) — 로그인 상태를 읽기 전에는 기다림 */
export function RequireAuth() {
  const { user, ready } = useSession();
  const location = useLocation();

  if (!ready) return <Spinner label="로그인 상태를 확인하는 중…" />;
  if (!user) return <Navigate to={paths.login.to()} replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
