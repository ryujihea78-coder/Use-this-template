import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentReference,
} from "firebase/firestore";
import type { Entity } from "@/models/entity.ts";
import type { Repository } from "@/shared/data/repository.ts";
import { parseFields, parsePatch } from "@/shared/lib/fields.ts";
import { apiErrors } from "../errors.ts";
import type { ResourceDef } from "../resources.ts";
import type { FirebaseContext } from "./context.ts";
import { toEntity } from "./convert.ts";
import { call } from "./errors.ts";

/**
 * Firestore 컬렉션 하나를 Repository 계약으로 — 데이터 종류마다 따로 짜지 않고 저장 정의(resources.ts)로 동작합니다.
 * - 목록 : filter의 필드마다 where(==). 차례는 받은 뒤에 맞춤(where와 orderBy를 함께 쓰면 복합 색인을 따로 만들어야 해서)
 * - 만들기 : 규칙으로 확인한 필드 + 만든 사람(userId) + 서버 시각(createdAt)
 * - 고치기 : 고칠 수 있는 필드(editable)만
 * - 지우기 : 딸린 데이터(children)도 한 번에(writeBatch)
 * 누가 무엇을 할 수 있는지는 firestore.rules가 정합니다.
 */
export function createFirestoreRepository<Input extends object, F extends object>(
  ctx: FirebaseContext,
  resource: ResourceDef<Input>,
): Repository<Entity & Input, Input, F> {
  const { model } = resource;
  const items = collection(ctx.db, resource.name);

  async function read(ref: DocumentReference): Promise<(Entity & Input) | null> {
    const snap = await getDoc(ref);
    return snap.exists() ? toEntity(snap, model.fields) : null;
  }

  async function readExisting(ref: DocumentReference): Promise<Entity & Input> {
    const item = await read(ref);
    if (!item) throw apiErrors.notFound(resource.label);
    return item;
  }

  return {
    list: (filter) =>
      call(async () => {
        const conditions = Object.entries(filter ?? {})
          .filter(([, value]) => value !== undefined)
          .map(([field, value]) => where(field, "==", value));
        const snap = await getDocs(query(items, ...conditions));
        return snap.docs.map((d) => toEntity(d, model.fields)).sort(model.order);
      }),

    get: (id) => call(() => read(doc(items, id))),

    create: (input) =>
      call(async () => {
        const fields: DocumentData = parseFields(model.fields, input);
        const ref = await addDoc(items, { ...fields, userId: ctx.currentUserId(), createdAt: serverTimestamp() });
        return readExisting(ref);
      }),

    update: (id, patch) =>
      call(async () => {
        const ref = doc(items, id);
        const changes: DocumentData = parsePatch(model.fields, patch, model.editable);
        await updateDoc(ref, changes);
        return readExisting(ref);
      }),

    remove: (id) =>
      call(async () => {
        const batch = writeBatch(ctx.db);
        for (const child of resource.children ?? []) {
          const snap = await getDocs(query(collection(ctx.db, child.name), where(child.foreignKey, "==", id)));
          snap.docs.forEach((d) => batch.delete(d.ref));
        }
        batch.delete(doc(items, id));
        await batch.commit();
      }),
  };
}
