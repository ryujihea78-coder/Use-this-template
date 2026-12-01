import type { Entity } from "@/models/entity.ts";
import { matchesFilter, type Repository } from "@/shared/data/repository.ts";
import { parseFields, parsePatch } from "@/shared/lib/fields.ts";
import { apiErrors } from "../errors.ts";
import type { ResourceDef } from "../resources.ts";
import { run, type MemoryDatabase } from "./database.ts";
import { requireUser, type MemoryRules } from "./rules.ts";

/**
 * 메모리 표 하나를 Repository 계약으로 — firebase/repository.ts와 같은 저장 정의(resources.ts)로 같은 일을 합니다.
 * 받은 값은 같은 규칙(models/)으로 확인하고, 권한은 rules.ts(firestore.rules와 같은 뜻)로 확인합니다.
 */
export function createMemoryRepository<Input extends object, F extends object>(
  db: MemoryDatabase,
  resource: ResourceDef<Input>,
  rules: MemoryRules<Input> = {},
): Repository<Entity & Input, Input, F> {
  type Row = Entity & Input;
  const { model } = resource;
  const table = db.table<Row>(resource.name);

  // 표 안의 객체를 밖에서 바꾸지 못하게 복사해서 돌려줌
  const copy = (row: Row): Row => ({ ...row });

  function existing(id: string): Row {
    const row = table.get(id);
    if (!row) throw apiErrors.notFound(resource.label);
    return row;
  }

  return {
    list: (filter) =>
      run(db, () =>
        [...table.values()]
          .filter((row) => matchesFilter(row, filter))
          .sort(model.order)
          .map(copy),
      ),

    get: (id) =>
      run(db, () => {
        const row = table.get(id);
        return row ? copy(row) : null;
      }),

    create: (input) =>
      run(db, () => {
        const uid = requireUser(db);
        const fields = parseFields(model.fields, input);
        rules.create?.(fields, { uid, db });
        const row: Row = { ...fields, id: crypto.randomUUID(), userId: uid, createdAt: db.now() };
        table.set(row.id, row);
        return copy(row);
      }),

    update: (id, patch) =>
      run(db, () => {
        const uid = requireUser(db);
        const row = existing(id);
        if (row.userId !== uid) throw apiErrors.forbidden();
        const next: Row = { ...row, ...parsePatch(model.fields, patch, model.editable) };
        table.set(id, next);
        return copy(next);
      }),

    remove: (id) =>
      run(db, () => {
        const uid = requireUser(db);
        const row = existing(id);
        const allowed = rules.remove ? rules.remove(row, { uid, db }) : row.userId === uid;
        if (!allowed) throw apiErrors.forbidden();
        table.delete(id);
        // 딸린 데이터도 함께 — Firebase 구현의 writeBatch와 같은 결과
        for (const child of resource.children ?? []) {
          const rows = db.table<Record<string, unknown>>(child.name);
          for (const [childId, childRow] of rows) {
            if (childRow[child.foreignKey] === id) rows.delete(childId);
          }
        }
      }),
  };
}
