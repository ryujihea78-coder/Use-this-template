import { useResourceList, useResourceMutations } from "@/shared/data/resourceHooks.ts";
import { usePhotosStore } from "./store.ts";

/** 앨범 하나의 사진(GET /albums/:id/photos) */
export function usePhotoList(albumId: string | undefined) {
  return useResourceList(usePhotosStore, { albumId }, { enabled: Boolean(albumId) });
}

/** 사진 더하기 · 지우기 */
export function usePhotoMutations() {
  return useResourceMutations(usePhotosStore);
}
