import { Link, NavLink, Outlet, useLocation } from "react-router";
import { demoAccount } from "@/api";
import { useAuthActions, useSession } from "@/features/auth";
import { APP_NAME } from "@/shared/config/app.ts";
import { env } from "@/shared/config/currentEnv.ts";
import { paths } from "@/shared/config/paths.ts";
import { cn } from "@/shared/lib/cn.ts";
import { buttonVariants, ErrorBoundary } from "@/shared/ui";
import { EnvNotice } from "./EnvNotice.tsx";

/** 머리말 메뉴 — 메뉴를 더할 때 여기에 한 줄 */
const NAV = [
  { to: paths.home.to(), label: "글", end: true },
  { to: paths.albums.to(), label: "앨범" },
  { to: paths.users.to(), label: "사람" },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-sm", isActive && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground");

/** 머리말 · 본문 틀 — 모든 페이지가 이 안(Outlet)에 그려짐 */
export function RootLayout() {
  const { user } = useSession();
  const { signOut } = useAuthActions();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">
      <EnvNotice missing={env.missing} demoAccount={demoAccount} />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to={paths.home.to()} className="text-lg font-bold">
            {APP_NAME}
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <NavLink to={paths.me.to()} className={navClass}>
                  내 공간
                </NavLink>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  title={user.email}
                  className={buttonVariants({ variant: "ghost", size: "sm", className: "text-sm" })}
                >
                  로그아웃
                </button>
              </>
            ) : (
              <NavLink to={paths.login.to()} className={navClass}>
                로그인
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* 주소가 바뀌면 오류 화면을 풀고 다시 그림 */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
