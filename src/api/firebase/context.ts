import { initializeApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { apiErrors } from "../errors.ts";

/** Firebase 구현 파일들이 같이 쓰는 것 — 앱 하나에 한 번 만듦 */
export interface FirebaseContext {
  readonly auth: Auth;
  readonly db: Firestore;
  /** 쓰기 · 고치기 · 지우기 전에 — 로그인한 사람의 id(없으면 「로그인이 필요합니다.」) */
  currentUserId(): string;
}

export interface FirebaseApiOptions {
  config: FirebaseOptions;
  /** true면 내 컴퓨터의 에뮬레이터(firebase.json의 포트)에 붙음 */
  emulator?: boolean;
}

export function createFirebaseContext({ config, emulator = false }: FirebaseApiOptions): FirebaseContext {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (emulator) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8085);
  }
  return {
    auth,
    db,
    currentUserId() {
      const uid = auth.currentUser?.uid;
      if (!uid) throw apiErrors.unauthenticated();
      return uid;
    },
  };
}
