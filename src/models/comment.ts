import { defineModel } from "@/shared/data/model.ts";
import { ref, text } from "@/shared/lib/fields.ts";
import { oldestFirst } from "@/shared/lib/sort.ts";
import type { Entity } from "./entity.ts";

/** 댓글 — JSONPlaceholder의 comments처럼 글(postId)에 달림 */
export interface CommentInput {
  postId: string;
  body: string;
}

export interface Comment extends Entity, CommentInput {}

/** GET /comments?postId= (= /posts/:id/comments) */
export type CommentFilter = Partial<Pick<Comment, "postId" | "userId">>;

export const commentModel = defineModel<Comment, CommentInput>({
  fields: {
    postId: ref("글"),
    body: text("댓글", 1000),
  },
  editable: ["body"], // 다른 글로 옮기지 않음
  order: oldestFirst,
});
