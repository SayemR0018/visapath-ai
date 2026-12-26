"use client";

import { useRouter } from "next/navigation";
import { PageTitle } from "@/components/PageTitle";
import { useStore } from "@/components/StoreProvider";

const STEPS = [
  "Open CASE-1002 and read the three problems.",
  "Open Evidence and click Run checks.",
  "Open Interview and answer the funding question with: My father pays",
  "Open Messages, draft the note, and switch English and Bangla.",
  "Open Deadlines on CASE-1001 and try a what-if date after day 31.",
];

export default function DemoUserPage() {
  const router = useRouter();
  const { startDemo, log } = useStore();
  return (
    <main>
      <PageTitle title="User demo">
        One click enters as Nusrat Jahan. No login. Seed cases reset; user-created cases stay.
      </PageTitle>
      <button
        type="button"
        className="btn btn-primary mb-6"
        onClick={() => {
          startDemo("user", "Nusrat Jahan");
          window.sessionStorage.setItem("visapath-guide", "1");
          window.sessionStorage.setItem("visapath-guide-step", "0");
          window.dispatchEvent(new Event("visapath-guide"));
          void log("demo-start", "CASE-1002", "User demo entered");
          router.push("/app/?case=CASE-1002&tab=overview");
        }}
      >
        Start user demo
      </button>
      <ol className="grid gap-3">
        {STEPS.map((step, index) => (
          <li key={step} className="panel">
            <p className="text-sm text-[var(--muted)]">Step {index + 1}</p>
            {step}
          </li>
        ))}
      </ol>
    </main>
  );
}
