import { readEnv } from "./env.ts";

/**
 * 지금 켜진 앱의 환경 변수 — Vite가 .env.local(배포는 Vercel의 Environment Variables)의 VITE_ 값을 넣어 줍니다.
 * 값은 빌드할 때 들어가므로, 값을 바꾸면 개발 서버를 다시 켜거나 다시 배포합니다.
 * import.meta.env를 읽는 곳은 여기 하나입니다(npm run check가 막음).
 */
export const env = readEnv(import.meta.env);
