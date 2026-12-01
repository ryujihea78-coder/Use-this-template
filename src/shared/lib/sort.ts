/** 목록 차례를 정하는 함수 — Array.prototype.sort에 그대로 넣습니다 */
export type Comparator<T> = (a: T, b: T) => number;

interface Dated {
  createdAt: string; // ISO 날짜 글자 — 글자 차례가 곧 시간 차례
}

export const newestFirst: Comparator<Dated> = (a, b) => b.createdAt.localeCompare(a.createdAt);
export const oldestFirst: Comparator<Dated> = (a, b) => a.createdAt.localeCompare(b.createdAt);

/** 글자 필드의 가나다 차례 — byText("name") */
export function byText<K extends string>(key: K): Comparator<Record<K, string>> {
  return (a, b) => a[key].localeCompare(b[key], "ko");
}
