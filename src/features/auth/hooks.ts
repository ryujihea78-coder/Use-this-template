import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "./store.ts";

/** 앱이 켜질 때 한 번(App.tsx) — 로그인 상태를 구독하고, 꺼질 때 끝냄 */
export function useAuthListener() {
  useEffect(() => useAuthStore.getState().listen(), []);
}

/** 로그인한 사람(없으면 null)과 처음 확인이 끝났는지 */
export function useSession() {
  return useAuthStore(useShallow((state) => ({ user: state.user, ready: state.ready })));
}

/** 로그인한 사람 — 없으면 null */
export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}

/** 이 데이터를 만든 사람이 나인지 — 고치기 · 지우기 단추를 보일 때 */
export function useIsOwner(ownerId: string | undefined): boolean {
  return useAuthStore((state) => state.user !== null && state.user.id === ownerId);
}

/** 가입 · 로그인 · 로그아웃과 요청 상태 */
export function useAuthActions() {
  const actions = useAuthStore(
    useShallow((state) => ({
      signUp: state.signUp,
      signIn: state.signIn,
      signOut: state.signOut,
      pending: state.status === "loading",
      error: state.error,
      clearError: state.clearError,
    })),
  );

  // 로그인 · 가입 화면을 열 때 지난 오류 문장을 지움
  const { clearError } = actions;
  useEffect(() => {
    clearError();
  }, [clearError]);

  return actions;
}
