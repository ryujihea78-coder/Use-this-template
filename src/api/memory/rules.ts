import type { Album } from "@/models/album.ts";
import type { CommentInput } from "@/models/comment.ts";
import type { Entity } from "@/models/entity.ts";
import type { PhotoInput } from "@/models/photo.ts";
import type { Post } from "@/models/post.ts";
import { apiErrors } from "../errors.ts";
import { resources } from "../resources.ts";
import type { MemoryDatabase } from "./database.ts";

/**
 * firestore.rules를 예시 데이터 모드로 옮긴 것 — 같은 경우에 같은 문장으로 막힙니다.
 * 모든 데이터의 기본 : 읽기는 누구나, 만들기는 로그인한 사람, 고치기 · 지우기는 만든 사람(repository.ts).
 * 아래는 데이터마다 더한 규칙입니다.
 */

export interface RuleContext {
  uid: string;
  db: MemoryDatabase;
}

export interface MemoryRules<Input> {
  /** 만들기 전에 — 안 되면 ApiError를 던짐 */
  create?(input: Input, ctx: RuleContext): void;
  /** 지워도 되는지 — 없으면 만든 사람만 */
  remove?(row: Entity & Input, ctx: RuleContext): boolean;
}

/** 로그인한 사람의 id — 없으면 「로그인이 필요합니다.」 */
export function requireUser(db: MemoryDatabase): string {
  const uid = db.session.user?.id;
  if (!uid) throw apiErrors.unauthenticated();
  return uid;
}

export const commentRules: MemoryRules<CommentInput> = {
  // 있는 글에만 씀
  create(input, { db }) {
    if (!db.table(resources.posts.name).has(input.postId)) throw apiErrors.notFound(resources.posts.label);
  },
  // 댓글 쓴 사람 또는 글 쓴 사람이 지움
  remove(comment, { uid, db }) {
    return comment.userId === uid || db.table<Post>(resources.posts.name).get(comment.postId)?.userId === uid;
  },
};

export const photoRules: MemoryRules<PhotoInput> = {
  // 앨범 주인만 더함
  create(input, { uid, db }) {
    const album = db.table<Album>(resources.albums.name).get(input.albumId);
    if (!album) throw apiErrors.notFound(resources.albums.label);
    if (album.userId !== uid) throw apiErrors.forbidden();
  },
};
