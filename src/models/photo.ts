import { defineModel } from "@/shared/data/model.ts";
import { httpsUrl, ref, text } from "@/shared/lib/fields.ts";
import { oldestFirst } from "@/shared/lib/sort.ts";
import type { Entity } from "./entity.ts";

/** 사진 — JSONPlaceholder의 photos처럼 앨범(albumId)에 담김. 이미지 파일은 올리지 않고 주소(url)만 저장 */
export interface PhotoInput {
  albumId: string;
  title: string;
  url: string;
}

export interface Photo extends Entity, PhotoInput {}

/** GET /photos?albumId= (= /albums/:id/photos) */
export type PhotoFilter = Partial<Pick<Photo, "albumId" | "userId">>;

export const photoModel = defineModel<Photo, PhotoInput>({
  fields: {
    albumId: ref("앨범"),
    title: text("사진 이름", 100),
    url: httpsUrl("이미지 주소"),
  },
  editable: ["title", "url"], // 다른 앨범으로 옮기지 않음
  order: oldestFirst,
});
