import type { Api } from "../contracts.ts";
import { resources } from "../resources.ts";
import { createFirebaseAuth } from "./auth.ts";
import { createFirebaseContext, type FirebaseApiOptions } from "./context.ts";
import { createFirestoreRepository } from "./repository.ts";
import { createFirebaseUsers } from "./users.ts";

export type { FirebaseApiOptions } from "./context.ts";

/** Firebase(Authentication · Firestore) 구현 — 바깥 서비스를 부르는 코드는 이 폴더에만 있습니다 */
export function createFirebaseApi(options: FirebaseApiOptions): Api {
  const ctx = createFirebaseContext(options);
  return {
    auth: createFirebaseAuth(ctx),
    users: createFirebaseUsers(ctx),
    posts: createFirestoreRepository(ctx, resources.posts),
    comments: createFirestoreRepository(ctx, resources.comments),
    albums: createFirestoreRepository(ctx, resources.albums),
    photos: createFirestoreRepository(ctx, resources.photos),
  };
}
