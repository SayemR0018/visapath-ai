import { hashEvent } from "./hash";
import { freshStore, resetDemoSeeds } from "./seeds";
import { validateStore, type AuditEvent, type Role, type StoreData } from "./types";

export const STORE_KEY = "visapath-ai-store-v1";

let memory: StoreData | null = null;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function loadStore(): StoreData {
  if (typeof window === "undefined") {
    memory ??= freshStore();
    return clone(memory);
  }
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seeded = freshStore();
      saveStore(seeded);
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!validateStore(parsed)) {
      const seeded = freshStore();
      seeded.notice = "The saved store was corrupt and was reset.";
      saveStore(seeded);
      return seeded;
    }
    const normalized = { ...parsed, doneTasks: parsed.doneTasks ?? [] };
    memory = normalized;
    return clone(normalized);
  } catch {
    const seeded = freshStore();
    seeded.notice = "The saved store was unreadable and was reset. In-memory fallback is in use.";
    memory = seeded;
    return clone(seeded);
  }
}

export function saveStore(store: StoreData): void {
  memory = clone(store);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    memory = { ...store, notice: "Browser storage failed. Using in-memory fallback." };
  }
}

export async function appendAudit(
  store: StoreData,
  entry: Omit<AuditEvent, "id" | "at" | "prevHash" | "hash">,
): Promise<StoreData> {
  const prevHash = store.audit.at(-1)?.hash ?? "genesis";
  const eventBase = {
    id: `AUD-${store.audit.length + 1}`,
    at: new Date().toISOString(),
    ...entry,
    prevHash,
  };
  const hash = await hashEvent(eventBase);
  const next = { ...store, audit: [...store.audit, { ...eventBase, hash }] };
  saveStore(next);
  return next;
}

export function enterDemo(role: Role, actor: string): StoreData {
  const current = loadStore();
  const reset = resetDemoSeeds(current);
  const next = { ...reset, role, actor };
  saveStore(next);
  return next;
}

export function deleteAllData(): StoreData {
  const seeded = freshStore();
  seeded.notice = "All local demo data was deleted and seeds were restored.";
  saveStore(seeded);
  return seeded;
}
