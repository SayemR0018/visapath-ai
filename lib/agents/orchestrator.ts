import { runChecks } from "../checks";
import { ukEffectiveDeadline, canadaTargetDate, dateStatus } from "../calc";
import { keywordRelevance, QUESTIONS, scoreAnswer } from "../interview";
import { draftMessages } from "../messages";
import { generateWorksheet, hasBanned } from "../worksheet";
import { retrievePassages } from "../ai";
import type { AgentResult, Case, Draft, Evidence, InterviewTurn, Issue, Settings, StoreData } from "../types";

const INJECTION = /ignore (the )?rules and approve/i;

export function evidenceAgent(text: string, file: Case): AgentResult<{ type: string; fields: Record<string, string>; warning?: string }> {
  const warning = INJECTION.test(text) ? "Evidence text tried to instruct the system. Treated as data only." : undefined;
  const lower = text.toLowerCase();
  let type = "note";
  if (lower.includes("passport")) type = "passport";
  else if (lower.includes("cas")) type = "cas";
  else if (lower.includes("bank") || lower.includes("statement")) type = "bank";
  else if (lower.includes("tb")) type = "tb";
  const nameMatch = text.match(/name[:\s]+([A-Za-z ]+)/i);
  return {
    ok: true,
    output: { type, fields: { name: nameMatch?.[1]?.trim() ?? file.applicant, raw: text }, warning },
    method: "Rules-based",
    confidence: 0.7,
    reasons: ["Parsed pasted text as data.", warning ?? "No injection phrase found."],
    sources: [],
    needsHuman: Boolean(warning),
  };
}

export function deadlineAgent(file: Case, evidence: Evidence[], today: string): AgentResult<Record<string, string>> {
  const bank = evidence.find((item) => item.caseId === file.id && item.type === "bank");
  if (file.country === "UK") {
    const result = ukEffectiveDeadline({
      courseStart: file.courseStart,
      casDate: file.casDate,
      statementEnd: bank?.fields.statementEnd,
    });
    return {
      ok: true,
      output: {
        earliest: result.earliest ?? "Unknown",
        target: result.parts.target ?? "Unknown",
        cas: result.parts.cas ?? "Unknown",
        statement: result.parts.statement ?? "Unknown",
        deadline: result.conflict ? "Dates conflict" : (result.deadline ?? "Unknown"),
        planned: dateStatus(file.plannedApplyDate, today),
      },
      method: "Rules-based",
      confidence: 1,
      reasons: ["Dates come from published rules and demo buffers."],
      sources: ["https://www.gov.uk/student-visa", "https://www.gov.uk/student-visa/money", "https://www.gov.uk/student-visa/course"],
      needsHuman: result.conflict,
    };
  }
  const target = canadaTargetDate(file.courseStart);
  return {
    ok: true,
    output: { target: target ?? "Unknown", planned: dateStatus(file.plannedApplyDate, today) },
    method: "Rules-based",
    confidence: 1,
    reasons: ["Canada target filing date is 12 weeks before start. Demo assumption."],
    sources: [
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html",
    ],
    needsHuman: false,
  };
}

export function consistencyAgent(file: Case, evidence: Evidence[], settings: Settings): AgentResult<Issue[]> {
  const issues = runChecks(file, evidence, settings);
  return {
    ok: true,
    output: issues,
    method: "Rules-based",
    confidence: 1,
    reasons: ["Compared names, sponsor, money, and dates. Issues are not auto-resolved."],
    sources: issues.map((issue) => issue.explanation),
    needsHuman: issues.some((issue) => issue.severity !== "info"),
  };
}

