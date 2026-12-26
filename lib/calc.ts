import { addDays, addMonthsClamped, daysBetween, minISO, parseISODate } from "./dates";

export const SAFETY_BUFFER_DAYS = 14;
export const UK_LONDON_MONTHLY = 1570;
export const UK_ELSEWHERE_MONTHLY = 1203;
export const UK_FEE = 558;
export const IHS_YEAR = 776;
export const CANADA_LIVING = 23448;
export const CANADA_TRAVEL = 2500;
export const DEFAULT_GBP_BDT = 160;
export const DEFAULT_CAD_BDT = 88;

export function ukLivingRate(insideLondon: boolean): number {
  return insideLondon ? UK_LONDON_MONTHLY : UK_ELSEWHERE_MONTHLY;
}

export function ukFundsNeed(tuition: number, paid: number, courseMonths: number, insideLondon: boolean): number {
  return tuition - paid + ukLivingRate(insideLondon) * Math.min(courseMonths, 9);
}

export function canadaFundsNeed(tuition: number, paid: number, travel = CANADA_TRAVEL): number {
  return tuition - paid + CANADA_LIVING + travel;
}

export function bdtToForeign(bdt: number, rate: number): number {
  return Math.floor(bdt / rate);
}

export function fundsPass(lowestBalance: number, need: number): boolean {
  return lowestBalance >= need;
}

export function lastStatementValidDate(statementEnd: string | null | undefined): string | null {
  if (!statementEnd || !parseISODate(statementEnd)) return null;
  return addDays(statementEnd, 31);
}

export function statementWindowPass(statementEnd: string | null | undefined, applyDate: string | null | undefined): {
  ok: boolean;
  days: number | null;
  status: "Unknown" | "Pass" | "Blocked";
} {
  if (!statementEnd || !applyDate || !parseISODate(statementEnd) || !parseISODate(applyDate)) {
    return { ok: false, days: null, status: "Unknown" };
  }
  const days = daysBetween(statementEnd, applyDate);
  if (days === null) return { ok: false, days: null, status: "Unknown" };
  if (days <= 31) return { ok: true, days, status: "Pass" };
  return { ok: false, days, status: "Blocked" };
}

export function ukEarliestApply(courseStart: string): string | null {
  return addMonthsClamped(courseStart, -6);
}

export function ukTargetDate(courseStart: string): string | null {
  const minus21 = addDays(courseStart, -21);
  if (!minus21) return null;
  return addDays(minus21, -SAFETY_BUFFER_DAYS);
}

export function casDeadline(casDate: string): string | null {
  return addMonthsClamped(casDate, 6);
}

export function canadaTargetDate(courseStart: string): string | null {
  return addDays(courseStart, -84);
}

export function ukEffectiveDeadline(input: {
  courseStart: string;
  casDate: string;
  statementEnd?: string | null;
}): { deadline: string | null; conflict: boolean; earliest: string | null; parts: Record<string, string | null> } {
  const earliest = ukEarliestApply(input.courseStart);
  const target = ukTargetDate(input.courseStart);
  const cas = casDeadline(input.casDate);
  const statement = lastStatementValidDate(input.statementEnd ?? null);
  const deadline = minISO([target, cas, statement]);
  const conflict = Boolean(deadline && earliest && deadline < earliest);
  return {
    deadline,
    conflict,
    earliest,
    parts: { target, cas, statement, earliest },
  };
}

export function healthcareSurcharge(visaMonths: number): number {
  if (visaMonths <= 6) return 0;
  if (visaMonths < 12) return IHS_YEAR;
  const years = Math.floor(visaMonths / 12);
  const extra = visaMonths % 12;
  if (extra === 0) return years * IHS_YEAR;
  if (extra <= 6) return years * IHS_YEAR + IHS_YEAR / 2;
  return (years + 1) * IHS_YEAR;
}

export function dateStatus(iso: string | null | undefined, today: string): "Unknown" | "Overdue" | "Upcoming" {
  if (!iso || !parseISODate(iso) || !parseISODate(today)) return "Unknown";
  if (iso < today) return "Overdue";
  return "Upcoming";
}

export function held28Days(windowStart: string, windowEnd: string): boolean {
  const days = daysBetween(windowStart, windowEnd);
  return days !== null && days + 1 >= 28;
}
