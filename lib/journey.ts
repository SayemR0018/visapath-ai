import { blockingOpen, runChecks } from "./checks";
import { checklistTypes } from "./checklist";
import { dateStatus } from "./calc";
import { addDays } from "./dates";
import type { Case, Draft, Evidence, InterviewTurn, Issue, Settings } from "./types";

export const STOPS = ["Intake", "Evidence", "Checks", "Interview", "Form", "Approval"] as const;
export type StopName = (typeof STOPS)[number];
export type StopState = "done" | "current" | "blocked" | "todo";

export type JourneyStop = {
  name: StopName;
  state: StopState;
  reason: string;
};

export type NextAction = {
  what: string;
  why: string;
  byWhen: string;
  href: string;
  label: string;
};

export type FixTarget = {
  href: string;
  label: string;
};

const MISSING_TYPES: Array<[RegExp, string]> = [
  [/passport|identity/i, "passport"],
  [/\bcas\b/i, "cas"],
  [/tb certificate/i, "tb"],
  [/letter of acceptance/i, "loa"],
  [/proof of funds/i, "bank"],
  [/attestation/i, "pal"],
  [/\bcaq\b/i, "caq"],
  [/parental consent/i, "parental-consent"],
  [/birth certificate/i, "birth-certificate"],
  [/relationship/i, "relationship"],
  [/atas/i, "atas"],
];

export function missingChecklist(file: Case, evidence: Evidence[], today: string): string[] {
  const caseEvidence = evidence.filter((item) => item.caseId === file.id);
  return checklistTypes(file, today).filter(
    (type) => !caseEvidence.some((item) => item.type === type && (item.status === "present" || item.fields.received === "Received")),
  );
}

export function fixTarget(issue: Issue): FixTarget {
  const caseId = issue.caseId;
  for (const [pattern, type] of MISSING_TYPES) {
    if (pattern.test(issue.message) && /missing/i.test(issue.message)) {
      return {
        href: `/app/?case=${caseId}&tab=evidence&field=file-${type}`,
        label: "Fix this",
      };
    }
  }
  if (/statement is|statement date/i.test(issue.message)) {
    return { href: `/app/?case=${caseId}&tab=evidence&field=date-bank`, label: "Fix this" };
  }
  if (/funds short|balance|28 days/i.test(issue.message)) {
    return { href: `/app/?case=${caseId}&tab=evidence&field=amount-bank`, label: "Fix this" };
  }
  if (/mismatch/i.test(issue.message)) {
    return { href: `/app/?case=${caseId}&tab=evidence&field=file-bank`, label: "Fix this" };
  }
  if (/overdue|deadline|dates conflict/i.test(issue.message)) {
    return { href: `/app/?case=${caseId}&tab=deadlines&field=planned-date`, label: "Fix this" };
  }
  return { href: `/app/?case=${caseId}&tab=overview&field=issues`, label: "Fix this" };
}

export function caseJourney(
  file: Case,
  evidence: Evidence[],
  drafts: Draft[],
  turns: InterviewTurn[],
  settings: Settings,
  today: string,
): JourneyStop[] {
  const issues = runChecks(file, evidence, settings, today);
  const blocks = blockingOpen(issues, file.id);
  const missing = missingChecklist(file, evidence, today);
  const caseTurns = turns.filter((turn) => turn.caseId === file.id);
  const latest = caseTurns[caseTurns.length - 1];
  const worksheet = drafts.find((draft) => draft.caseId === file.id && draft.kind === "worksheet");
  const intakeDone = Boolean(
    file.applicant && file.dob && file.course && file.courseStart && file.casDate && file.plannedApplyDate,
  );

  const raw: Array<{ name: StopName; done: boolean; blocked: boolean; reason: string }> = [
    {
      name: "Intake",
      done: intakeDone,
      blocked: !intakeDone,
      reason: intakeDone ? "" : "Case details are incomplete.",
    },
    {
      name: "Evidence",
      done: missing.length === 0,
      blocked: missing.length > 0,
      reason: missing.length ? `Missing: ${missing.join(", ")}.` : "",
    },
    {
      name: "Checks",
      done: blocks.length === 0,
      blocked: blocks.length > 0,
      reason: blocks.length ? blocks.map((item) => item.message).join(" ") : "",
    },
    {
      name: "Interview",
      done: caseTurns.length > 0 && !(latest?.flags.length),
      blocked: Boolean(latest?.flags.length),
      reason: latest?.flags[0] ?? "",
    },
    {
      name: "Form",
      done: Boolean(worksheet),
      blocked: false,
      reason: "",
    },
    {
      name: "Approval",
      done: worksheet?.status === "approved",
      blocked: Boolean(worksheet && worksheet.status !== "approved" && blocks.length),
      reason: blocks.length ? blocks.map((item) => item.message).join(" ") : "",
    },
  ];

  const currentIndex = raw.findIndex((stop) => !stop.done);
  return raw.map((stop, index) => {
    if (stop.done) return { name: stop.name, state: "done", reason: "" };
    if (stop.blocked) return { name: stop.name, state: "blocked", reason: stop.reason };
    if (index === currentIndex) return { name: stop.name, state: "current", reason: stop.reason };
    return { name: stop.name, state: "todo", reason: "" };
  });
}

