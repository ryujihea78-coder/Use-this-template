import { api } from "@/api";
import { albumModel } from "@/models";
import { createResourceStore } from "@/shared/data/resourceStore.ts";

/** 앨범 — 목록(필터마다) · 하나 보기 · 만들기 · 이름 고치기 · 지우기 */
export const useAlbumsStore = createResourceStore(api.albums, { order: albumModel.order });
