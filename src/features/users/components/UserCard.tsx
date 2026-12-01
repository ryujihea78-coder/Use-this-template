import { Link } from "react-router";
import type { User } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { Avatar, Card } from "@/shared/ui";

/** 사람 한 칸 — 누르면 그 사람의 글과 앨범 */
export function UserCard({ user }: { user: User }) {
  return (
    <Link to={paths.user.to(user.id)} className="block">
      <Card interactive className="flex items-center gap-3">
        <Avatar name={user.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">@{user.username}</p>
        </div>
      </Card>
    </Link>
  );
}
