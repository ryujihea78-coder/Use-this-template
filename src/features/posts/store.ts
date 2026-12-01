import { api } from "@/api";
import { postModel } from "@/models";
import { createResourceStore } from "@/shared/data/resourceStore.ts";

/** 글 — 목록(필터마다) · 하나 보기 · 쓰기 · 고치기 · 지우기 */
export const usePostsStore = createResourceStore(api.posts, { order: postModel.order });
