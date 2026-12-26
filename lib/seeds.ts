import { offsetFromToday, todayISO } from "./dates";
import type { Case, Draft, Evidence, Issue, StoreData } from "./types";

export const SEED_IDS = ["CASE-1001", "CASE-1002", "CASE-1003", "CASE-1004"] as const;

export function seedCases(now = new Date()): Case[] {
  return [
    {
      id: "CASE-1001",
      applicant: "Arif Hossain",
      dob: "2004-03-12",
      country: "UK",
      city: "London",
      insideLondon: true,
      course: "MSc Computer Science",
      courseStart: offsetFromToday(84, now),
      courseMonths: 12,
      visaMonths: 16,
      tuition: 16000,
      paid: 6000,
      currency: "GBP",
      sponsorName: "Karim Hossain",
      sponsorRelation: "father",
      casDate: offsetFromToday(-40, now),
      plannedApplyDate: offsetFromToday(2, now),
      stage: "Human approval",
      assignedTo: "Nusrat Jahan",
      gender: "male",
      district: "Dhaka",
    },
    {
      id: "CASE-1002",
      applicant: "Tania Akter",
      dob: "2003-07-22",
      country: "UK",
      city: "Sheffield",
      insideLondon: false,
      course: "MSc Data Science",
      courseStart: offsetFromToday(70, now),
      courseMonths: 12,
      visaMonths: 16,
      tuition: 14500,
      paid: 4500,
      currency: "GBP",
      sponsorName: "Rahim Uddin",
      sponsorRelation: "uncle",
      casDate: offsetFromToday(-50, now),
      plannedApplyDate: offsetFromToday(-6, now),
      stage: "Checks",
      assignedTo: "Nusrat Jahan",
      gender: "female",
      district: "Chattogram",
    },
    {
      id: "CASE-1003",
      applicant: "Rafi Karim",
      dob: "2002-11-04",
      country: "Canada",
      city: "Toronto",
      insideLondon: false,
      course: "Bachelor of Commerce",
      courseStart: offsetFromToday(120, now),
      courseMonths: 24,
      visaMonths: 24,
      tuition: 19000,
      paid: 0,
      currency: "CAD",
      sponsorName: "Nasima Karim",
      sponsorRelation: "mother",
      casDate: offsetFromToday(-20, now),
      plannedApplyDate: offsetFromToday(20, now),
      stage: "Evidence",
      assignedTo: "Nusrat Jahan",
      gender: "male",
      district: "Sylhet",
    },
    {
      id: "CASE-1004",
      applicant: "Mim Chowdhury",
      dob: "2009-06-01",
      country: "UK",
      city: "London",
      insideLondon: true,
      course: "Foundation Year Business",
      courseStart: offsetFromToday(90, now),
      courseMonths: 9,
      visaMonths: 12,
      tuition: 12000,
      paid: 12000,
      currency: "GBP",
      sponsorName: "Salma Chowdhury",
      sponsorRelation: "mother",
      casDate: offsetFromToday(-15, now),
      plannedApplyDate: offsetFromToday(5, now),
      stage: "Evidence",
      assignedTo: "Nusrat Jahan",
      gender: "female",
      district: "Dhaka",
    },
  ];
}

function ev(
  id: string,
  caseId: string,
  type: string,
  fields: Record<string, string>,
  status: Evidence["status"] = "present",
  now = new Date(),
): Evidence {
  return {
    id,
    caseId,
    type,
    fields,
    source: "Synthetic demo paste",
    addedAt: todayISO(now),
    status,
  };
}

