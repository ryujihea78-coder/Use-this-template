import { defineModel } from "@/shared/data/model.ts";
import { text } from "@/shared/lib/fields.ts";
import { newestFirst } from "@/shared/lib/sort.ts";
import type { Entity } from "./entity.ts";

/** 글 — JSONPlaceholder의 posts(userId · id · title · body)에 만든 때(createdAt)를 더함 */
export interface PostInput {
  title: string;
  body: string;
}

export interface Post extends Entity, PostInput {}

/** GET /posts?userId= */
export type PostFilter = Partial<Pick<Post, "userId">>;

export const postModel = defineModel<Post, PostInput>({
  fields: {
    title: text("제목", 100),
    body: text("본문", 10000),
  },
  editable: ["title", "body"],
  order: newestFirst,
});
