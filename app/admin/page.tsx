"use client";

import { useState } from "react";
import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";
import { blockingOpen, canApprove, runChecks } from "@/lib/checks";

export default function AdminPage() {
  const { store, update, log } = useStore();
  const [reason, setReason] = useState("");
  const [assignee, setAssignee] = useState("Nusrat Jahan");
  if (!store) return <p>Loading…</p>;

  const waiting = store.drafts.filter((draft) => draft.kind === "worksheet" && draft.status === "draft");

  return (
    <main>
      <PageTitle title="Admin">
        Approval queue, reassignment, exchange rates, and reset. Demo role only.
      </PageTitle>
      {store.role !== "admin" ? <p className="mb-4">Switch to Kamal or start the admin demo to approve.</p> : null}
      <h2 className="mb-2 text-xl font-semibold">Approval queue</h2>
      <ul className="mb-8 grid gap-4">
        {waiting.map((draft) => {
          const file = store.cases.find((item) => item.id === draft.caseId);
          const issues = file ? runChecks(file, store.evidence, store.settings) : [];
          const blocks = blockingOpen(issues, draft.caseId);
          return (
            <li key={draft.id} className="border-t border-[var(--line)] pt-3">
              <p>
                {draft.caseId} worksheet · {draft.status}
              </p>
              {blocks.length ? (
                <p className="text-[var(--block)]">Blocked: {blocks.map((item) => item.message).join(" ")}</p>
              ) : (
                <p>No open blocking issue.</p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="border border-[var(--accent)] px-3 py-1"
                  onClick={() => {
                    if (store.role !== "admin") return;
                    if (!canApprove(issues, draft.caseId, store.role, reason)) return;
                    update({
                      ...store,
                      drafts: store.drafts.map((item) =>
                        item.id === draft.id ? { ...item, status: "approved", approvedBy: store.actor } : item,
                      ),
                    });
                    void log("approve", draft.caseId, reason || "Approved with no blocking issue");
                  }}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="border border-[var(--line)] px-3 py-1"
                  onClick={() => {
                    update({
                      ...store,
                      drafts: store.drafts.map((item) =>
                        item.id === draft.id ? { ...item, status: "rejected" } : item,
                      ),
                    });
                    void log("reject", draft.caseId, "Rejected");
                  }}
                >
                  Reject
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <label className="mb-6 grid max-w-xl gap-1 text-sm">
        Override reason (admin only, required when blocked)
        <input
          className="border border-[var(--line)] bg-white px-2 py-1"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </label>
      <h2 className="mb-2 text-xl font-semibold">Reassign CASE-1002</h2>
      <div className="mb-6 flex gap-2">
        <input
          className="border border-[var(--line)] bg-white px-2 py-1"
          value={assignee}
          onChange={(event) => setAssignee(event.target.value)}
        />
        <button
          type="button"
          className="border border-[var(--line)] px-3 py-1"
          onClick={() => {
            update({
              ...store,
              cases: store.cases.map((item) => (item.id === "CASE-1002" ? { ...item, assignedTo: assignee } : item)),
            });
            void log("reassign", "CASE-1002", assignee);
          }}
        >
          Reassign
        </button>
      </div>
      <h2 className="mb-2 text-xl font-semibold">Exchange rates</h2>
      <p className="mb-2 text-sm">Demo assumption: editable in admin. Default 1 GBP = 160 BDT, 1 CAD = 88 BDT.</p>
      <div className="mb-6 flex flex-wrap gap-3">
        <label className="text-sm">
          GBP to BDT{" "}
          <input
            type="number"
            className="border border-[var(--line)] bg-white px-2 py-1"
            value={store.settings.gbpToBdt}
            onChange={(event) =>
              update({ ...store, settings: { ...store.settings, gbpToBdt: Number(event.target.value) } })
            }
          />
        </label>
        <label className="text-sm">
          CAD to BDT{" "}
          <input
            type="number"
            className="border border-[var(--line)] bg-white px-2 py-1"
            value={store.settings.cadToBdt}
            onChange={(event) =>
              update({ ...store, settings: { ...store.settings, cadToBdt: Number(event.target.value) } })
            }
          />
        </label>
      </div>
      <button
        type="button"
        className="border border-[var(--block)] px-3 py-1 text-[var(--block)]"
        onClick={() => {
          window.localStorage.removeItem("visapath-ai-store-v1");
          window.location.reload();
        }}
      >
        Reset demo data
      </button>
    </main>
  );
}
