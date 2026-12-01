import { Link } from "react-router";
import type { Post, User } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { formatDate } from "@/shared/lib/format.ts";
import { Card } from "@/shared/ui";

interface PostCardProps {
  post: Post;
  author: User | undefined;
}

/** 글 목록의 한 칸 — 제목 · 본문 앞부분 · 쓴 사람 · 날짜 */
export function PostCard({ post, author }: PostCardProps) {
  return (
    <Link to={paths.post.to(post.id)} className="block">
      <Card interactive>
        <h2 className="font-semibold">{post.title}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.body}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {author?.name ?? "알 수 없는 사람"} · {formatDate(post.createdAt)}
        </p>
      </Card>
    </Link>
  );
}
