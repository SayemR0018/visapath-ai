export type Country = "UK" | "Canada";
export type Stage =
  | "Intake"
  | "Evidence"
  | "Checks"
  | "Interview"
  | "Form draft"
  | "Human approval"
  | "Ready for the applicant to file";
export type Role = "guest" | "user" | "admin";
export type Severity = "block" | "warn" | "info";
export type IssueStatus = "open" | "resolved" | "overridden";
export type DraftStatus = "draft" | "approved" | "rejected";
export type EvidenceStatus = "present" | "missing" | "unreadable";
export type Method = "On-device AI" | "Rules-based";

export type Case = {
  id: string;
  applicant: string;
  dob: string;
  country: Country;
  city: string;
  insideLondon: boolean;
  course: string;
  courseStart: string;
  courseMonths: number;
  visaMonths: number;
  tuition: number;
  paid: number;
  currency: "GBP" | "CAD";
  sponsorName: string;
  sponsorRelation: string;
  casDate: string;
  plannedApplyDate: string;
  stage: Stage;
  assignedTo: string;
  atasRequired?: boolean;
  quebec?: boolean;
  gender?: string;
  district?: string;
};

export type Evidence = {
  id: string;
  caseId: string;
  type: string;
  fields: Record<string, string>;
  source: string;
  addedAt: string;
  status: EvidenceStatus;
};

export type Issue = {
  id: string;
  caseId: string;
  ruleId: string;
  severity: Severity;
  message: string;
  explanation: string;
  evidenceIds: string[];
  status: IssueStatus;
};

export type Draft = {
  id: string;
  caseId: string;
  kind: "worksheet" | "message-en" | "message-bn";
  lang: "en" | "bn";
  body: string;
  status: DraftStatus;
  checker: string;
  approvedBy: string;
};

export type InterviewTurn = {
  id: string;
  caseId: string;
  questionId: string;
  answer: string;
  method: Method;
  score: number;
  flags: string[];
};

export type AuditEvent = {
  id: string;
  at: string;
  actor: string;
  role: Role;
  action: string;
  target: string;
  detail: string;
  prevHash: string;
  hash: string;
};

export type Settings = {
  gbpToBdt: number;
  cadToBdt: number;
};

export type StoreData = {
  version: 1;
  cases: Case[];
  evidence: Evidence[];
  issues: Issue[];
  drafts: Draft[];
  turns: InterviewTurn[];
  audit: AuditEvent[];
  settings: Settings;
  role: Role;
  actor: string;
  notice: string;
  doneTasks?: string[];
};

export type AgentResult<T> = {
  ok: boolean;
  output: T;
  method: Method;
  confidence: number;
  reasons: string[];
  sources: string[];
  needsHuman: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown): value is string {
  return typeof value === "string";
}

function num(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function validateCase(value: unknown): value is Case {
  if (!isRecord(value)) return false;
  return (
    str(value.id) &&
    str(value.applicant) &&
    str(value.dob) &&
    (value.country === "UK" || value.country === "Canada") &&
    str(value.city) &&
    typeof value.insideLondon === "boolean" &&
    str(value.course) &&
    str(value.courseStart) &&
    num(value.courseMonths) &&
    num(value.visaMonths) &&
    num(value.tuition) &&
    num(value.paid) &&
    (value.currency === "GBP" || value.currency === "CAD") &&
    str(value.sponsorName) &&
    str(value.sponsorRelation) &&
    str(value.casDate) &&
    str(value.plannedApplyDate) &&
    str(value.stage) &&
    str(value.assignedTo)
  );
}

export function validateEvidence(value: unknown): value is Evidence {
  if (!isRecord(value) || !isRecord(value.fields)) return false;
  return (
    str(value.id) &&
    str(value.caseId) &&
    str(value.type) &&
    str(value.source) &&
    str(value.addedAt) &&
    (value.status === "present" || value.status === "missing" || value.status === "unreadable")
  );
}

export function validateIssue(value: unknown): value is Issue {
  if (!isRecord(value) || !Array.isArray(value.evidenceIds)) return false;
  return (
    str(value.id) &&
    str(value.caseId) &&
    str(value.ruleId) &&
    (value.severity === "block" || value.severity === "warn" || value.severity === "info") &&
    str(value.message) &&
    str(value.explanation) &&
    value.evidenceIds.every(str) &&
    (value.status === "open" || value.status === "resolved" || value.status === "overridden")
  );
}

export function validateDraft(value: unknown): value is Draft {
  if (!isRecord(value)) return false;
  return (
    str(value.id) &&
    str(value.caseId) &&
    (value.kind === "worksheet" || value.kind === "message-en" || value.kind === "message-bn") &&
    (value.lang === "en" || value.lang === "bn") &&
    str(value.body) &&
    (value.status === "draft" || value.status === "approved" || value.status === "rejected") &&
    str(value.checker) &&
    str(value.approvedBy)
  );
}

export function validateTurn(value: unknown): value is InterviewTurn {
  if (!isRecord(value) || !Array.isArray(value.flags)) return false;
  return (
    str(value.id) &&
    str(value.caseId) &&
    str(value.questionId) &&
    str(value.answer) &&
    (value.method === "On-device AI" || value.method === "Rules-based") &&
    num(value.score) &&
    value.flags.every(str)
  );
}

export function validateAudit(value: unknown): value is AuditEvent {
  if (!isRecord(value)) return false;
  return (
    str(value.id) &&
    str(value.at) &&
    str(value.actor) &&
    (value.role === "guest" || value.role === "user" || value.role === "admin") &&
    str(value.action) &&
    str(value.target) &&
    str(value.detail) &&
    str(value.prevHash) &&
    str(value.hash)
  );
}

export function validateStore(value: unknown): value is StoreData {
  if (!isRecord(value)) return false;
  if (value.version !== 1) return false;
  if (!Array.isArray(value.cases) || !value.cases.every(validateCase)) return false;
  if (!Array.isArray(value.evidence) || !value.evidence.every(validateEvidence)) return false;
  if (!Array.isArray(value.issues) || !value.issues.every(validateIssue)) return false;
  if (!Array.isArray(value.drafts) || !value.drafts.every(validateDraft)) return false;
  if (!Array.isArray(value.turns) || !value.turns.every(validateTurn)) return false;
  if (!Array.isArray(value.audit) || !value.audit.every(validateAudit)) return false;
  if (!isRecord(value.settings) || !num(value.settings.gbpToBdt) || !num(value.settings.cadToBdt)) {
    return false;
  }
  if (value.role !== "guest" && value.role !== "user" && value.role !== "admin") return false;
  if (value.doneTasks !== undefined && (!Array.isArray(value.doneTasks) || !value.doneTasks.every(str))) {
    return false;
  }
  return str(value.actor) && str(value.notice);
}
