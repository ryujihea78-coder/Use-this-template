// 층 검사 — import 줄을 읽어 층의 방향과 경계를, 환경 변수를 읽는 자리를 확인합니다(docs/ARCHITECTURE.md). 새 패키지 없이 : npm run check:layers
//
//   app → pages → features → api → models → shared     (위 층만 아래 층을 import)
//
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SRC = "src";

/** 층마다 import해도 되는 층(자기 층 포함) */
const ALLOWED_LAYERS = {
  app: ["app", "pages", "features", "api", "models", "shared"],
  pages: ["pages", "features", "models", "shared"],
  features: ["features", "api", "models", "shared"],
  api: ["api", "models", "shared"],
  models: ["models", "shared"],
  shared: ["shared"],
};

/** 패키지 제한 — 이 패키지는 이 폴더에서만 */
const PACKAGE_ONLY_IN = {
  firebase: ["src/api/firebase"],
};

/** 이 폴더는 이 패키지를 쓰지 않음(화면 · 상태와 상관없이 도는 층) */
const PACKAGE_FORBIDDEN_IN = [
  {
    dirs: ["src/api", "src/models", "src/shared/lib", "src/shared/config", "src/shared/analytics"],
    packages: ["react", "react-dom", "react-router", "zustand"],
  },
];

/** 환경 변수 — 이름(VITE_…)은 ENV_SCHEMA에만, import.meta.env는 ENV_READER에서만 읽음(빠진 키 알림이 저절로 따라오게) */
const ENV_SCHEMA = "src/shared/config/env.ts";
const ENV_READER = "src/shared/config/currentEnv.ts";
const ENV_NAME = /\bVITE_[A-Z0-9_]+/g;
/** Vite가 정한 값(DEV · PROD · MODE · BASE_URL · SSR)은 어디서나 */
const ENV_READ = /import\.meta\.env(?!\.(?:DEV|PROD|MODE|BASE_URL|SSR)\b)/g;

// ---- 파일 읽기 ----

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) out.push(path);
  }
  return out;
}

