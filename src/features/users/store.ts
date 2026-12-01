import { api } from "@/api";
import { userOrder } from "@/models";
import { createReadStore } from "@/shared/data/resourceStore.ts";

/** 사람 — 읽기만(프로필은 가입할 때 만들어짐) */
export const useUsersStore = createReadStore(api.users, { order: userOrder });
