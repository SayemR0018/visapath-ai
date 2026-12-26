import { healthcareSurcharge, UK_FEE } from "./calc";
import { fundsSummary } from "./checks";
import type { Case, Evidence, Settings } from "./types";

function show(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "MISSING, ask applicant";
  return String(value);
}

export function generateWorksheet(file: Case, evidence: Evidence[], settings: Settings): string {
  const funds = fundsSummary(file, evidence, settings);
  const surcharge = file.country === "UK" ? healthcareSurcharge(file.visaMonths) : 0;
  const rows = [
    ["Applicant", file.applicant, "case.applicant"],
    ["Date of birth", file.dob, "case.dob"],
    ["Country", file.country, "case.country"],
    ["City", file.city, "case.city"],
    ["Course", file.course, "case.course"],
    ["Course start", file.courseStart, "case.courseStart"],
    ["Tuition", `${file.currency} ${file.tuition}`, "case.tuition"],
    ["Tuition paid", `${file.currency} ${file.paid}`, "case.paid"],
    ["Sponsor", `${file.sponsorName} (${file.sponsorRelation})`, "case.sponsor"],
    ["Funds need", funds.need, "calculator"],
    ["Lowest balance", funds.has, "bank statement + admin rate"],
    ["UK fee", file.country === "UK" ? `GBP ${UK_FEE}` : "n/a", "gov.uk/student-visa"],
    ["Healthcare surcharge", file.country === "UK" ? `GBP ${surcharge}` : "n/a", "gov.uk healthcare surcharge"],
    ["Passport number", evidence.find((e) => e.caseId === file.id && e.type === "passport")?.fields.number, "passport evidence"],
  ];
  const lines = [
    "Answer worksheet, not an official form",
    `Case ${file.id}`,
    "",
    ...rows.map(([label, value, source]) => `${label}: ${show(value as string)}  [source: ${source}]`),
  ];
  return lines.join("\n");
}

export const BANNED = ["guaranteed visa", "we will submit"];

export function hasBanned(text: string): boolean {
  const lower = text.toLowerCase();
  return BANNED.some((phrase) => lower.includes(phrase));
}
