import { useResourceList, useResourceMutations } from "@/shared/data/resourceHooks.ts";
import { useCommentsStore } from "./store.ts";

/** 글 하나의 댓글(GET /posts/:id/comments) */
export function useCommentList(postId: string | undefined) {
  return useResourceList(useCommentsStore, { postId }, { enabled: Boolean(postId) });
}

/** 댓글 쓰기 · 지우기 */
export function useCommentMutations() {
  return useResourceMutations(useCommentsStore);
}
