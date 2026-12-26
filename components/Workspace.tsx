"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { loadModel, relevanceScore } from "@/lib/ai";
import {
  consistencyAgent,
  deadlineAgent,
  formAgent,
  interviewAgent,
  messageAgent,
  checkerAgent,
  evidenceAgent,
} from "@/lib/agents/orchestrator";
import { canadaFundsNeed, dateStatus, healthcareSurcharge, statementWindowPass, ukFundsNeed } from "@/lib/calc";
import { caseToForm, emptyCaseForm, validateCaseForm, type CaseFormValues } from "@/lib/caseForm";
import { blockingOpen, downloadUnlocked, fundsSummary, runChecks } from "@/lib/checks";
import { checklistTypes, ensureChecklist, evidenceLabel } from "@/lib/checklist";
import { parseISODate, todayISO } from "@/lib/dates";
import { QUESTIONS } from "@/lib/interview";
import { ruleById } from "@/lib/rules";
import { buildTodayTasks } from "@/lib/tasks";
import { caseJourney, deskGroup, fixTarget, mainProblem, nextBestAction } from "@/lib/journey";
import { useStore } from "./StoreProvider";
import { CaseGuide } from "./CaseGuide";
import { RouteLine } from "./RouteLine";
import type { Case, Country, Evidence } from "@/lib/types";

const TABS = ["overview", "deadlines", "evidence", "interview", "messages", "form", "history"] as const;

function urgency(file: Case, today: string): number {
  if (dateStatus(file.plannedApplyDate, today) === "Overdue") return 0;
  return file.plannedApplyDate.localeCompare(today);
}

function nextCaseId(ids: string[]): string {
  const nums = ids
    .map((id) => Number(id.replace("CASE-", "")))
    .filter((value) => Number.isFinite(value));
  return `CASE-${Math.max(1100, ...nums) + 1}`;
}

