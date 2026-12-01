import type { ReactNode } from "react";
import type { Comment } from "@/models";
import { CommentItem } from "./CommentItem.tsx";

interface CommentListProps {
  comments: Comment[];
  /** 쓴 사람 자리를 그리는 함수 */
  renderAuthor: (comment: Comment) => ReactNode;
  /** 이 댓글을 지울 수 있는지 — 댓글 쓴 사람 · 글 쓴 사람 */
  canDelete: (comment: Comment) => boolean;
  onDelete: (comment: Comment) => void;
}

/** 댓글 목록(먼저 쓴 것이 위) */
export function CommentList({ comments, renderAuthor, canDelete, onDelete }: CommentListProps) {
  return (
    <ul className="space-y-3">
      {comments.map((comment) => (
        <li key={comment.id}>
          <CommentItem
            comment={comment}
            author={renderAuthor(comment)}
            onDelete={canDelete(comment) ? () => onDelete(comment) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
