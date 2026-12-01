import type { DocumentSnapshot, Timestamp } from "firebase/firestore";
import type { Entity } from "@/models/entity.ts";
import { readFields, type FieldRules } from "@/shared/lib/fields.ts";

// Firestore 문서 → 앱의 모양

export const asString = (value: unknown): string => (typeof value === "string" ? value : "");

/** serverTimestamp()로 넣은 값(Timestamp) → ISO 날짜 글자. 값이 아직 없으면 지금 시각 */
export function isoDate(value: unknown): string {
  const timestamp = value as Timestamp | null | undefined;
  return (timestamp && typeof timestamp.toDate === "function" ? timestamp.toDate() : new Date()).toISOString();
}

/** 공통 필드(id · userId · createdAt) + 규칙에 있는 필드. 규칙에 없는 필드는 버림 */
export function toEntity<Input>(snap: DocumentSnapshot, fields: FieldRules<Input>): Entity & Input {
  const data = snap.data() ?? {};
  return {
    ...readFields(fields, data),
    id: snap.id,
    userId: asString(data.userId),
    createdAt: isoDate(data.createdAt),
  };
}
