import { api } from "@/api";
import { photoModel } from "@/models";
import { createResourceStore } from "@/shared/data/resourceStore.ts";

/** 사진 — 앨범마다 목록(필터 { albumId }) */
export const usePhotosStore = createResourceStore(api.photos, { order: photoModel.order });
