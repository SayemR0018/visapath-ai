export const CHECKED_ON = "2026-12-26";

export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODate(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

export function formatISO(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string | null {
  const dt = parseISODate(iso);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatISO(dt);
}

export function daysBetween(fromISO: string, toISO: string): number | null {
  const a = parseISODate(fromISO);
  const b = parseISODate(toISO);
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function addMonthsClamped(iso: string, months: number): string | null {
  const dt = parseISODate(iso);
  if (!dt) return null;
  const day = dt.getUTCDate();
  const target = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return formatISO(target);
}

export function minISO(dates: Array<string | null | undefined>): string | null {
  const valid = dates.filter((d): d is string => Boolean(d && parseISODate(d)));
  if (!valid.length) return null;
  return valid.slice().sort()[0];
}

export function ageOn(dob: string, onISO: string): number | null {
  const birth = parseISODate(dob);
  const on = parseISODate(onISO);
  if (!birth || !on) return null;
  let age = on.getUTCFullYear() - birth.getUTCFullYear();
  const m = on.getUTCMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && on.getUTCDate() < birth.getUTCDate())) age -= 1;
  return age;
}

export function offsetFromToday(days: number, now = new Date()): string {
  const iso = todayISO(now);
  return addDays(iso, days) ?? iso;
}
