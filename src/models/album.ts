import { defineModel } from "@/shared/data/model.ts";
import { text } from "@/shared/lib/fields.ts";
import { newestFirst } from "@/shared/lib/sort.ts";
import type { Entity } from "./entity.ts";

/** 앨범 — JSONPlaceholder의 albums(userId · id · title) */
export interface AlbumInput {
  title: string;
}

export interface Album extends Entity, AlbumInput {}

/** GET /albums?userId= */
export type AlbumFilter = Partial<Pick<Album, "userId">>;

export const albumModel = defineModel<Album, AlbumInput>({
  fields: {
    title: text("앨범 이름", 100),
  },
  editable: ["title"],
  order: newestFirst,
});
