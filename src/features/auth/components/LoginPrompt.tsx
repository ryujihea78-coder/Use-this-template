import { Link } from "react-router";
import { paths } from "@/shared/config/paths.ts";

interface LoginPromptProps {
  /** 로그인한 뒤 돌아올 주소 */
  from: string;
  /** 「로그인하면 ○○ 수 있습니다.」의 ○○ */
  action: string;
}

/** 로그인하지 않은 사람에게 — 「로그인하면 댓글을 쓸 수 있습니다.」 */
export function LoginPrompt({ from, action }: LoginPromptProps) {
  return (
    <p className="text-sm text-muted-foreground">
      <Link to={paths.login.to()} state={{ from }} className="font-medium text-foreground underline">
        로그인
      </Link>
      하면 {action} 수 있습니다.
    </p>
  );
}
