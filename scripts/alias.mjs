// Node로 src의 TypeScript를 바로 돌릴 때(npm run seed) 「@/…」를 src 폴더로 풀어 줍니다.
// Vite(resolve.tsconfigPaths) · TypeScript(paths)의 @/ 와 같은 뜻 — 새 패키지 없이 Node의 registerHooks로
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolved = specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier;
    return nextResolve(resolved, context);
  },
});
