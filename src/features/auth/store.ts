import { create } from "zustand";
import { api } from "@/api";
import type { AuthUser, SignInInput, SignUpInput } from "@/models";
import { trackEvent } from "@/shared/analytics";
import type { Status } from "@/shared/data/loadable.ts";
import { errorMessage } from "@/shared/lib/errors.ts";

interface AuthState {
  user: AuthUser | null;
  /** 처음 로그인 상태를 읽었으면 true — 그 전에는 로그인 화면으로 보내지 않음 */
  ready: boolean;
  /** 가입 · 로그인 · 로그아웃 요청의 상태 */
  status: Status;
  error: string | null;
  /** 로그인 상태 구독 — 앱이 켜질 때 한 번(useAuthListener), 돌려받은 함수로 끝 */
  listen(): () => void;
  signUp(input: SignUpInput): Promise<boolean>;
  signIn(input: SignInInput): Promise<boolean>;
  signOut(): Promise<void>;
  clearError(): void;
}

/** 로그인 상태 — user는 api.auth.onChange가 바꾸고, 요청 함수는 성공 여부만 돌려줌 */
export const useAuthStore = create<AuthState>()((set) => {
  async function request(task: () => Promise<unknown>): Promise<boolean> {
    set({ status: "loading", error: null });
    try {
      await task();
      set({ status: "success" });
      return true;
    } catch (error) {
      set({ status: "error", error: errorMessage(error) });
      return false;
    }
  }

  return {
    user: null,
    ready: false,
    status: "idle",
    error: null,
    listen: () => api.auth.onChange((user) => set({ user, ready: true })),
    // 성공하면 GA 추천 이벤트(sign_up · login)도 보냄 — 측정 ID가 없으면 아무 일도 없음
    signUp: async (input) => {
      const ok = await request(() => api.auth.signUp(input));
      if (ok) trackEvent("sign_up", { method: "email" });
      return ok;
    },
    signIn: async (input) => {
      const ok = await request(() => api.auth.signIn(input));
      if (ok) trackEvent("login", { method: "email" });
      return ok;
    },
    signOut: async () => {
      await request(() => api.auth.signOut());
    },
    clearError: () => set({ status: "idle", error: null }),
  };
});