export function seedEvidence(now = new Date()): Evidence[] {
  const t = todayISO(now);
  return [
    ev("E-1001-P", "CASE-1001", "passport", { name: "Arif Hossain", number: "MASKED" }, "present", now),
    ev("E-1001-C", "CASE-1001", "cas", { name: "Arif Hossain", casDate: offsetFromToday(-40, now) }, "present", now),
    ev("E-1001-T", "CASE-1001", "tb", { expiry: offsetFromToday(200, now) }, "present", now),
    ev(
      "E-1001-B",
      "CASE-1001",
      "bank",
      {
        name: "Arif Hossain",
        lowestBalanceBdt: "4000000",
        statementEnd: offsetFromToday(-16, now),
        windowStart: offsetFromToday(-43, now),
        windowEnd: offsetFromToday(-16, now),
      },
      "present",
      now,
    ),
    ev("E-1001-F", "CASE-1001", "tuition", { paid: "6000" }, "present", now),
    ev("E-1002-P", "CASE-1002", "passport", { name: "Tania Akter", number: "MASKED" }, "present", now),
    ev("E-1002-C", "CASE-1002", "cas", { name: "Tania Akter", casDate: offsetFromToday(-50, now) }, "present", now),
    ev("E-1002-T", "CASE-1002", "tb", { expiry: offsetFromToday(180, now) }, "present", now),
    ev(
      "E-1002-B",
      "CASE-1002",
      "bank",
      {
        name: "Tania Akhter",
        lowestBalanceBdt: "3200000",
        statementEnd: offsetFromToday(-46, now),
        windowStart: offsetFromToday(-73, now),
        windowEnd: offsetFromToday(-46, now),
      },
      "present",
      now,
    ),
    ev("E-1002-F", "CASE-1002", "tuition", { paid: "4500" }, "present", now),
    ev("E-1003-P", "CASE-1003", "passport", { name: "Rafi Karim", number: "MASKED" }, "present", now),
    ev("E-1003-L", "CASE-1003", "loa", { name: "Rafi Karim", school: "Toronto college" }, "present", now),
    ev(
      "E-1003-B",
      "CASE-1003",
      "bank",
      {
        name: "Rafi Karim",
        lowestBalanceBdt: "4000000",
        statementEnd: offsetFromToday(-10, now),
        windowStart: offsetFromToday(-37, now),
        windowEnd: offsetFromToday(-10, now),
      },
      "present",
      now,
    ),
    ev("E-1003-A", "CASE-1003", "pal", {}, "missing", now),
    ev("E-1004-P", "CASE-1004", "passport", { name: "Mim Chowdhury", number: "MASKED" }, "present", now),
    ev("E-1004-C", "CASE-1004", "cas", { name: "Mim Chowdhury", casDate: offsetFromToday(-15, now) }, "present", now),
    ev("E-1004-T", "CASE-1004", "tb", { expiry: offsetFromToday(160, now) }, "present", now),
    ev(
      "E-1004-B",
      "CASE-1004",
      "bank",
      {
        name: "Mim Chowdhury",
        lowestBalanceBdt: "2300000",
        statementEnd: offsetFromToday(-8, now),
        windowStart: offsetFromToday(-35, now),
        windowEnd: offsetFromToday(-8, now),
      },
      "present",
      now,
    ),
    ev("E-1004-F", "CASE-1004", "tuition", { paid: "12000" }, "present", now),
    ev("E-1004-CONSENT", "CASE-1004", "parental-consent", {}, "missing", now),
    ev("E-1004-BIRTH", "CASE-1004", "birth-certificate", {}, "missing", now),
    ev("E-1004-REL", "CASE-1004", "relationship", { relation: "mother" }, "present", now),
  ].map((item) => ({ ...item, addedAt: t }));
}

export function seedDrafts(): Draft[] {
  return [
    {
      id: "D-1001-W",
      caseId: "CASE-1001",
      kind: "worksheet",
      lang: "en",
      body: "Answer worksheet, not an official form\nApplicant: Arif Hossain\nStatus: waiting for admin approval",
      status: "draft",
      checker: "pass",
      approvedBy: "",
    },
    {
      id: "D-1002-W",
      caseId: "CASE-1002",
      kind: "worksheet",
      lang: "en",
      body: "Answer worksheet, not an official form\nApplicant: Tania Akter\nStatus: blocked",
      status: "draft",
      checker: "needsHuman",
      approvedBy: "",
    },
  ];
}

export function seedIssues(): Issue[] {
  return [];
}

export function freshStore(now = new Date()): StoreData {
  return {
    version: 1,
    cases: seedCases(now),
    evidence: seedEvidence(now),
    issues: seedIssues(),
    drafts: seedDrafts(),
    turns: [],
    audit: [
      {
        id: "AUD-1",
        at: "2026-12-26T00:00:00.000Z",
        actor: "Guest",
        role: "guest",
        action: "seed",
        target: "store",
        detail: "Demo store created",
        prevHash: "genesis",
        hash: "936d7c4afd2f304261acc4a5db3a4a6646e0aacd870c7de1e7a96a2d580c7f48",
      },
    ],
    settings: { gbpToBdt: 160, cadToBdt: 88 },
    role: "guest",
    actor: "Guest",
    notice: "",
    doneTasks: [],
  };
}

export function resetDemoSeeds(store: StoreData, now = new Date()): StoreData {
  const keepCases = store.cases.filter((c) => !SEED_IDS.includes(c.id as (typeof SEED_IDS)[number]));
  const keepIds = new Set(keepCases.map((c) => c.id));
  return {
    ...store,
    cases: [...seedCases(now), ...keepCases],
    evidence: [...seedEvidence(now), ...store.evidence.filter((e) => keepIds.has(e.caseId))],
    issues: store.issues.filter((i) => keepIds.has(i.caseId)),
    drafts: [...seedDrafts(), ...store.drafts.filter((d) => keepIds.has(d.caseId))],
    turns: store.turns.filter((t) => keepIds.has(t.caseId)),
    notice: "Demo seed cases were reset. User-created cases were kept.",
  };
}
