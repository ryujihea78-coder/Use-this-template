import { albumModel, type AlbumInput } from "@/models/album.ts";
import { commentModel, type CommentInput } from "@/models/comment.ts";
import type { Entity } from "@/models/entity.ts";
import { photoModel, type PhotoInput } from "@/models/photo.ts";
import { postModel, type PostInput } from "@/models/post.ts";
import type { ModelSpec } from "@/shared/data/model.ts";

/**
 * 저장 정의 — 데이터 종류마다 한 줄. 어느 구현(Firebase · 메모리)이든 같은 정의로 동작합니다.
 * 구현의 제네릭 저장소(firebase/repository.ts · memory/repository.ts)가 이것을 읽어
 * 컬렉션 이름 · 확인 규칙 · 고칠 수 있는 필드 · 차례 · 함께 지울 데이터를 정합니다.
 */
export interface ResourceDef<Input> {
  /** Firestore 컬렉션 · 메모리 표 이름 */
  readonly name: string;
  /** 오류 문장에 쓰는 이름 — 「글을 찾을 수 없습니다.」 */
  readonly label: string;
  readonly model: ModelSpec<Entity & Input, Input>;
  /** 지울 때 함께 지울 딸린 데이터 — 글을 지우면 그 글의 댓글도 */
  readonly children?: readonly { readonly name: string; readonly foreignKey: string }[];
}

function defineResource<Input>(def: ResourceDef<Input>): ResourceDef<Input> {
  return def;
}

/** 사람(프로필) 컬렉션 — 가입할 때 auth가 만들고, 읽기만 함 */
export const USERS = "users";

export const resources = {
  posts: defineResource<PostInput>({
    name: "posts",
    label: "글",
    model: postModel,
    children: [{ name: "comments", foreignKey: "postId" }],
  }),
  comments: defineResource<CommentInput>({ name: "comments", label: "댓글", model: commentModel }),
  albums: defineResource<AlbumInput>({
    name: "albums",
    label: "앨범",
    model: albumModel,
    children: [{ name: "photos", foreignKey: "albumId" }],
  }),
  photos: defineResource<PhotoInput>({ name: "photos", label: "사진", model: photoModel }),
};
