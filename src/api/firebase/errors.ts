import { FirebaseError } from "firebase/app";
import { ApiError, apiErrors, toApiError, type ApiErrorCode } from "../errors.ts";

// Firebase 오류 코드 → 앱의 오류. 예시 데이터 구현과 같은 문장이 나오게 맞춤
const KNOWN: Record<string, () => ApiError> = {
  "auth/invalid-credential": apiErrors.wrongCredential,
  "auth/email-already-in-use": apiErrors.emailInUse,
  "auth/invalid-email": () => new ApiError("invalid-argument", "이메일 형식이 아닙니다."),
  "auth/weak-password": () => new ApiError("invalid-argument", "비밀번호는 6자 이상이어야 합니다."),
  "auth/too-many-requests": () => new ApiError("unavailable", "시도가 너무 많습니다. 잠시 뒤 다시 해 주세요."),
  "auth/network-request-failed": () => new ApiError("unavailable", "네트워크에 연결하지 못했습니다."),
  "permission-denied": apiErrors.forbidden,
  unavailable: () => new ApiError("unavailable", "서버에 연결하지 못했습니다."),
};

function fromFirebase(error: FirebaseError): ApiError {
  const known = KNOWN[error.code];
  if (known) return known();
  const code: ApiErrorCode = error.code === "not-found" ? "not-found" : "unknown";
  return new ApiError(code, error.message);
}

/** Firebase를 부르는 일을 감싸 — 어떤 오류든 ApiError 하나로 바꿔 던짐 */
export async function call<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    throw error instanceof FirebaseError ? fromFirebase(error) : toApiError(error);
  }
}
