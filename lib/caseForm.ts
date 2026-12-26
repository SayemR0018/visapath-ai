import { parseISODate } from "./dates";
import type { Case, Country } from "./types";

export type CaseFormValues = {
  applicant: string;
  dob: string;
  country: Country;
  city: string;
  course: string;
  courseStart: string;
  tuition: string;
  paid: string;
  sponsorName: string;
  sponsorRelation: string;
  casDate: string;
  plannedApplyDate: string;
};

export function emptyCaseForm(): CaseFormValues {
  return {
    applicant: "",
    dob: "",
    country: "UK",
    city: "",
    course: "",
    courseStart: "",
    tuition: "",
    paid: "",
    sponsorName: "",
    sponsorRelation: "father",
    casDate: "",
    plannedApplyDate: "",
  };
}

export function caseToForm(file: Case): CaseFormValues {
  return {
    applicant: file.applicant,
    dob: file.dob,
    country: file.country,
    city: file.city,
    course: file.course,
    courseStart: file.courseStart,
    tuition: String(file.tuition),
    paid: String(file.paid),
    sponsorName: file.sponsorName,
    sponsorRelation: file.sponsorRelation,
    casDate: file.casDate,
    plannedApplyDate: file.plannedApplyDate,
  };
}

export function validateCaseForm(form: CaseFormValues): string | null {
  const required: Array<[keyof CaseFormValues, string]> = [
    ["applicant", "Applicant"],
    ["dob", "Date of birth"],
    ["city", "City"],
    ["course", "Course"],
    ["courseStart", "Course start"],
    ["tuition", "Tuition"],
    ["paid", "Tuition paid"],
    ["sponsorName", "Sponsor name"],
    ["sponsorRelation", "Sponsor relation"],
    ["casDate", "CAS or acceptance date"],
    ["plannedApplyDate", "Planned apply date"],
  ];
  for (const [key, label] of required) {
    if (!String(form[key]).trim()) return `${label} is required.`;
  }
  for (const [key, label] of [
    ["dob", "Date of birth"],
    ["courseStart", "Course start"],
    ["casDate", "CAS or acceptance date"],
    ["plannedApplyDate", "Planned apply date"],
  ] as const) {
    if (!parseISODate(form[key])) return `${label} must be a real date.`;
  }
  const tuition = Number(form.tuition);
  const paid = Number(form.paid);
  if (!Number.isFinite(tuition) || tuition < 0) return "Tuition must be a number of 0 or more.";
  if (!Number.isFinite(paid) || paid < 0) return "Tuition paid must be a number of 0 or more.";
  if (paid > tuition) return "Tuition paid cannot be more than tuition.";
  return null;
}
