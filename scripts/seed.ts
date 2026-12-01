// 예시 데이터 넣기 — README 「데이터 초기화」
//   npm run seed      .env.local의 Firebase 프로젝트에 넣음(빈 프로젝트에서 한 번)
//   npm run seed:dry  Firebase에 붙지 않고 빈 메모리에 넣어 보며 차례 · 개수만 확인
// 넣는 데이터는 src/api/seed/data.ts, 넣는 차례는 src/api/seed/run.ts
import type { Api } from "@/api/contracts.ts";
import { createFirebaseApi } from "@/api/firebase/index.ts";
import { createMemoryApi } from "@/api/memory/index.ts";
import { seedData } from "@/api/seed/data.ts";
import { seed } from "@/api/seed/run.ts";
import { readEnv } from "@/shared/config/env.ts";

interface Target {
  api: Api;
  label: string;
}

/** 넣을 곳 — Firebase 값이 비어 있으면 비어 있는 키 이름을 돌려줌 */
function chooseTarget(dryRun: boolean): Target | readonly string[] {
  if (dryRun) return { api: createMemoryApi(), label: "빈 메모리(연습)" };
  // 앱과 같은 환경 변수 규칙(src/shared/config/env.ts) — .env.local은 package.json의 --env-file-if-exists가 읽음
  const env = readEnv(process.env);
  if (!env.firebase) return env.missing.find((group) => group.group === "firebase")?.keys ?? [];
  return {
    api: createFirebaseApi({ config: env.firebase, emulator: env.firebaseEmulator }),
    label: `Firebase 프로젝트 ${env.firebase.projectId}${env.firebaseEmulator ? " — 에뮬레이터" : ""}`,
  };
}

async function main(): Promise<number> {
  const target = chooseTarget(process.argv.includes("--dry-run"));
  if (!("api" in target)) {
    console.error(`Firebase 값이 비어 있습니다 — ${target.join(" · ")}`);
    console.error(".env.example을 복사해 .env.local을 만들고 값을 적은 뒤 다시 합니다(README 「Firebase에 잇기」).");
    return 1;
  }
  console.log(`예시 데이터를 넣습니다 → ${target.label}`);
  const report = await seed(target.api, seedData, (line) => console.log(`  ${line}`));
  console.log(
    `끝 — 사람 ${report.users} · 글 ${report.posts} · 앨범 ${report.albums} · 사진 ${report.photos} · 댓글 ${report.comments}`,
  );
  return 0;
}

// Firebase 연결이 열려 있어도 끝나게 exit
main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(`멈춤 — ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  },
);
