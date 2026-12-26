"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const STEPS = [
  {
    title: "Read the three problems",
    text: "CASE-1002 shows the Akter/Akhter mismatch, the GBP 827 shortfall, and the 40-day statement.",
    href: "/app/?case=CASE-1002&tab=overview",
  },
  {
    title: "Run the evidence checks",
    text: "Open Evidence and click Run checks. Each issue has Why? and a source.",
    href: "/app/?case=CASE-1002&tab=evidence",
  },
  {
    title: "Score the funding answer",
    text: "Open Interview, enter My father pays, and click Score answer.",
    href: "/app/?case=CASE-1002&tab=interview&field=answer",
  },
  {
    title: "Draft the client note",
    text: "Open Messages, click Draft message, then switch English and Bangla.",
    href: "/app/?case=CASE-1002&tab=messages",
  },
  {
    title: "Try a late what-if date",
    text: "Open Deadlines on CASE-1001 and set a what-if date after day 31.",
    href: "/app/?case=CASE-1001&tab=deadlines&field=what-if",
  },
];

function subscribe(onStoreChange: () => void) {
  window.addEventListener("visapath-guide", onStoreChange);
  return () => window.removeEventListener("visapath-guide", onStoreChange);
}

function guideSnapshot() {
  const open = window.sessionStorage.getItem("visapath-guide") === "1" ? "1" : "0";
  const step = window.sessionStorage.getItem("visapath-guide-step") ?? "0";
  return `${open}|${step}`;
}

function serverSnapshot() {
  return "0|0";
}

function publish() {
  window.dispatchEvent(new Event("visapath-guide"));
}

export function CaseGuide({ caseId }: { caseId: string }) {
  const snapshot = useSyncExternalStore(subscribe, guideSnapshot, serverSnapshot);
  const [openFlag, stepText] = snapshot.split("|");
  const step = Math.min(Math.max(Number(stepText) || 0, 0), STEPS.length - 1);

  if (openFlag !== "1") return null;
  if (caseId !== "CASE-1002" && caseId !== "CASE-1001") return null;
  const current = STEPS[step];

  function close() {
    window.sessionStorage.removeItem("visapath-guide");
    window.sessionStorage.removeItem("visapath-guide-step");
    publish();
  }

  function go(next: number) {
    window.sessionStorage.setItem("visapath-guide-step", String(next));
    publish();
  }

  return (
    <aside className="guide-card mb-6" aria-label="Case guide">
      <p className="text-sm text-[var(--muted)]">
        Guide {step + 1} of {STEPS.length}
      </p>
      <h2 className="mt-1 text-xl font-semibold">{current.title}</h2>
      <p className="mt-2">{current.text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={current.href} className="btn btn-primary">
          Open this step
        </Link>
        {step > 0 ? (
          <button type="button" className="btn" onClick={() => go(step - 1)}>
            Back
          </button>
        ) : null}
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn" onClick={() => go(step + 1)}>
            Next guide step
          </button>
        ) : null}
        <button type="button" className="btn" onClick={close}>
          Skip guide
        </button>
      </div>
    </aside>
  );
}
