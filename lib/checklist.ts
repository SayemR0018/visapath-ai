import { ageOn, todayISO } from "./dates";
import type { Case, Evidence } from "./types";

export function checklistTypes(file: Case, today = todayISO()): string[] {
  if (file.country === "Canada") {
    const types = ["passport", "loa", "bank", "pal"];
    if (file.quebec) types.push("caq");
    return types;
  }
  const types = ["passport", "cas", "tb", "bank", "tuition"];
  const age = ageOn(file.dob, today);
  if (age !== null && age < 18) types.push("parental-consent", "birth-certificate", "relationship");
  if (file.atasRequired) types.push("atas");
  return types;
}

export function ensureChecklist(file: Case, evidence: Evidence[], today = todayISO()): Evidence[] {
  const existing = evidence.filter((item) => item.caseId === file.id);
  const have = new Set(existing.map((item) => item.type));
  const added: Evidence[] = [];
  for (const type of checklistTypes(file, today)) {
    if (have.has(type)) continue;
    added.push({
      id: `${file.id}-${type}`,
      caseId: file.id,
      type,
      fields: {},
      source: "Case checklist",
      addedAt: today,
      status: "missing",
    });
  }
  return added;
}

export function evidenceLabel(item: Evidence): string {
  if (item.fields.received === "Received" || item.status === "present") return "Received";
  if (item.status === "unreadable") return "Unreadable";
  return "Missing";
}
