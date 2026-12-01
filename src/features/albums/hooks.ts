import type { AlbumFilter } from "@/models";
import {
  useResourceItem,
  useResourceList,
  useResourceMutations,
  type ListOptions,
} from "@/shared/data/resourceHooks.ts";
import { useAlbumsStore } from "./store.ts";

/** 앨범 목록 — useAlbumList({ userId }) 면 그 사람의 앨범만(GET /albums?userId=) */
export function useAlbumList(filter?: AlbumFilter, options?: ListOptions) {
  return useResourceList(useAlbumsStore, filter, options);
}

/** 앨범 하나 */
export function useAlbum(id: string | undefined) {
  return useResourceItem(useAlbumsStore, id);
}

/** 앨범 만들기 · 이름 고치기 · 지우기 */
export function useAlbumMutations() {
  return useResourceMutations(useAlbumsStore);
}
