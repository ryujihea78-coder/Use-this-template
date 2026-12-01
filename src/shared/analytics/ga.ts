/**
 * Google Analytics(GA4) — Google 태그(gtag.js)를 한 번 불러오고 이벤트를 보냅니다.
 * 측정 ID가 없으면 아무 일도 하지 않습니다(화면 맨 위 알림에 VITE_GA_MEASUREMENT_ID가 보임).
 *
 * 페이지 조회(page_view)는 직접 보내지 않습니다. 첫 화면은 config가 보내고, 주소가 바뀔 때(React Router의 pushState)는
 * GA 향상된 측정의 「Page changes based on browser history events」가 셉니다(기본으로 켜져 있음).
 * 직접 보내면 두 번 세어지므로 보내지 않습니다 — README 「Google Analytics 잇기」.
 */

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const SCRIPT_URL = "https://www.googletagmanager.com/gtag/js";

/** 붙인 측정 ID — null이면 꺼짐 */
let measurementId: string | null = null;

/** 앱이 켜질 때 한 번(app/App.tsx) — 여러 번 불러도 한 번만 붙습니다 */
export function initAnalytics(id: string | null): void {
  if (id === null || measurementId !== null || typeof document === "undefined") return;
  measurementId = id;

  // Google 태그 코드와 같은 모양 — gtag.js가 읽을 수 있게 arguments를 그대로 dataLayer에 넣음
  const dataLayer = (window.dataLayer ??= []);
  window.gtag = function gtag() {
    dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);

  const script = document.createElement("script");
  script.async = true;
  script.src = `${SCRIPT_URL}?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

/** 켜져 있는지 */
export function isAnalyticsOn(): boolean {
  return measurementId !== null;
}

/**
 * 이벤트 하나 보내기 — 이름은 GA 추천 이벤트(login · sign_up …)나 내가 정한 이름.
 * 이메일 · 이름처럼 사람을 알아볼 수 있는 값은 넣지 않습니다.
 */
export function trackEvent(name: string, params?: Readonly<Record<string, unknown>>): void {
  if (measurementId === null) return;
  window.gtag?.("event", name, params);
}
