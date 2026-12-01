import type { Api } from "../contracts.ts";
import { ApiError } from "../errors.ts";
import type { SeedData, SeedUser } from "./data.ts";

export interface SeedReport {
  users: number;
  posts: number;
  albums: number;
  photos: number;
  comments: number;
}

/**
 * 예시 데이터를 「앱이 쓰는 것과 같은 api」로 넣습니다 — 확인 규칙과 보안 규칙(firestore.rules)을 그대로 지납니다.
 * 사람마다 회원가입(이미 있으면 로그인)한 뒤 그 사람으로 글 · 앨범 · 사진 · 댓글을 만듭니다.
 * 데이터가 이미 있으면 겹치지 않게 멈춥니다.
 */
export async function seed(api: Api, data: SeedData, log: (line: string) => void = () => {}): Promise<SeedReport> {
  const [posts, albums] = await Promise.all([api.posts.list(), api.albums.list()]);
  if (posts.length > 0 || albums.length > 0) {
    throw new Error(
      `이미 글 ${posts.length}개 · 앨범 ${albums.length}개가 있습니다 — 예시 데이터는 빈 프로젝트에만 넣습니다.`,
    );
  }

  const session = createSession(api, data.users, log);
  const postIds = new Map<string, string>();
  const albumIds = new Map<string, string>();
  const albumOwners = new Map(data.albums.map((album) => [album.key, album.user]));

  try {
    // 계정과 프로필 먼저
    for (const user of data.users) await session.as(user.key);

    for (const post of data.posts) {
      await session.as(post.user);
      const created = await api.posts.create({ title: post.title, body: post.body });
      postIds.set(post.key, created.id);
    }
    log(`글 ${data.posts.length}개`);

    for (const album of data.albums) {
      await session.as(album.user);
      const created = await api.albums.create({ title: album.title });
      albumIds.set(album.key, created.id);
    }
    log(`앨범 ${data.albums.length}개`);

    for (const photo of data.photos) {
      await session.as(lookup(albumOwners, photo.album, "앨범"));
      await api.photos.create({ albumId: lookup(albumIds, photo.album, "앨범"), title: photo.title, url: photo.url });
    }
    log(`사진 ${data.photos.length}장`);

    for (const comment of data.comments) {
      await session.as(comment.user);
      await api.comments.create({ postId: lookup(postIds, comment.post, "글"), body: comment.body });
    }
    log(`댓글 ${data.comments.length}개`);
  } finally {
    await session.end();
  }

  return {
    users: data.users.length,
    posts: data.posts.length,
    albums: data.albums.length,
    photos: data.photos.length,
    comments: data.comments.length,
  };
}

/** 지금 로그인한 예시 계정을 기억해, 사람이 바뀔 때만 로그아웃 → 로그인 */
function createSession(api: Api, users: SeedUser[], log: (line: string) => void) {
  const byKey = new Map(users.map((user) => [user.key, user]));
  const ready = new Set<string>(); // 계정이 있는 것을 확인한 사람
  let current: string | null = null;

  return {
    async as(key: string) {
      if (current === key) return;
      const user = lookup(byKey, key, "사람");
      if (current) await api.auth.signOut();
      const credentials = { email: user.email, password: user.password };
      if (ready.has(key)) {
        await api.auth.signIn(credentials);
      } else {
        try {
          await api.auth.signUp({ name: user.name, ...credentials });
          log(`가입 ${user.email}`);
        } catch (error) {
          if (!(error instanceof ApiError && error.code === "already-exists")) throw error;
          await api.auth.signIn(credentials);
          log(`이미 있는 계정 ${user.email} — 로그인`);
        }
        ready.add(key);
      }
      current = key;
    },
    async end() {
      if (current) await api.auth.signOut();
      current = null;
    },
  };
}

function lookup<V>(map: Map<string, V>, key: string, label: string): V {
  const value = map.get(key);
  if (value === undefined) throw new Error(`seed/data.ts : 없는 ${label} 「${key}」`);
  return value;
}
