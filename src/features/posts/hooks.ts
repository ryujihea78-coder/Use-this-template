import type { PostFilter } from "@/models";
import {
  useResourceItem,
  useResourceList,
  useResourceMutations,
  type ListOptions,
} from "@/shared/data/resourceHooks.ts";
import { usePostsStore } from "./store.ts";

/** 글 목록 — usePostList({ userId }) 면 그 사람의 글만(GET /posts?userId=) */
export function usePostList(filter?: PostFilter, options?: ListOptions) {
  return useResourceList(usePostsStore, filter, options);
}

/** 글 하나 */
export function usePost(id: string | undefined) {
  return useResourceItem(usePostsStore, id);
}

/** 글 쓰기 · 고치기 · 지우기 */
export function usePostMutations() {
  return useResourceMutations(usePostsStore);
}
