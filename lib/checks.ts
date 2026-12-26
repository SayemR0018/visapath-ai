import {
  bdtToForeign,
  canadaFundsNeed,
  dateStatus,
  fundsPass,
  held28Days,
  lastStatementValidDate,
  statementWindowPass,
  ukEffectiveDeadline,
  ukFundsNeed,
} from "./calc";
import { ageOn, todayISO } from "./dates";
import { nameCompare } from "./names";
import { ruleById } from "./rules";
import type { Case, Evidence, Issue, Settings } from "./types";

function bankOf(evidence: Evidence[], caseId: string): Evidence | undefined {
  return evidence.find((item) => item.caseId === caseId && item.type === "bank");
}

export function fundsSummary(file: Case, evidence: Evidence[], settings: Settings) {
  const bank = bankOf(evidence, file.id);
  const lowestBdt = Number(bank?.fields.lowestBalanceBdt ?? "");
  const rate = file.currency === "GBP" ? settings.gbpToBdt : settings.cadToBdt;
  const need =
    file.country === "UK"
      ? ukFundsNeed(file.tuition, file.paid, file.courseMonths, file.insideLondon)
      : canadaFundsNeed(file.tuition, file.paid);
  const has = Number.isFinite(lowestBdt) ? bdtToForeign(lowestBdt, rate) : null;
  const shortfall = has === null ? null : Math.max(0, need - has);
  return { need, has, shortfall, bank, rate, pass: has !== null && fundsPass(has, need) };
}

