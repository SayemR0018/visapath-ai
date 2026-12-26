"use client";

import { useStore } from "./StoreProvider";

export function RoleSwitch() {
  const { store, update } = useStore();
  if (!store) return null;
  return (
    <label className="text-sm">
      Demo role{" "}
      <select
        className="border border-[var(--line)] bg-white px-2 py-1"
        value={store.role}
        onChange={(event) => {
          const role = event.target.value as typeof store.role;
          const actor = role === "admin" ? "Kamal Uddin" : role === "user" ? "Nusrat Jahan" : "Guest";
          update({ ...store, role, actor });
        }}
      >
        <option value="guest">Guest</option>
        <option value="user">Nusrat (user)</option>
        <option value="admin">Kamal (admin)</option>
      </select>
    </label>
  );
}
