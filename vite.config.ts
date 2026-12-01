import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // import "@/…" = src/… — tsconfig.app.json의 paths를 그대로 읽음
    tsconfigPaths: true,
  },
  build: {
    // Firebase SDK(로그인 · Firestore)가 커서 한 파일이 500kB를 넘음 — 경고 기준만 올림
    chunkSizeWarningLimit: 1000,
  },
});
