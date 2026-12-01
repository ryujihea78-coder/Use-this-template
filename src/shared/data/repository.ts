/**
 * 데이터 조회부의 공통 계약 — 구현(Firebase · 예시 데이터 · 나중에 붙일 다른 백엔드)은 모두 이 모양을 따릅니다.
 * 이름은 JSONPlaceholder 주소와 같은 뜻입니다.
 *
 *   list({ userId })    GET     /posts?userId=…
 *   get(id)             GET     /posts/:id
 *   create(input)       POST    /posts
 *   update(id, patch)   PATCH   /posts/:id
 *   remove(id)          DELETE  /posts/:id
 */

export interface Identified {
  id: string;
}

/** 필터가 없는 데이터(예 : 사람 목록) */
export type NoFilter = Record<string, never>;

/** 읽기만 하는 데이터 */
export interface ReadRepository<T extends Identified, F extends object = NoFilter> {
  /** filter의 필드 값이 모두 같은 것만(예 : { postId }) — 차례는 데이터마다 정한 order */
  list(filter?: F): Promise<T[]>;
  /** 없으면 null */
  get(id: string): Promise<T | null>;
}

/** 읽고 쓰는 데이터 */
export interface Repository<T extends Identified, Input, F extends object = NoFilter> extends ReadRepository<T, F> {
  create(input: Input): Promise<T>;
  /** 들어온 필드만 고침 */
  update(id: string, patch: Partial<Input>): Promise<T>;
  remove(id: string): Promise<void>;
}

/** filter의 필드가 모두 같은지 — 구현들과 store가 같이 씁니다 */
export function matchesFilter(item: object, filter: object | undefined): boolean {
  if (!filter) return true;
  const row = item as Record<string, unknown>;
  return Object.entries(filter).every(([key, value]) => value === undefined || row[key] === value);
}
