import { api } from "@/api";
import { commentModel } from "@/models";
import { createResourceStore } from "@/shared/data/resourceStore.ts";

/** 댓글 — 글마다 목록(필터 { postId }) */
export const useCommentsStore = createResourceStore(api.comments, { order: commentModel.order });