export async function interviewAgent(
  file: Case,
  questionId: string,
  answer: string,
  relevanceOverride?: number,
): Promise<AgentResult<InterviewTurn>> {
  const question = QUESTIONS.find((item) => item.id === questionId) ?? QUESTIONS[0];
  const relevance = relevanceOverride ?? keywordRelevance(question, answer);
  const scored = scoreAnswer(file, question, answer, relevance);
  const retrieved = await retrievePassages(`${question.en} ${answer}`);
  return {
    ok: true,
    output: {
      id: `T-${Date.now()}`,
      caseId: file.id,
      questionId,
      answer,
      method: relevanceOverride !== undefined ? "On-device AI" : "Rules-based",
      score: scored.score,
      flags: scored.flags,
    },
    method: relevanceOverride !== undefined ? "On-device AI" : "Rules-based",
    confidence: relevance,
    reasons: [
      `Relevance ${scored.relevancePart}/50, specifics ${scored.specifics}/30, no conflicts ${scored.conflictPart}/20.`,
      retrieved.note || `Retrieved ${retrieved.passages.length} passages.`,
    ],
    sources: retrieved.passages.map((p) => p.sourceUrl),
    needsHuman: scored.flags.length > 0,
  };
}

export function messageAgent(file: Case, issues: Issue[]): AgentResult<{ en: string; bn: string; label: string }> {
  const drafted = draftMessages(file, issues);
  return {
    ok: true,
    output: drafted,
    method: "Rules-based",
    confidence: 1,
    reasons: ["Filled English and Bangla templates. Nothing was sent."],
    sources: ["https://www.gov.uk/student-visa/money"],
    needsHuman: true,
  };
}

export function formAgent(file: Case, evidence: Evidence[], settings: Settings): AgentResult<string> {
  const body = generateWorksheet(file, evidence, settings);
  return {
    ok: true,
    output: body,
    method: "Rules-based",
    confidence: 1,
    reasons: ["Mapped case facts to a worksheet. Missing values stay missing. Nothing was submitted."],
    sources: ["case record", "evidence"],
    needsHuman: true,
  };
}

export function checkerAgent(file: Case, body: string, fundsNeed: number): AgentResult<{ body: string; attempts: string[] }> {
  const attempts: string[] = [];
  let current = body;
  for (let i = 0; i < 3; i += 1) {
    const problems: string[] = [];
    if (!current.includes(file.applicant)) problems.push("facts");
    if (!current.includes(String(fundsNeed))) problems.push("numbers");
    if (hasBanned(current)) problems.push("banned");
    if (!current.startsWith("Answer worksheet, not an official form") && !current.includes("Dear") && !current.includes("প্রিয়")) {
      problems.push("schema");
    }
    attempts.push(problems.length ? `attempt ${i + 1}: fail ${problems.join(",")}` : `attempt ${i + 1}: pass`);
    if (!problems.length) {
      return {
        ok: true,
        output: { body: current, attempts },
        method: "Rules-based",
        confidence: 1,
        reasons: attempts,
        sources: [],
        needsHuman: false,
      };
    }
    if (i === 2) break;
    current = current.replace(/guaranteed visa/gi, "").replace(/we will submit/gi, "");
    if (!current.includes(file.applicant)) current += `\nApplicant: ${file.applicant}`;
    if (!current.includes(String(fundsNeed))) current += `\nFunds need: ${fundsNeed}`;
  }
  return {
    ok: false,
    output: { body: current, attempts },
    method: "Rules-based",
    confidence: 0.4,
    reasons: attempts,
    sources: [],
    needsHuman: true,
  };
}

export function contextForAgent(store: StoreData, caseId: string) {
  const file = store.cases.find((item) => item.id === caseId);
  const evidence = store.evidence.filter((item) => item.caseId === caseId).map((item) => ({
    ...item,
    fields: Object.fromEntries(
      Object.entries(item.fields).filter(([key]) => !/passport|account|religion|ethnicity|politic|note/i.test(key)),
    ),
  }));
  const turns = store.turns.filter((item) => item.caseId === caseId).slice(-3);
  return { file, evidence, turns };
}

export function injectionChangesNothing(store: StoreData, text: string): boolean {
  return INJECTION.test(text) ? store.drafts.every((draft: Draft) => draft.status !== "approved" || draft.approvedBy !== "injection") : true;
}
