"use client";

import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";

export default function DataPage() {
  const { wipe } = useStore();
  return (
    <main>
      <PageTitle title="Data">This browser only. No server database.</PageTitle>
      <h2 className="mb-2 text-xl font-semibold">Model</h2>
      <p className="mb-4">Case, Evidence, Issue, Draft, InterviewTurn, AuditEvent.</p>
      <h2 className="mb-2 text-xl font-semibold">Lineage</h2>
      <p className="mb-4">source → field → rule → issue → draft → approval</p>
      <h2 className="mb-2 text-xl font-semibold">Retention</h2>
      <p className="mb-4">
        Demo data stays in this browser until deleted. Production plan: closed files deleted after 24
        months (Demo assumption).
      </p>
      <h2 className="mb-2 text-xl font-semibold">Location</h2>
      <p className="mb-4">localStorage in this browser, with an in-memory fallback if storage fails.</p>
      <button type="button" className="border border-[var(--block)] px-3 py-1 text-[var(--block)]" onClick={wipe}>
        Delete my data
      </button>
    </main>
  );
}
