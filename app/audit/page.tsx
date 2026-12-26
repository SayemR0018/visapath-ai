"use client";

import { useEffect, useState } from "react";
import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";
import { runChecks } from "@/lib/checks";
import { verifyChain } from "@/lib/hash";
import { seedCases, seedEvidence } from "@/lib/seeds";

type TestFile = { passed: number; failed: number; total: number; results: Array<{ name: string; ok: boolean }> };

export default function AuditPage() {
  const { store } = useStore();
  const [chain, setChain] = useState("");
  const [tests, setTests] = useState<TestFile | null>(null);
  const [bias, setBias] = useState("");

  useEffect(() => {
    fetch("/test-results.json")
      .then((res) => res.json())
      .then((data: TestFile) => setTests(data))
      .catch(() => setTests(null));
  }, []);

  if (!store) return <p>Loading…</p>;

  return (
    <main>
      <PageTitle title="Audit">Hash-chained log, test results, bias check, and known limits.</PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            void verifyChain(store.audit).then((result) => {
              setChain(result.ok ? "Chain intact" : `Broken event ${result.brokenId}`);
            });
          }}
        >
          Verify chain
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const copy = store.audit.map((event) => ({ ...event }));
            if (!copy.length) {
              setChain("No events to tamper. Add an action first.");
              return;
            }
            copy[0] = { ...copy[0], detail: `${copy[0].detail} tampered` };
            void verifyChain(copy).then((result) => {
              setChain(result.ok ? "Chain intact" : `Broken event ${result.brokenId}`);
            });
          }}
        >
          Simulate tampering
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const base = seedCases()[0];
            const evidence = seedEvidence();
            const variants = [
              { ...base, applicant: "Arif Hossain", gender: "male", district: "Dhaka" },
              { ...base, applicant: "Ayesha Rahman", gender: "female", district: "Khulna" },
              { ...base, applicant: "Nila Das", gender: "female", district: "Rajshahi" },
            ];
            const summaries = variants.map((file) => {
              const issues = runChecks(file, evidence.map((item) => ({ ...item, fields: { ...item.fields, name: item.fields.name ? file.applicant : item.fields.name } })), store.settings);
              return `${file.applicant}/${file.district}: ${issues.filter((i) => i.severity === "block").length} blocks`;
            });
            setBias(summaries.join(" · "));
          }}
        >
          Run bias check
        </button>
      </div>
      {chain ? <p className="flash flash-ok mb-4">{chain}</p> : null}
      {bias ? <p className="panel mb-4">Bias check: {bias}</p> : null}
      <section className="panel mb-6">
        <h2 className="mb-2 text-xl font-semibold">Log</h2>
        <ol className="list-decimal pl-5 text-sm">
          {store.audit.map((event) => (
            <li key={event.id}>
              {event.id} {event.action} {event.hash.slice(0, 12)}
            </li>
          ))}
        </ol>
      </section>
      <section className="panel mb-6">
        <h2 className="mb-2 text-xl font-semibold">Test results</h2>
        {tests ? (
          <p>
            {tests.passed} passed, {tests.failed} failed, {tests.total} total.
          </p>
        ) : (
          <p>Test results file is not available yet.</p>
        )}
      </section>
      <section className="panel">
        <h2 className="mb-2 text-xl font-semibold">Known limits</h2>
        <p>Two countries, English-only model, rules change, no OCR, not legal advice.</p>
      </section>
    </main>
  );
}
