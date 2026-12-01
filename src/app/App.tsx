import { useEffect } from "react";
import { useAuthListener } from "@/features/auth";
import { initAnalytics } from "@/shared/analytics";
import { env } from "@/shared/config/currentEnv.ts";
import { AppRoutes } from "./routes.tsx";

/** 앱 — 로그인 상태를 구독하고, 방문 통계(GA4)를 켜고, 라우트를 그림 */
export function App() {
  useAuthListener();
  useEffect(() => {
    // 측정 ID가 없으면 아무 일도 하지 않음(화면 맨 위 알림에 보임)
    initAnalytics(env.analytics?.measurementId ?? null);
  }, []);
  return <AppRoutes />;
}
