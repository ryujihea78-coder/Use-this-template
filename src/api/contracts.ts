import type { Album, AlbumFilter, AlbumInput } from "@/models/album.ts";
import type { Comment, CommentFilter, CommentInput } from "@/models/comment.ts";
import type { Photo, PhotoFilter, PhotoInput } from "@/models/photo.ts";
import type { Post, PostFilter, PostInput } from "@/models/post.ts";
import type { AuthUser, SignInInput, SignUpInput, User } from "@/models/user.ts";
import type { ReadRepository, Repository } from "@/shared/data/repository.ts";

/**
 * 앱이 데이터 조회부에 바라는 것 — 구현(firebase/ · memory/)은 모두 이 모양을 따릅니다.
 * 화면 · store는 이 계약만 알고, 어떤 구현인지는 모릅니다(index.ts가 고름).
 */

export interface AuthApi {
  /** 로그인 상태가 바뀔 때마다(처음 한 번 포함) listener를 부름 — 돌려받은 함수를 부르면 구독 끝 */
  onChange(listener: (user: AuthUser | null) => void): () => void;
  /** 가입하면 바로 로그인된 채 — 누구나 보는 프로필(users)도 함께 만듦 */
  signUp(input: SignUpInput): Promise<AuthUser>;
  signIn(input: SignInInput): Promise<AuthUser>;
  signOut(): Promise<void>;
}

export interface Api {
  auth: AuthApi;
  users: ReadRepository<User>;
  posts: Repository<Post, PostInput, PostFilter>;
  comments: Repository<Comment, CommentInput, CommentFilter>;
  albums: Repository<Album, AlbumInput, AlbumFilter>;
  photos: Repository<Photo, PhotoInput, PhotoFilter>;
}

/** 지금 켜진 구현 */
export type DataSource = "firebase" | "memory";
