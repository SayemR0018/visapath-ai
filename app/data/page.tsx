"use client";

import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";

export default function DataPage() {
  const { wipe } = useStore();
  return (
    <main>
      <PageTitle title="Data">This browser only. No server database.</PageTitle>
      <section className="panel mb-4">
        <h2 className="mb-2 text-xl font-semibold">Model</h2>
        <p>Case, Evidence, Issue, Draft, InterviewTurn, AuditEvent.</p>
      </section>
      <section className="panel mb-4">
        <h2 className="mb-2 text-xl font-semibold">Lineage</h2>
        <p>source → field → rule → issue → draft → approval</p>
      </section>
      <section className="panel mb-4">
        <h2 className="mb-2 text-xl font-semibold">Retention</h2>
        <p>
          Demo data stays in this browser until deleted. Production plan: closed files deleted after 24
          months (Demo assumption).
        </p>
      </section>
      <section className="panel mb-4">
        <h2 className="mb-2 text-xl font-semibold">Location</h2>
        <p>localStorage in this browser, with an in-memory fallback if storage fails.</p>
      </section>
      <button type="button" className="btn text-[var(--block)]" onClick={wipe}>
        Delete my data
      </button>
    </main>
  );
}