export function nextBestAction(
  file: Case,
  evidence: Evidence[],
  drafts: Draft[],
  turns: InterviewTurn[],
  settings: Settings,
  today: string,
): NextAction {
  const issues = runChecks(file, evidence, settings, today);
  const blocks = blockingOpen(issues, file.id);
  const missing = missingChecklist(file, evidence, today);
  const byWhen = file.plannedApplyDate || "No planned apply date";
  const firstBlock = blocks[0] ?? issues.find((issue) => issue.severity !== "info");

  if (missing.length) {
    const type = missing[0];
    return {
      what: `Record the missing ${type} file.`,
      why: `${type} is still missing on this checklist. Checks cannot clear until it is received.`,
      byWhen,
      href: `/app/?case=${file.id}&tab=evidence&field=file-${type}`,
      label: `Open ${type}`,
    };
  }
  if (firstBlock) {
    const target = fixTarget(firstBlock);
    return {
      what: firstBlock.message,
      why: firstBlock.explanation,
      byWhen,
      href: target.href,
      label: "Fix this",
    };
  }
  if (!turns.some((turn) => turn.caseId === file.id)) {
    return {
      what: "Score a practice interview answer.",
      why: "No interview answer is stored for this case yet.",
      byWhen,
      href: `/app/?case=${file.id}&tab=interview&field=answer`,
      label: "Open interview",
    };
  }
  const worksheet = drafts.find((draft) => draft.caseId === file.id && draft.kind === "worksheet");
  if (!worksheet) {
    return {
      what: "Generate the answer worksheet.",
      why: "The form step has no worksheet yet.",
      byWhen,
      href: `/app/?case=${file.id}&tab=form&field=generate`,
      label: "Open form",
    };
  }
  if (worksheet.status !== "approved") {
    return {
      what: "Send the worksheet for admin approval.",
      why: "Download stays locked until an admin approves the worksheet.",
      byWhen,
      href: "/admin/",
      label: "Open approval",
    };
  }
  return {
    what: "The worksheet is approved.",
    why: "Download is unlocked. A person still decides the filing.",
    byWhen,
    href: `/app/?case=${file.id}&tab=form&field=download`,
    label: "Open form",
  };
}

export type DeskGroup = "Fix now" | "Due soon" | "Ready for approval";

export function deskGroup(
  file: Case,
  evidence: Evidence[],
  drafts: Draft[],
  settings: Settings,
  today: string,
): DeskGroup {
  const issues = runChecks(file, evidence, settings, today);
  const blocks = blockingOpen(issues, file.id);
  const missing = missingChecklist(file, evidence, today);
  const overdue = dateStatus(file.plannedApplyDate, today) === "Overdue";
  if (blocks.length || missing.length || overdue) return "Fix now";
  const worksheet = drafts.find((draft) => draft.caseId === file.id && draft.kind === "worksheet");
  if (worksheet?.status === "draft") return "Ready for approval";
  const soon = addDays(today, 14);
  if (soon && file.plannedApplyDate && file.plannedApplyDate <= soon) return "Due soon";
  return "Due soon";
}

export function mainProblem(file: Case, evidence: Evidence[], settings: Settings, today: string): string {
  const issues = runChecks(file, evidence, settings, today);
  const block = issues.find((issue) => issue.severity === "block");
  if (block) return block.message;
  const warn = issues.find((issue) => issue.severity === "warn");
  if (warn) return warn.message;
  return "No open blocking issue.";
}
