// 방문 통계(Google Analytics 4) — 화면 · 상태 도구 없이 도는 순수 TypeScript(브라우저에서만 붙음)
//   켜기 : app/App.tsx가 initAnalytics(측정 ID) 한 번      이벤트 : trackEvent("sign_up", { method: "email" })
export { initAnalytics, isAnalyticsOn, trackEvent } from "./ga.ts";