export function Workspace() {
  const params = useSearchParams();
  const router = useRouter();
  const caseId = params.get("case");
  const tab = (params.get("tab") ?? "overview").toLowerCase();
  const field = params.get("field");
  const { store, update, log, wipe } = useStore();
  const today = todayISO();
  const [whatIf, setWhatIf] = useState("");
  const [paste, setPaste] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionId, setQuestionId] = useState("funding");
  const [progress, setProgress] = useState("");
  const [aiReady, setAiReady] = useState(false);
  const [msgLang, setMsgLang] = useState<"en" | "bn">("en");
  const [whyId, setWhyId] = useState<string | null>(null);
  const [form, setForm] = useState<CaseFormValues>(emptyCaseForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fileDrafts, setFileDrafts] = useState<Record<string, { issueDate: string; amount: string; file?: File }>>({});
  const [editBody, setEditBody] = useState("");

  const file = store?.cases.find((item) => item.id === caseId) ?? null;
  const issues = useMemo(() => {
    if (!store || !file) return [];
    return runChecks(file, store.evidence, store.settings, today);
  }, [store, file, today]);

  useEffect(() => {
    if (!field) return;
    const node = document.getElementById(field);
    if (!node) return;
    node.focus();
    node.scrollIntoView({ block: "center" });
  }, [field, tab, caseId, store]);

  if (!store) return <p>Loading local demo data…</p>;

  const tasks = buildTodayTasks(store, today);
  const stages = Array.from(new Set(store.cases.map((item) => item.stage)));
  const sorted = [...store.cases]
    .filter((item) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.applicant.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || item.stage === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => urgency(a, today) - urgency(b, today));

  function show(kind: "ok" | "error", text: string) {
    setFlash({ kind, text });
  }

  async function persistIssues(target = file) {
    if (!store || !target) return;
    const result = consistencyAgent(target, store.evidence, store.settings);
    const others = store.issues.filter((issue) => issue.caseId !== target.id);
    update({ ...store, issues: [...others, ...result.output] });
    await log("run-checks", target.id, `${result.output.length} issues`);
    show("ok", `Checks ran for ${target.id}. ${result.output.length} issues found.`);
  }

  function caseFromForm(id: string, current?: Case): Case {
    return {
      id,
      applicant: form.applicant.trim(),
      dob: form.dob,
      country: form.country,
      city: form.city.trim(),
      insideLondon: form.city.trim().toLowerCase() === "london",
      course: form.course.trim(),
      courseStart: form.courseStart,
      courseMonths: current?.courseMonths ?? 12,
      visaMonths: current?.visaMonths ?? 16,
      tuition: Number(form.tuition),
      paid: Number(form.paid),
      currency: form.country === "UK" ? "GBP" : "CAD",
      sponsorName: form.sponsorName.trim(),
      sponsorRelation: form.sponsorRelation.trim(),
      casDate: form.casDate,
      plannedApplyDate: form.plannedApplyDate,
      stage: current?.stage ?? "Intake",
      assignedTo: current?.assignedTo ?? store?.actor ?? "Guest",
      atasRequired: current?.atasRequired,
      quebec: current?.quebec,
      gender: current?.gender,
      district: current?.district,
    };
  }

  function saveNewCase(event: React.FormEvent) {
    event.preventDefault();
    if (!store) return;
    const error = validateCaseForm(form);
    if (error) {
      show("error", error);
      return;
    }
    const id = nextCaseId(store.cases.map((item) => item.id));
    const created = caseFromForm(id);
    const evidence = ensureChecklist(created, []);
    update({
      ...store,
      cases: [...store.cases, created],
      evidence: [...store.evidence, ...evidence],
      notice: `Case ${id} saved.`,
    });
    void log("create-case", id, created.applicant);
    setForm(emptyCaseForm());
    show("ok", `Case ${id} saved.`);
    router.push(`/app/?case=${id}&tab=overview`);
  }

  function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!store || !editingId) return;
    const current = store.cases.find((item) => item.id === editingId);
    if (!current) {
      show("error", "That case is no longer in this browser.");
      return;
    }
    const error = validateCaseForm(form);
    if (error) {
      show("error", error);
      return;
    }
    const updated = caseFromForm(editingId, current);
    const extra = ensureChecklist(updated, store.evidence);
    update({
      ...store,
      cases: store.cases.map((item) => (item.id === editingId ? updated : item)),
      evidence: [...store.evidence, ...extra],
      notice: `Case ${editingId} updated.`,
    });
    void log("edit-case", editingId, updated.applicant);
    setEditingId(null);
    setForm(emptyCaseForm());
    show("ok", `Case ${editingId} updated.`);
  }

  function deleteCase(id: string) {
    if (!store) return;
    update({
      ...store,
      cases: store.cases.filter((item) => item.id !== id),
      evidence: store.evidence.filter((item) => item.caseId !== id),
      issues: store.issues.filter((item) => item.caseId !== id),
      drafts: store.drafts.filter((item) => item.caseId !== id),
      turns: store.turns.filter((item) => item.caseId !== id),
      notice: `Case ${id} deleted.`,
    });
    void log("delete-case", id, "Deleted after confirmation");
    setConfirmDelete(null);
    show("ok", `Case ${id} deleted.`);
  }

  async function receiveEvidence(item: Evidence) {
    if (!store || !file) return;
    const draft = fileDrafts[item.id];
    if (!draft?.file) {
      show("error", "Choose a PDF or image file first.");
      return;
    }
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(draft.file.type) && !/\.(pdf|png|jpe?g|webp|gif)$/i.test(draft.file.name)) {
      show("error", "Choose a PDF or image file.");
      return;
    }
    if (draft.issueDate && !parseISODate(draft.issueDate)) {
      show("error", "Issue date must be a real date.");
      return;
    }
    const fields: Record<string, string> = {
      ...item.fields,
      fileName: draft.file.name,
      fileType: draft.file.type || "unknown",
      fileSize: String(draft.file.size),
      issueDate: draft.issueDate,
      amount: draft.amount,
      received: "Received",
      contentRead: "no",
    };
    if (item.type === "bank") {
      if (draft.issueDate) fields.statementEnd = draft.issueDate;
      if (draft.amount) fields.lowestBalanceBdt = draft.amount;
    }
    const nextEvidence = store.evidence.map((row) =>
      row.id === item.id
        ? { ...row, fields, status: "present" as const, source: "File recorded in this browser. Content was not read.", addedAt: today }
        : row,
    );
    const result = consistencyAgent(file, nextEvidence, store.settings);
    update({
      ...store,
      evidence: nextEvidence,
      issues: [...store.issues.filter((issue) => issue.caseId !== file.id), ...result.output],
      notice: `${item.type} marked Received.`,
    });
    await log("receive-evidence", file.id, `${item.type} ${draft.file.name} ${draft.file.size} bytes`);
    show("ok", `${item.type} marked Received. File content was not read. Checks ran again.`);
  }

  if (!file) {
    return (
      <main>
        <h1 className="mb-2 text-3xl font-semibold">Today&apos;s Desk</h1>
        <p className="mb-6 text-[var(--muted)]">Cases grouped by what needs a person now. Search, filter, edit, and new cases stay below.</p>
        {flash ? (
          <p className={`mb-4 text-sm ${flash.kind === "error" ? "text-[var(--block)]" : "text-[var(--accent)]"}`} role="status">
            {flash.text}
          </p>
        ) : null}
        {store.notice ? <p className="mb-4 text-sm">{store.notice}</p> : null}

        <section className="mb-8">
          <h2 className="mb-3 text-xl font-semibold">Today&apos;s tasks</h2>
          {tasks.length ? (
            <ul className="grid gap-3">
              {tasks.map((task) => (
                <li key={task.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-3">
                  <Link href={task.href}>{task.title}</Link>
                  <button
                    type="button"
                    className="border border-[var(--line)] px-2 py-1 text-sm"
                    onClick={() => {
                      update({ ...store, doneTasks: [...(store.doneTasks ?? []), task.id] });
                      void log("task-done", task.caseId, task.title);
                      show("ok", "Task marked done.");
                    }}
                  >
                    Mark done
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No open tasks.</p>
          )}
        </section>

        {(["Fix now", "Due soon", "Ready for approval"] as const).map((group) => {
          const rows = sorted.filter(
            (item) => deskGroup(item, store.evidence, store.drafts, store.settings, today) === group,
          );
          return (
            <section key={group} className="mb-8">
              <h2 className="mb-3 text-xl font-semibold">{group}</h2>
              {rows.length ? (
                <ul className="grid gap-4">
                  {rows.map((item) => {
                    const action = nextBestAction(item, store.evidence, store.drafts, store.turns, store.settings, today);
                    return (
                      <li key={item.id} className="desk-row">
                        <p className="font-semibold">
                          {item.applicant} · {item.id}
                        </p>
                        <p className="text-sm">
                          Nearest deadline: {item.plannedApplyDate}{" "}
                          {dateStatus(item.plannedApplyDate, today) === "Overdue" ? (
                            <span className="text-[var(--block)]">Overdue</span>
                          ) : null}
                        </p>
                        <p className="text-sm">{mainProblem(item, store.evidence, store.settings, today)}</p>
                        <Link href={action.href} className="btn btn-primary mt-3 inline-block">
                          {action.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>No cases in {group}.</p>
              )}
            </section>
          );
        })}

        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Search cases
            <input
              className="border border-[var(--line)] bg-white px-2 py-1"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Status filter
            <select
              className="border border-[var(--line)] bg-white px-2 py-1"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All stages</option>
              {stages.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </label>
        </div>

        <table className="mb-10 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th className="py-2">Case</th>
              <th>Applicant</th>
              <th>Country</th>
              <th>Planned apply</th>
              <th>Stage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length ? null : (
              <tr>
                <td className="py-3" colSpan={6}>
                  No cases match this search or status filter.
                </td>
              </tr>
            )}
            {sorted.map((item) => (
              <tr key={item.id} className="border-b border-[var(--line)]">
                <td className="py-2">
                  <Link href={`/app/?case=${item.id}&tab=overview`}>{item.id}</Link>
                </td>
                <td>{item.applicant}</td>
                <td>{item.country}</td>
                <td>
                  {item.plannedApplyDate}{" "}
                  {dateStatus(item.plannedApplyDate, today) === "Overdue" ? (
                    <span className="text-[var(--block)]">Overdue</span>
                  ) : null}
                </td>
                <td>{item.stage}</td>
                <td className="py-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="underline"
                      onClick={() => {
                        setEditingId(item.id);
                        setForm(caseToForm(item));
                        show("ok", `Editing ${item.id}.`);
                      }}
                    >
                      Edit
                    </button>
                    {confirmDelete === item.id ? (
                      <>
                        <button type="button" className="text-[var(--block)] underline" onClick={() => deleteCase(item.id)}>
                          Confirm delete
                        </button>
                        <button type="button" className="underline" onClick={() => setConfirmDelete(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" className="underline" onClick={() => setConfirmDelete(item.id)}>
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mb-3 text-xl font-semibold">{editingId ? `Edit ${editingId}` : "New case"}</h2>
        <form onSubmit={editingId ? saveEdit : saveNewCase} className="grid max-w-xl gap-3">
          {(
            [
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
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="grid gap-1 text-sm">
              {label}
              <input
                required
                className="border border-[var(--line)] bg-white px-2 py-1"
                type={key.includes("Date") || key === "dob" || key === "courseStart" ? "date" : "text"}
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </label>
          ))}
          <label className="grid gap-1 text-sm">
            Country
            <select
              className="border border-[var(--line)] bg-white px-2 py-1"
              value={form.country}
              onChange={(event) => setForm({ ...form, country: event.target.value as Country })}
            >
              <option>UK</option>
              <option>Canada</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary w-fit">
              {editingId ? "Save changes" : "Save case"}
            </button>
            {editingId ? (
              <button
                type="button"
                className="border border-[var(--line)] px-4 py-2"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyCaseForm());
                  show("ok", "Edit cancelled.");
                }}
              >
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>
        <p className="mt-8">
          <button
            type="button"
            className="border border-[var(--block)] px-3 py-1 text-[var(--block)]"
            onClick={() => {
              wipe();
              show("ok", "Demo data reset. Seed cases CASE-1001 to CASE-1004 are back.");
            }}
          >
            Reset demo data
          </button>
        </p>
      </main>
    );
  }

  const funds = fundsSummary(file, store.evidence, store.settings);
  const bank = store.evidence.find((item) => item.caseId === file.id && item.type === "bank");
  const deadlines = deadlineAgent(file, store.evidence, today);
  const whatIfWindow = statementWindowPass(bank?.fields.statementEnd, whatIf || file.plannedApplyDate);
  const drafts = store.drafts.filter((item) => item.caseId === file.id);
  const worksheet = drafts.find((item) => item.kind === "worksheet");
  const messageEn = drafts.find((item) => item.kind === "message-en");
  const messageBn = drafts.find((item) => item.kind === "message-bn");
  const activeMessage = msgLang === "en" ? messageEn : messageBn;
  const turns = store.turns.filter((item) => item.caseId === file.id);
  const need = file.country === "UK" ? ukFundsNeed(file.tuition, file.paid, file.courseMonths, file.insideLondon) : canadaFundsNeed(file.tuition, file.paid);
  const caseEvidence = store.evidence.filter((item) => item.caseId === file.id);
  const missingTypes = checklistTypes(file, today).filter(
    (type) => !caseEvidence.some((item) => item.type === type && (item.status === "present" || item.fields.received === "Received")),
  );
  const blocks = blockingOpen(issues, file.id);
  const downloadLockReason = !worksheet
    ? "Download is locked because no worksheet has been generated."
    : worksheet.status !== "approved"
      ? `Download is locked because the worksheet status is ${worksheet.status}, not approved.`
      : "";

  return (
    <main>
      {flash ? (
        <p className={`mb-4 text-sm ${flash.kind === "error" ? "text-[var(--block)]" : "text-[var(--accent)]"}`} role="status">
          {flash.text}
        </p>
      ) : null}
      <p className="mb-2 text-sm">
        <Link href="/app/">All cases</Link>
      </p>
      <CaseGuide caseId={file.id} />
      <h1 className="text-3xl font-semibold">
        {file.id} · {file.applicant}
      </h1>
      <p className="mb-4 text-sm text-[var(--muted)]">
        {file.country} · {file.city} · {file.stage} · assigned to {file.assignedTo}
      </p>
      <nav className="mb-6 flex flex-wrap gap-3 text-sm" aria-label="Case tabs">
        {TABS.map((name) => (
          <Link
            key={name}
            href={`/app/?case=${file.id}&tab=${name}`}
            className={tab === name ? "font-semibold text-[var(--accent)]" : ""}
          >
            {name[0].toUpperCase() + name.slice(1)}
          </Link>
        ))}
      </nav>
      <RouteLine stops={caseJourney(file, store.evidence, store.drafts, store.turns, store.settings, today)} />
      <NextActionCard action={nextBestAction(file, store.evidence, store.drafts, store.turns, store.settings, today)} />

      {tab === "overview" && (
        <section>
          <p className="mb-3">
            Funds need {file.currency} {funds.need}. Lowest balance {funds.has ?? "Unknown"}.
          </p>
          <IssueList issues={issues} whyId={whyId} setWhyId={setWhyId} />
          <ContinueLink href={`/app/?case=${file.id}&tab=evidence`} label="Continue to next step" />
        </section>
      )}

      {tab === "deadlines" && (
        <section className="grid max-w-xl gap-3">
          <p>Method badge: Rules-based</p>
          <label className="grid gap-1 text-sm">
            Planned apply date
            <input
              id="planned-date"
              type="date"
              className="border border-[var(--line)] bg-white px-2 py-1"
              defaultValue={file.plannedApplyDate}
              key={file.plannedApplyDate}
            />
          </label>
          <button
            type="button"
            className="btn w-fit"
            onClick={() => {
              const input = document.getElementById("planned-date") as HTMLInputElement | null;
              const value = input?.value ?? "";
              if (!parseISODate(value)) {
                show("error", "Planned apply date must be a real date.");
                return;
              }
              update({
                ...store,
                cases: store.cases.map((item) => (item.id === file.id ? { ...item, plannedApplyDate: value } : item)),
              });
              const result = consistencyAgent({ ...file, plannedApplyDate: value }, store.evidence, store.settings);
              update({
                ...store,
                cases: store.cases.map((item) => (item.id === file.id ? { ...item, plannedApplyDate: value } : item)),
                issues: [...store.issues.filter((issue) => issue.caseId !== file.id), ...result.output],
              });
              void log("edit-case", file.id, `Planned apply date ${value}`);
              show("ok", `Planned apply date saved. Checks ran again.`);
            }}
          >
            Save planned date
          </button>
          <ul className="list-disc pl-5">
            {Object.entries(deadlines.output).map(([key, value]) => (
              <li key={key}>
                {key}: {value}
              </li>
            ))}
          </ul>
          <label className="grid gap-1 text-sm">
            What-if application date (not saved)
            <input
              id="what-if"
              type="date"
              className="border border-[var(--line)] bg-white px-2 py-1"
              value={whatIf}
              onChange={(event) => setWhatIf(event.target.value)}
            />
          </label>
          <p>
            Statement window: {whatIfWindow.status}
            {whatIfWindow.days !== null ? ` · ${whatIfWindow.days} days after statement end` : ""}
          </p>
          {whatIfWindow.status === "Blocked" ? (
            <p className="text-[var(--block)]">Blocked. Day count {whatIfWindow.days}.</p>
          ) : null}
          <ContinueLink href={`/app/?case=${file.id}&tab=evidence`} label="Continue to next step" />
        </section>
      )}

      {tab === "evidence" && (
        <section>
          <p className="mb-3 text-sm">
            Choose a PDF or image for each checklist item. The browser stores the file name, type, size, issue date and
            amount. File content is not read.
          </p>
          {missingTypes.length ? <p className="mb-3 text-sm">Still missing: {missingTypes.join(", ")}.</p> : null}
          <div className="mb-4 grid gap-4">
            {caseEvidence.map((item) => {
              const draft = fileDrafts[item.id] ?? { issueDate: item.fields.issueDate ?? "", amount: item.fields.amount ?? "" };
              return (
                <article key={item.id} id={`evidence-${item.type}`} className="border-t border-[var(--line)] pt-3">
                  <p className="font-semibold">
                    {item.type} · {evidenceLabel(item)}
                  </p>
                  <p className="text-sm text-[var(--muted)]">{JSON.stringify(item.fields)}</p>
                  <label className="mt-2 grid gap-1 text-sm">
                    PDF or image
                    <input
                      id={`file-${item.type}`}
                      type="file"
                      accept="application/pdf,image/*"
                      onChange={(event) =>
                        setFileDrafts({
                          ...fileDrafts,
                          [item.id]: { ...draft, file: event.target.files?.[0] },
                        })
                      }
                    />
                  </label>
                  <label className="mt-2 grid gap-1 text-sm">
                    Issue date
                    <input
                      id={`date-${item.type}`}
                      type="date"
                      className="border border-[var(--line)] bg-white px-2 py-1"
                      value={draft.issueDate}
                      onChange={(event) =>
                        setFileDrafts({ ...fileDrafts, [item.id]: { ...draft, issueDate: event.target.value } })
                      }
                    />
                  </label>
                  <label className="mt-2 grid gap-1 text-sm">
                    Amount
                    <input
                      id={`amount-${item.type}`}
                      className="border border-[var(--line)] bg-white px-2 py-1"
                      value={draft.amount}
                      onChange={(event) =>
                        setFileDrafts({ ...fileDrafts, [item.id]: { ...draft, amount: event.target.value } })
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="mt-2 border border-[var(--accent)] px-3 py-1"
                    onClick={() => void receiveEvidence(item)}
                  >
                    Mark Received
                  </button>
                </article>
              );
            })}
          </div>
          <button
            type="button"
            className="mb-4 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white"
            onClick={() => void persistIssues()}
          >
            Run checks
          </button>
          <label className="mb-2 grid gap-1 text-sm">
            Paste evidence text
            <textarea
              className="min-h-24 border border-[var(--line)] bg-white px-2 py-1"
              value={paste}
              onChange={(event) => setPaste(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="mb-4 border border-[var(--line)] px-3 py-1"
            onClick={() => {
              const parsed = evidenceAgent(paste, file);
              if (parsed.output.warning) {
                void log("injection-warning", file.id, parsed.output.warning);
                show("error", parsed.output.warning);
              } else {
                show("ok", `Parsed as ${parsed.output.type}. Case facts were not changed.`);
              }
            }}
          >
            Extract fields
          </button>
          <IssueList issues={issues} whyId={whyId} setWhyId={setWhyId} />
          <ContinueLink href={`/app/?case=${file.id}&tab=interview`} label="Continue to next step" />
        </section>
      )}

      {tab === "interview" && (
        <section className="grid max-w-2xl gap-3">
          <button
            type="button"
            className="w-fit border border-[var(--line)] px-3 py-1"
            onClick={() => {
              void loadModel(setProgress).then(setAiReady);
            }}
          >
            Load on-device model
          </button>
          {progress ? <p className="text-sm">{progress}</p> : null}
          <label className="grid gap-1 text-sm">
            Question
            <select
              className="border border-[var(--line)] bg-white px-2 py-1"
              value={questionId}
              onChange={(event) => setQuestionId(event.target.value)}
            >
              {QUESTIONS.map((question) => (
                <option key={question.id} value={question.id}>
                  {question.en}
                </option>
              ))}
            </select>
          </label>
          <p className="bangla text-sm">{QUESTIONS.find((item) => item.id === questionId)?.bn}</p>
          <label className="grid gap-1 text-sm">
            Applicant answer
            <textarea
              id="answer"
              className="min-h-24 border border-[var(--line)] bg-white px-2 py-1"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="w-fit border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white"
            onClick={() => {
              void (async () => {
                let override: number | undefined;
                if (aiReady) {
                  const question = QUESTIONS.find((item) => item.id === questionId);
                  const scored = await relevanceScore(question?.en ?? "", answer);
                  if (scored.method === "On-device AI") override = Math.max(0, scored.score);
                }
                const result = await interviewAgent(file, questionId, answer, override);
                update({ ...store, turns: [...store.turns, result.output] });
                await log("interview-score", file.id, `${result.output.score} ${result.method}`);
                show("ok", `Answer scored ${result.output.score}.`);
              })();
            }}
          >
            Score answer
          </button>
          {turns.map((turn) => (
            <article key={turn.id} className="border-t border-[var(--line)] pt-3">
              <p>
                Score {turn.score} · {turn.method}
              </p>
              <p>{turn.answer}</p>
              {turn.flags.map((flag) => (
                <p key={flag} className="text-[var(--block)]">
                  {flag}
                </p>
              ))}
            </article>
          ))}
          <ContinueLink href={`/app/?case=${file.id}&tab=messages`} label="Continue to next step" />
        </section>
      )}

      {tab === "messages" && (
        <section className="grid max-w-2xl gap-3">
          <button
            type="button"
            className="w-fit border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white"
            onClick={() => {
              const drafted = messageAgent(file, issues);
              const nextDrafts = store.drafts.filter(
                (item) => !(item.caseId === file.id && (item.kind === "message-en" || item.kind === "message-bn")),
              );
              nextDrafts.push(
                {
                  id: `${file.id}-MEN`,
                  caseId: file.id,
                  kind: "message-en",
                  lang: "en",
                  body: drafted.output.en,
                  status: "draft",
                  checker: "pass",
                  approvedBy: "",
                },
                {
                  id: `${file.id}-MBN`,
                  caseId: file.id,
                  kind: "message-bn",
                  lang: "bn",
                  body: drafted.output.bn,
                  status: "draft",
                  checker: "pass",
                  approvedBy: "",
                },
              );
              update({ ...store, drafts: nextDrafts });
              setEditBody(drafted.output.en);
              void log("draft-message", file.id, "Rules-based template");
              show("ok", "Draft messages created. Nothing was sent.");
            }}
          >
            Draft message
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="border border-[var(--line)] px-3 py-1"
              onClick={() => {
                setMsgLang("en");
                setEditBody(messageEn?.body ?? "");
              }}
            >
              English
            </button>
            <button
              type="button"
              className="border border-[var(--line)] px-3 py-1"
              onClick={() => {
                setMsgLang("bn");
                setEditBody(messageBn?.body ?? "");
              }}
            >
              Bangla
            </button>
          </div>
          {activeMessage ? (
            <>
              <p>
                Status {activeMessage.status}. Rules-based template.
              </p>
              <textarea
                className={`min-h-32 border border-[var(--line)] bg-white px-2 py-1 ${msgLang === "bn" ? "bangla" : ""}`}
                value={editBody || activeMessage.body}
                onChange={(event) => setEditBody(event.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="border border-[var(--line)] px-3 py-1"
                  onClick={() => {
                    const body = editBody || activeMessage.body;
                    update({
                      ...store,
                      drafts: store.drafts.map((item) => (item.id === activeMessage.id ? { ...item, body, status: "draft" } : item)),
                    });
                    void log("edit-message", file.id, `${activeMessage.lang} draft edited`);
                    show("ok", "Draft saved. Nothing was sent.");
                  }}
                >
                  Save draft
                </button>
                <button
                  type="button"
                  className="border border-[var(--accent)] px-3 py-1"
                  onClick={() => {
                    update({
                      ...store,
                      drafts: store.drafts.map((item) =>
                        item.id === activeMessage.id ? { ...item, status: "approved", approvedBy: store.actor } : item,
                      ),
                    });
                    void log("approve-message", file.id, `${activeMessage.lang} draft approved. Nothing sent.`);
                    show("ok", "Draft approved. Nothing was sent.");
                  }}
                >
                  Approve draft
                </button>
                <button
                  type="button"
                  className="border border-[var(--line)] px-3 py-1"
                  onClick={() => {
                    const body = editBody || activeMessage.body;
                    void navigator.clipboard.writeText(body).then(
                      () => {
                        void log("copy-message", file.id, `${activeMessage.lang} draft copied`);
                        show("ok", "Draft copied. Nothing was sent.");
                      },
                      () => show("error", "Copy failed in this browser."),
                    );
                  }}
                >
                  Copy draft
                </button>
              </div>
            </>
          ) : (
            <p>Draft a message to edit, approve, or copy it.</p>
          )}
          <ContinueLink href={`/app/?case=${file.id}&tab=form`} label="Continue to next step" />
        </section>
      )}

      {tab === "form" && (
        <section className="grid max-w-2xl gap-3">
          <button
            type="button"
            id="generate"
            className="btn btn-primary w-fit"
            onClick={() => {
              const generated = formAgent(file, store.evidence, store.settings);
              const checked = checkerAgent(file, generated.output, need);
              const nextDrafts = store.drafts.filter((item) => !(item.caseId === file.id && item.kind === "worksheet"));
              nextDrafts.push({
                id: `${file.id}-W`,
                caseId: file.id,
                kind: "worksheet",
                lang: "en",
                body: checked.output.body,
                status: "draft",
                checker: checked.ok ? "pass" : "needsHuman",
                approvedBy: "",
              });
              update({ ...store, drafts: nextDrafts });
              void log("generate-worksheet", file.id, checked.output.attempts.join("; "));
              show("ok", "Worksheet generated. Download stays locked until approval.");
            }}
          >
            Generate worksheet
          </button>
          {worksheet ? (
            <pre className="whitespace-pre-wrap border border-[var(--line)] bg-white p-3 text-sm">{worksheet.body}</pre>
          ) : null}
          <p>Healthcare surcharge: GBP {file.country === "UK" ? healthcareSurcharge(file.visaMonths) : 0}</p>
          {downloadUnlocked(store.drafts, file.id) ? (
            <button
              type="button"
              id="download"
              className="btn w-fit"
              onClick={() => {
                const blob = new Blob([worksheet?.body ?? ""], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${file.id}-worksheet.txt`;
                a.click();
                void log("download-worksheet", file.id, "Downloaded approved worksheet");
                show("ok", "Worksheet downloaded.");
              }}
            >
              Download
            </button>
          ) : (
            <div>
              <button type="button" disabled className="w-fit border border-[var(--line)] px-4 py-2 opacity-60">
                Download locked until approval
              </button>
              <p className="mt-2 text-sm text-[var(--block)]">{downloadLockReason}</p>
              {blocks.length ? (
                <p className="text-sm">Open blocking issues: {blocks.map((item) => item.message).join(" ")}</p>
              ) : null}
            </div>
          )}
          <ContinueLink href="/admin/" label="Continue to next step" />
        </section>
      )}

      {tab === "history" && (
        <section>
          {store.audit.filter((event) => event.target === file.id).length ? (
            <ol className="list-decimal pl-5 text-sm">
              {store.audit
                .filter((event) => event.target === file.id)
                .map((event) => (
                  <li key={event.id}>
                    {event.at} · {event.actor} · {event.action} · {event.detail}
                  </li>
                ))}
            </ol>
          ) : (
            <p>No history for this case yet.</p>
          )}
          <ContinueLink href={`/app/?case=${file.id}&tab=overview`} label="Continue to next step" />
        </section>
      )}
    </main>
  );
}

function NextActionCard({
  action,
}: {
  action: ReturnType<typeof nextBestAction>;
}) {
  return (
    <section className="next-card mb-6" aria-label="Next best action">
      <h2 className="text-xl font-semibold">Next best action</h2>
      <p className="mt-2 font-semibold">{action.what}</p>
      <p className="mt-2 text-sm">{action.why}</p>
      <p className="mt-2 text-sm">By {action.byWhen}.</p>
      <Link href={action.href} className="btn btn-primary mt-4 inline-block">
        {action.label}
      </Link>
    </section>
  );
}

function ContinueLink({ href, label }: { href: string; label: string }) {
  return (
    <p className="mt-6">
      <Link href={href} className="btn btn-primary inline-block">
        {label}
      </Link>
    </p>
  );
}

function IssueList({
  issues,
  whyId,
  setWhyId,
}: {
  issues: ReturnType<typeof runChecks>;
  whyId: string | null;
  setWhyId: (id: string | null) => void;
}) {
  if (!issues.length) return <p>No open issues from the current rules.</p>;
  return (
    <ul id="issues" className="grid gap-3">
      {issues.map((issue) => {
        const rule = ruleById(issue.ruleId);
        const target = fixTarget(issue);
        return (
          <li key={issue.id} className="border-t border-[var(--line)] pt-3">
            <p className={issue.severity === "block" ? "text-[var(--block)]" : ""}>
              {issue.severity}: {issue.message}
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" className="text-sm underline" onClick={() => setWhyId(whyId === issue.id ? null : issue.id)}>
                Why?
              </button>
              <Link href={target.href} className="btn inline-block text-sm">
                Fix this
              </Link>
            </div>
            {whyId === issue.id ? (
              <p className="mt-2 text-sm">
                {issue.explanation} Rule {issue.ruleId}. Evidence {issue.evidenceIds.join(", ") || "none"}.{" "}
                {rule ? (
                  <a href={rule.sourceUrl} target="_blank" rel="noreferrer">
                    {rule.sourceUrl}
                  </a>
                ) : null}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
