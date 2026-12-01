import type { Album } from "@/models/album.ts";
import type { Comment } from "@/models/comment.ts";
import type { Photo } from "@/models/photo.ts";
import type { Post } from "@/models/post.ts";
import { usernameFromEmail, type AuthUser, type User } from "@/models/user.ts";
import { toApiError } from "../errors.ts";
import { resources, USERS } from "../resources.ts";
import type { SeedData } from "../seed/data.ts";

/**
 * 예시 데이터 모드의 「서버」 — 표(Map)마다 데이터, 계정, 로그인 상태를 메모리에 둡니다.
 * 새로고침하면 처음(예시 데이터)으로 돌아갑니다.
 */
export interface MemoryDatabase {
  /** 이름으로 표 하나 — 없으면 빈 표를 만듦 */
  table<Row>(name: string): Map<string, Row>;
  /** 이메일 → 계정 */
  readonly accounts: Map<string, Account>;
  readonly session: Session;
  /** 만든 때 — ISO 날짜 글자 */
  now(): string;
  /** 실제 서버처럼 잠깐 기다림 — 불러오는 중 화면을 볼 수 있게 */
  wait(): Promise<void>;
}

export interface Account {
  userId: string;
  email: string;
  password: string;
}

export interface Session {
  readonly user: AuthUser | null;
  set(user: AuthUser | null): void;
  subscribe(listener: (user: AuthUser | null) => void): () => void;
}

export interface MemoryDatabaseOptions {
  /** 처음에 넣을 예시 데이터 — 없으면 빈 데이터 */
  seed?: SeedData;
  /** 요청마다 기다리는 시간(ms) */
  latencyMs?: number;
}

export function createMemoryDatabase({ seed, latencyMs = 0 }: MemoryDatabaseOptions = {}): MemoryDatabase {
  const tables = new Map<string, Map<string, unknown>>();
  const db: MemoryDatabase = {
    table<Row>(name: string) {
      let table = tables.get(name);
      if (!table) {
        table = new Map();
        tables.set(name, table);
      }
      return table as Map<string, Row>; // 표마다 한 가지 모양만 넣음
    },
    accounts: new Map(),
    session: createSession(),
    now: () => new Date().toISOString(),
    wait: () => (latencyMs > 0 ? new Promise((resolve) => setTimeout(resolve, latencyMs)) : Promise.resolve()),
  };
  if (seed) loadSeed(db, seed);
  return db;
}

/** 요청 하나 — 잠깐 기다린 뒤 일을 하고, 오류는 ApiError로 바꿔 던짐 */
export async function run<T>(db: MemoryDatabase, task: () => T): Promise<T> {
  await db.wait();
  try {
    return task();
  } catch (error) {
    throw toApiError(error);
  }
}

function createSession(): Session {
  let user: AuthUser | null = null;
  const listeners = new Set<(user: AuthUser | null) => void>();
  return {
    get user() {
      return user;
    },
    set(next) {
      user = next;
      listeners.forEach((listener) => listener(next));
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(user);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** 예시 데이터를 표에 바로 넣음 — 만든 차례대로 1분씩 간격을 두고, 마지막 것이 지금 */
function loadSeed(db: MemoryDatabase, seed: SeedData) {
  const total = seed.posts.length + seed.albums.length + seed.photos.length + seed.comments.length;
  let time = Date.now() - total * 60_000;
  const nextTime = () => new Date((time += 60_000)).toISOString();

  const users = db.table<User>(USERS);
  for (const user of seed.users) {
    db.accounts.set(user.email, { userId: user.key, email: user.email, password: user.password });
    users.set(user.key, { id: user.key, name: user.name, username: usernameFromEmail(user.email) });
  }

  const posts = db.table<Post>(resources.posts.name);
  for (const post of seed.posts) {
    posts.set(post.key, { id: post.key, userId: post.user, title: post.title, body: post.body, createdAt: nextTime() });
  }

  const albums = db.table<Album>(resources.albums.name);
  for (const album of seed.albums) {
    albums.set(album.key, { id: album.key, userId: album.user, title: album.title, createdAt: nextTime() });
  }

  const photos = db.table<Photo>(resources.photos.name);
  seed.photos.forEach((photo, index) => {
    const id = `photo-${index + 1}`;
    const userId = albums.get(photo.album)?.userId ?? "";
    photos.set(id, { id, albumId: photo.album, userId, title: photo.title, url: photo.url, createdAt: nextTime() });
  });

  const comments = db.table<Comment>(resources.comments.name);
  seed.comments.forEach((comment, index) => {
    const id = `comment-${index + 1}`;
    comments.set(id, { id, postId: comment.post, userId: comment.user, body: comment.body, createdAt: nextTime() });
  });
}
