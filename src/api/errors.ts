import { ValidationError } from "@/shared/lib/fields.ts";
import { josa } from "@/shared/lib/josa.ts";

/** 오류의 종류 — 문장이 아니라 코드로 갈라 볼 때(예 : 이미 가입한 이메일이면 로그인으로) */
export type ApiErrorCode =
  | "invalid-argument"
  | "unauthenticated"
  | "permission-denied"
  | "not-found"
  | "already-exists"
  | "unavailable"
  | "unknown";

/** 데이터 조회부가 던지는 오류는 모두 ApiError — 화면은 message를 그대로 보여 줌 */
export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

/** 구현 둘이 같은 문장을 쓰도록 */
export const apiErrors = {
  unauthenticated: () => new ApiError("unauthenticated", "로그인이 필요합니다."),
  forbidden: () => new ApiError("permission-denied", "권한이 없습니다."),
  notFound: (label: string) => new ApiError("not-found", `${josa(label, "을", "를")} 찾을 수 없습니다.`),
  emailInUse: () => new ApiError("already-exists", "이미 가입한 이메일입니다."),
  wrongCredential: () => new ApiError("unauthenticated", "이메일 또는 비밀번호가 맞지 않습니다."),
};

/** 무엇이 던져졌든 ApiError로 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof ValidationError) return new ApiError("invalid-argument", error.message);
  return new ApiError("unknown", error instanceof Error ? error.message : "알 수 없는 오류가 났습니다.");
}