export function runChecks(file: Case, evidence: Evidence[], settings: Settings, today = todayISO()): Issue[] {
  const issues: Issue[] = [];
  const caseEvidence = evidence.filter((item) => item.caseId === file.id);
  const present = (type: string) =>
    caseEvidence.find((item) => item.type === type && (item.status === "present" || item.fields.received === "Received"));

  const add = (
    ruleId: string,
    severity: Issue["severity"],
    message: string,
    explanation: string,
    evidenceIds: string[],
  ) => {
    issues.push({
      id: `${file.id}-${ruleId}-${issues.length + 1}`,
      caseId: file.id,
      ruleId,
      severity,
      message,
      explanation,
      evidenceIds,
      status: "open",
    });
  };

  if (file.country === "UK") {
    if (!present("passport")) {
      add("uk-docs", "block", "Passport is missing.", "Passport is always required.", []);
    }
    if (!present("cas")) {
      add("uk-docs", "block", "CAS is missing.", "CAS is always required.", []);
    }
    if (!present("tb")) {
      add("uk-tb", "block", "TB certificate is missing.", "Bangladesh is on the TB test list.", []);
    }
    if (file.atasRequired && !present("atas")) {
      add("uk-docs", "block", "ATAS certificate is missing.", "This course is marked as needing ATAS.", []);
    }
    const age = ageOn(file.dob, today);
    if (age !== null && age < 18) {
      if (!present("parental-consent")) {
        add("uk-docs", "block", "Parental consent is missing.", "Under 18: consent from both parents or guardians.", []);
      }
      if (!present("birth-certificate")) {
        add("uk-docs", "block", "Birth certificate is missing.", "Under 18: birth certificate is required.", []);
      }
      if (!present("relationship")) {
        add("uk-docs", "block", "Proof of relationship is missing.", "Under 18: proof of relationship is required.", []);
      }
    }
  } else {
    if (!present("loa")) add("ca-docs", "block", "Letter of acceptance is missing.", "Letter of acceptance is always required.", []);
    if (!present("passport")) add("ca-docs", "block", "Identity document is missing.", "Identity is always required.", []);
    if (!present("bank")) add("ca-docs", "block", "Proof of funds is missing.", "Funds evidence is always required.", []);
    if (!file.quebec && !present("pal")) {
      add("ca-docs", "block", "Provincial attestation letter is missing.", "A provincial attestation letter is needed in most cases.", ["E-1003-A"]);
    }
    if (file.quebec && !present("caq")) {
      add("ca-docs", "block", "CAQ is missing.", "Quebec needs a CAQ.", []);
    }
    if (!present("loe")) {
      add("ca-docs", "info", "Letter of explanation is recommended.", "A letter of explanation is recommended.", []);
    }
  }

  const funds = fundsSummary(file, evidence, settings);
  if (funds.has === null) {
    add("uk-money", "block", "Lowest balance is Unknown.", "A missing or unreadable balance is never guessed.", funds.bank ? [funds.bank.id] : []);
  } else if (!funds.pass) {
    add(
      file.country === "UK" ? "uk-money" : "ca-funds",
      "block",
      `Funds short by ${file.currency} ${funds.shortfall}.`,
      `Need ${funds.need}; lowest balance converts to ${funds.has}. Funds pass only if the lowest balance meets the need.`,
      funds.bank ? [funds.bank.id] : [],
    );
  }

  if (funds.bank?.fields.windowStart && funds.bank.fields.windowEnd) {
    if (!held28Days(funds.bank.fields.windowStart, funds.bank.fields.windowEnd)) {
      add("uk-money", "block", "Money was not held for 28 days.", "Count both end dates of the 28-day window.", [funds.bank.id]);
    }
  }

  const statementEnd = funds.bank?.fields.statementEnd;
  const window = statementWindowPass(statementEnd, file.plannedApplyDate);
  if (window.status === "Unknown") {
    add("uk-money", "warn", "Statement date is Unknown.", "A missing or unreadable date is never guessed.", funds.bank ? [funds.bank.id] : []);
  } else if (!window.ok) {
    add(
      "uk-money",
      "block",
      `Statement is ${window.days} days old on the planned application date.`,
      `Last statement-valid date is ${lastStatementValidDate(statementEnd)}. Application exactly on day 31 passes; day 32 fails.`,
      funds.bank ? [funds.bank.id] : [],
    );
  }

  for (const item of caseEvidence) {
    const evidenceName = item.fields.name;
    if (!evidenceName) continue;
    const cmp = nameCompare(file.applicant, evidenceName);
    if (cmp === "possible-mismatch") {
      add(
        "uk-docs",
        "warn",
        `Possible mismatch: file says ${file.applicant}, ${item.type} says ${evidenceName}.`,
        "Akter/Akhter is a possible mismatch for a person to resolve. The system never auto-corrects a name.",
        [item.id],
      );
    } else if (cmp === "mismatch") {
      add("uk-docs", "block", `Name mismatch: file says ${file.applicant}, ${item.type} says ${evidenceName}.`, "Names must match the file.", [item.id]);
    }
  }

  if (file.country === "UK") {
    const deadline = ukEffectiveDeadline({
      courseStart: file.courseStart,
      casDate: file.casDate,
      statementEnd,
    });
    if (deadline.conflict) {
      add("uk-fee", "block", "Dates conflict.", "The effective deadline falls before the earliest application date.", []);
    }
    if (dateStatus(file.plannedApplyDate, today) === "Overdue") {
      add("uk-fee", "warn", "Planned application date is Overdue.", "Past dates show Overdue.", []);
    }
    if (dateStatus(deadline.deadline, today) === "Overdue") {
      add("uk-cas", "block", "Effective deadline is Overdue.", "Past dates show Overdue.", []);
    }
  }

  return issues.map((issue) => {
    const rule = ruleById(issue.ruleId);
    return {
      ...issue,
      explanation: `${issue.explanation} Source: ${rule?.sourceUrl ?? "unlisted"} checked ${rule?.checkedOn ?? ""}.`,
    };
  });
}

export function blockingOpen(issues: Issue[], caseId: string): Issue[] {
  return issues.filter((issue) => issue.caseId === caseId && issue.severity === "block" && issue.status === "open");
}

export function canApprove(issues: Issue[], caseId: string, role: string, overrideReason: string): boolean {
  const blocks = blockingOpen(issues, caseId);
  if (!blocks.length) return true;
  return role === "admin" && overrideReason.trim().length >= 8;
}

export function downloadUnlocked(drafts: { caseId: string; kind: string; status: string }[], caseId: string): boolean {
  return drafts.some((draft) => draft.caseId === caseId && draft.kind === "worksheet" && draft.status === "approved");
}
