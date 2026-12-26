"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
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
import { downloadUnlocked, fundsSummary, runChecks } from "@/lib/checks";
import { todayISO } from "@/lib/dates";
import { QUESTIONS } from "@/lib/interview";
import { ruleById } from "@/lib/rules";
import { useStore } from "./StoreProvider";
import type { Case, Country } from "@/lib/types";

const TABS = ["overview", "deadlines", "evidence", "interview", "messages", "form", "history"] as const;

function urgency(file: Case, today: string): number {
  if (dateStatus(file.plannedApplyDate, today) === "Overdue") return 0;
  return file.plannedApplyDate.localeCompare(today);
}

export function Workspace() {
  const params = useSearchParams();
  const router = useRouter();
  const caseId = params.get("case");
  const tab = (params.get("tab") ?? "overview").toLowerCase();
  const { store, update, log } = useStore();
  const today = todayISO();
  const [whatIf, setWhatIf] = useState("");
  const [paste, setPaste] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionId, setQuestionId] = useState("funding");
  const [progress, setProgress] = useState("");
  const [aiReady, setAiReady] = useState(false);
  const [msgLang, setMsgLang] = useState<"en" | "bn">("en");
  const [whyId, setWhyId] = useState<string | null>(null);
  const [form, setForm] = useState({
    applicant: "",
    dob: "",
    country: "UK" as Country,
    city: "",
    course: "",
    courseStart: "",
    tuition: "0",
    paid: "0",
    sponsorName: "",
    sponsorRelation: "father",
    casDate: "",
    plannedApplyDate: "",
  });

  const file = store?.cases.find((item) => item.id === caseId) ?? null;
  const issues = useMemo(() => {
    if (!store || !file) return [];
    return runChecks(file, store.evidence, store.settings, today);
  }, [store, file, today]);

  if (!store) return <p>Loading local demo data…</p>;

  const sorted = [...store.cases].sort((a, b) => urgency(a, today) - urgency(b, today));

  async function persistIssues() {
    if (!store || !file) return;
    const result = consistencyAgent(file, store.evidence, store.settings);
    const others = store.issues.filter((issue) => issue.caseId !== file.id);
    update({ ...store, issues: [...others, ...result.output] });
    await log("run-checks", file.id, `${result.output.length} issues`);
  }

  function saveNewCase(event: React.FormEvent) {
    event.preventDefault();
    if (!store) return;
    const id = `CASE-${1100 + store.cases.filter((item) => !item.id.startsWith("CASE-100")).length + 1}`;
    const created: Case = {
      id,
      applicant: form.applicant,
      dob: form.dob,
      country: form.country,
      city: form.city,
      insideLondon: form.city.toLowerCase() === "london",
      course: form.course,
      courseStart: form.courseStart,
      courseMonths: 12,
      visaMonths: 16,
      tuition: Number(form.tuition),
      paid: Number(form.paid),
      currency: form.country === "UK" ? "GBP" : "CAD",
      sponsorName: form.sponsorName,
      sponsorRelation: form.sponsorRelation,
      casDate: form.casDate,
      plannedApplyDate: form.plannedApplyDate,
      stage: "Intake",
      assignedTo: store.actor,
    };
    const evidence = [
      {
        id: `${id}-P`,
        caseId: id,
        type: "passport",
        fields: {},
        source: "New case checklist",
        addedAt: today,
        status: "missing" as const,
      },
    ];
    update({ ...store, cases: [...store.cases, created], evidence: [...store.evidence, ...evidence] });
    router.push(`/app/?case=${id}&tab=overview`);
  }

  if (!file) {
    return (
      <main>
        <h1 className="mb-4 text-3xl font-semibold">Cases</h1>
        {store.notice ? <p className="mb-4 text-sm">{store.notice}</p> : null}
        <table className="mb-10 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th className="py-2">Case</th>
              <th>Applicant</th>
              <th>Country</th>
              <th>Planned apply</th>
              <th>Stage</th>
            </tr>
          </thead>
          <tbody>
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
              </tr>
            ))}
          </tbody>
        </table>
        <h2 className="mb-3 text-xl font-semibold">New case</h2>
        <form onSubmit={saveNewCase} className="grid max-w-xl gap-3">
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
          <button type="submit" className="w-fit border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white">
            Save case
          </button>
        </form>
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
  const turns = store.turns.filter((item) => item.caseId === file.id);
  const need = file.country === "UK" ? ukFundsNeed(file.tuition, file.paid, file.courseMonths, file.insideLondon) : canadaFundsNeed(file.tuition, file.paid);

  return (
    <main>
      <p className="mb-2 text-sm">
        <Link href="/app/">All cases</Link>
      </p>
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

      {tab === "overview" && (
        <section>
          <p className="mb-3">
            Funds need {file.currency} {funds.need}. Lowest balance {funds.has ?? "Unknown"}.
          </p>
          <IssueList issues={issues} whyId={whyId} setWhyId={setWhyId} />
        </section>
      )}

      {tab === "deadlines" && (
        <section className="grid max-w-xl gap-3">
          <p>Method badge: Rules-based</p>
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
        </section>
      )}

      {tab === "evidence" && (
        <section>
          <table className="mb-4 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th className="py-2">Type</th>
                <th>Status</th>
                <th>Fields</th>
              </tr>
            </thead>
            <tbody>
              {store.evidence
                .filter((item) => item.caseId === file.id)
                .map((item) => (
                  <tr key={item.id} className="border-b border-[var(--line)]">
                    <td className="py-2">{item.type}</td>
                    <td>{item.status}</td>
                    <td>{JSON.stringify(item.fields)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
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
              if (parsed.output.warning) void log("injection-warning", file.id, parsed.output.warning);
            }}
          >
            Extract fields
          </button>
          <IssueList issues={issues} whyId={whyId} setWhyId={setWhyId} />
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
              void log("draft-message", file.id, "Rules-based template");
            }}
          >
            Draft message
          </button>
          <div className="flex gap-2">
            <button type="button" className="border border-[var(--line)] px-3 py-1" onClick={() => setMsgLang("en")}>
              English
            </button>
            <button type="button" className="border border-[var(--line)] px-3 py-1" onClick={() => setMsgLang("bn")}>
              Bangla
            </button>
          </div>
          {msgLang === "en" && messageEn ? (
            <p>
              Status {messageEn.status}. Rules-based template. {messageEn.body}
            </p>
          ) : null}
          {msgLang === "bn" && messageBn ? (
            <p className="bangla">
              Status {messageBn.status}. Rules-based template. {messageBn.body}
            </p>
          ) : null}
        </section>
      )}

      {tab === "form" && (
        <section className="grid max-w-2xl gap-3">
          <button
            type="button"
            className="w-fit border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white"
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
              className="w-fit border border-[var(--accent)] px-4 py-2"
              onClick={() => {
                const blob = new Blob([worksheet?.body ?? ""], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${file.id}-worksheet.txt`;
                a.click();
              }}
            >
              Download
            </button>
          ) : (
            <button type="button" disabled className="w-fit border border-[var(--line)] px-4 py-2 opacity-60">
              Download locked until approval
            </button>
          )}
        </section>
      )}

      {tab === "history" && (
        <ol className="list-decimal pl-5 text-sm">
          {store.audit
            .filter((event) => event.target === file.id)
            .map((event) => (
              <li key={event.id}>
                {event.at} · {event.actor} · {event.action} · {event.detail}
              </li>
            ))}
        </ol>
      )}
    </main>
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
    <ul className="grid gap-3">
      {issues.map((issue) => {
        const rule = ruleById(issue.ruleId);
        return (
          <li key={issue.id} className="border-t border-[var(--line)] pt-3">
            <p className={issue.severity === "block" ? "text-[var(--block)]" : ""}>
              {issue.severity}: {issue.message}
            </p>
            <button type="button" className="text-sm underline" onClick={() => setWhyId(whyId === issue.id ? null : issue.id)}>
              Why?
            </button>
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

