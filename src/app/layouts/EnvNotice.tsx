import { useState } from "react";
import type { MissingEnvGroup } from "@/shared/config/env.ts";
import { Banner } from "@/shared/ui";

interface EnvNoticeProps {
  /** 비어 있는 키가 있는 묶음(shared/config/env.ts의 readEnv가 만듦) */
  missing: readonly MissingEnvGroup[];
  /** 예시 데이터 모드일 때 첫 예시 계정 */
  demoAccount: { email: string; password: string } | null;
}

/**
 * 비어 있는 환경 변수 알림 — 어떤 키를 빼먹었는지와, 그래서 앱이 어떻게 켜졌는지.
 * 키를 모두 적으면 사라지고, 「닫기」는 지금 열린 동안만 숨깁니다(새로고침하면 다시 보임).
 */
export function EnvNotice({ missing, demoAccount }: EnvNoticeProps) {
  const [open, setOpen] = useState(true);
  if (!open || missing.length === 0) return null;

  return (
    <Banner
      title="비어 있는 환경 변수가 있습니다 — .env.local(배포는 Vercel의 Environment Variables)에 적으면 사라집니다"
      onClose={() => setOpen(false)}
    >
      <ul className="space-y-0.5">
        {missing.map((group) => (
          <li key={group.group} data-env-group={group.group}>
            <span className="font-medium">{group.label}</span>
            {" — "}
            {group.keys.map((key, index) => (
              <span key={key}>
                {index > 0 && " · "}
                <code className="font-mono">{key}</code>
              </span>
            ))}
            {` → ${group.whenMissing} (${group.guide})`}
          </li>
        ))}
      </ul>
      {demoAccount && (
        <p>
          예시 계정 {demoAccount.email} · {demoAccount.password}
        </p>
      )}
    </Banner>
  );
}
