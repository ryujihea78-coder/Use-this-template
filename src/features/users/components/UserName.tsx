import { Link } from "react-router";
import type { User } from "@/models";
import { paths } from "@/shared/config/paths.ts";

interface UserNameProps {
  user: User | undefined;
  /** true면 사람 페이지로 가는 링크 — 다른 링크 안에서는 false */
  link?: boolean;
}

/** 쓴 사람 이름 */
export function UserName({ user, link = true }: UserNameProps) {
  if (!user) return <span className="text-muted-foreground">알 수 없는 사람</span>;
  if (!link) return <span className="font-medium text-foreground">{user.name}</span>;
  return (
    <Link to={paths.user.to(user.id)} className="font-medium text-foreground hover:underline">
      {user.name}
    </Link>
  );
}
