/** 사람이 만드는 데이터의 공통 필드 — 글 · 댓글 · 앨범 · 사진 */
export interface Entity {
  id: string;
  /** 만든 사람(users의 id) — 저장소가 로그인한 사람으로 채움 */
  userId: string;
  /** 만든 때 — ISO 날짜 글자(예 : 2026-11-28T09:00:00.000Z). Firebase는 서버 시각 */
  createdAt: string;
}
