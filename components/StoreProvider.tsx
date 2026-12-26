"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { appendAudit, deleteAllData, enterDemo, loadStore, saveStore } from "@/lib/storage";
import type { Role, StoreData } from "@/lib/types";

type Ctx = {
  store: StoreData | null;
  refresh: () => void;
  update: (next: StoreData) => void;
  log: (action: string, target: string, detail: string) => Promise<void>;
  startDemo: (role: Role, actor: string) => void;
  wipe: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<StoreData | null>(null);

  const refresh = useCallback(() => {
    setStore(loadStore());
  }, []);

  useEffect(() => {
    // localStorage is available only in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const update = useCallback((next: StoreData) => {
    saveStore(next);
    setStore(next);
  }, []);

  const log = useCallback(
    async (action: string, target: string, detail: string) => {
      const current = loadStore();
      const next = await appendAudit(current, {
        actor: current.actor,
        role: current.role,
        action,
        target,
        detail,
      });
      setStore(next);
    },
    [],
  );

  const startDemo = useCallback((role: Role, actor: string) => {
    setStore(enterDemo(role, actor));
  }, []);

  const wipe = useCallback(() => {
    setStore(deleteAllData());
  }, []);

  const value = useMemo(
    () => ({ store, refresh, update, log, startDemo, wipe }),
    [store, refresh, update, log, startDemo, wipe],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("StoreProvider missing");
  return ctx;
}