/** 주석을 빈칸으로 바꿈(글자 수 · 줄 수는 그대로) — 주석 속 예시 코드를 import로 읽지 않게 */
function stripComments(code) {
  let out = "";
  let i = 0;
  const blank = (ch) => (ch === "\n" ? "\n" : " ");
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === "/" && next === "/") {
      // 줄 주석 — 줄 끝까지
      while (i < code.length && code[i] !== "\n") {
        out += " ";
        i += 1;
      }
    } else if (ch === "/" && next === "*") {
      // 덩어리 주석 — */까지
      const end = code.indexOf("*/", i + 2);
      const stop = end === -1 ? code.length : end + 2;
      for (; i < stop; i += 1) out += blank(code[i]);
    } else if (ch === '"' || ch === "'" || ch === "`") {
      // 글자 — 안의 // 는 주석이 아님(예 : "https://…")
      let j = i + 1;
      while (j < code.length && code[j] !== ch) j += code[j] === "\\" ? 2 : 1;
      out += code.slice(i, j + 1);
      i = j + 1;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

const IMPORT =
  /(?:^|[\s;])(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+?\s+from\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;

const lineAt = (code, index) => code.slice(0, index).split("\n").length;

function importsOf(code) {
  const found = [];
  for (const match of code.matchAll(IMPORT)) {
    const line = lineAt(code, match.index) + (match[0].startsWith("\n") ? 1 : 0);
    found.push({ spec: match[1] ?? match[2], line });
  }
  return found;
}

// ---- 주소 풀기 ----

const toPosix = (path) => path.split("\\").join("/");

/** import 주소 → { kind: "src", path } 또는 { kind: "package", name } */
function target(file, spec) {
  if (spec.startsWith("@/")) return { kind: "src", path: `${SRC}/${spec.slice(2)}` };
  if (spec.startsWith(".")) return { kind: "src", path: toPosix(relative(ROOT, resolve(dirname(file), spec))) };
  const parts = spec.split("/");
  return { kind: "package", name: spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0] };
}

const isUnder = (path, dir) => path === dir || path.startsWith(`${dir}/`);
const layerOf = (path) => (isUnder(path, SRC) ? path.split("/")[1] : null);
const featureOf = (path) => (isUnder(path, "src/features") ? path.split("/")[2] : null);

/** 폴더를 import했거나 index 파일을 import했는지 — 기능 · api의 「공개 목록」 */
function isEntry(path, dir) {
  if (path === dir || path === `${dir}/index.ts` || path === `${dir}/index.tsx`) return true;
  return false;
}

// ---- 검사 ----

function check(file) {
  const from = toPosix(relative(ROOT, file));
  const fromLayer = layerOf(from);
  const problems = [];
  const report = (line, spec, why) => problems.push(`${from}:${line}  '${spec}' — ${why}`);
  const code = stripComments(readFileSync(file, "utf8"));

  // 7. 환경 변수 이름은 env.ts 한 곳에만 — 새 키는 ENV_GROUPS에(docs/recipes/add-env-key.md)
  if (from !== ENV_SCHEMA) {
    for (const match of code.matchAll(ENV_NAME)) {
      report(lineAt(code, match.index), match[0], `환경 변수 이름은 ${ENV_SCHEMA}에만 적습니다(docs/recipes/add-env-key.md)`);
    }
  }

  // 8. import.meta.env는 currentEnv.ts에서만 — 나머지는 env(@/shared/config/currentEnv.ts)를 씀
  if (from !== ENV_READER) {
    for (const match of code.matchAll(ENV_READ)) {
      report(lineAt(code, match.index), match[0], `import.meta.env는 ${ENV_READER}에서만 읽습니다 — env를 import해 씀`);
    }
  }

  for (const { spec, line } of importsOf(code)) {
    const to = target(file, spec);

    if (to.kind === "package") {
      const only = PACKAGE_ONLY_IN[to.name];
      if (only && !only.some((dir) => isUnder(from, dir))) {
        report(line, spec, `${to.name}는 ${only.join(" · ")}에서만 씁니다 — 화면 · 상태는 api 계약(@/api)으로`);
      }
      for (const rule of PACKAGE_FORBIDDEN_IN) {
        if (rule.packages.includes(to.name) && rule.dirs.some((dir) => isUnder(from, dir))) {
          report(line, spec, `${rule.dirs.join(" · ")}는 화면 · 상태 도구(${to.name})를 쓰지 않습니다`);
        }
      }
      continue;
    }

    const toLayer = layerOf(to.path);
    if (!fromLayer || !toLayer || !(fromLayer in ALLOWED_LAYERS)) continue;

    // 1. 층의 방향
    if (!ALLOWED_LAYERS[fromLayer].includes(toLayer)) {
      report(line, spec, `${fromLayer}는 ${toLayer}를 import하지 않습니다(위 층 → 아래 층만)`);
      continue;
    }

    // 2. 기능끼리는 서로 모름 — 조립은 pages에서
    const fromFeature = featureOf(from);
    const toFeature = featureOf(to.path);
    if (fromFeature && toFeature && fromFeature !== toFeature) {
      report(line, spec, `기능(${fromFeature})이 다른 기능(${toFeature})을 쓰지 않습니다 — 두 기능을 함께 쓰는 곳은 pages`);
    }

    // 3. 기능의 화면 부품(components)은 props만 — store · hooks · api를 부르지 않음
    if (fromFeature && from.includes("/components/")) {
      const base = `src/features/${fromFeature}`;
      if (isUnder(to.path, `${base}/store.ts`) || isUnder(to.path, `${base}/hooks.ts`) || toLayer === "api") {
        report(line, spec, "기능의 components는 props로만 그립니다 — 데이터는 hooks를 쓰는 pages가 넘김");
      }
    }

    // 4. 기능 · pages · app은 api의 공개 목록(src/api/index.ts)만
    if (toLayer === "api" && fromLayer !== "api" && !isEntry(to.path, "src/api")) {
      report(line, spec, "@/api(src/api/index.ts)만 씁니다 — 구현(firebase · memory)은 index.ts가 고름");
    }

    // 5. pages · app은 기능의 공개 목록(src/features/<이름>/index.ts)만
    if (toFeature && !fromFeature && !isEntry(to.path, `src/features/${toFeature}`)) {
      report(line, spec, `기능은 공개 목록(@/features/${toFeature})으로만 씁니다`);
    }

    // 6. api 안에서 구현끼리는 서로 모름
    for (const [a, b] of [
      ["src/api/firebase", "src/api/memory"],
      ["src/api/memory", "src/api/firebase"],
    ]) {
      if (isUnder(from, a) && isUnder(to.path, b)) report(line, spec, "구현(firebase · memory)끼리는 서로 쓰지 않습니다");
    }
  }
  return problems;
}

const files = walk(join(ROOT, SRC)).filter((file) => statSync(file).isFile());
const problems = files.flatMap(check);

if (problems.length > 0) {
  console.error(`층 검사 실패 ${problems.length}곳\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`층 검사 통과 — 파일 ${files.length}개`);
