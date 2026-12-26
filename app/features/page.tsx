import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

const CLAIMS = [
  ["Start user demo and open CASE-1002 with three problems, no login.", "/demo-user/"],
  ["CASE-1001 Deadlines: what-if date over 31 days after statement end turns Blocked.", "/app/?case=CASE-1001&tab=deadlines"],
  ["CASE-1002 Evidence: Run checks shows Akter/Akhter, GBP 827 short, and 40-day statement.", "/app/?case=CASE-1002&tab=evidence"],
  ["CASE-1002 Interview: “My father pays” flags the uncle conflict with a score and method badge.", "/app/?case=CASE-1002&tab=interview"],
  ["CASE-1002 Messages: English and Bangla drafts share the same numbers.", "/app/?case=CASE-1002&tab=messages"],
  ["CASE-1001 Form: Generate worksheet. Download stays locked until approval.", "/app/?case=CASE-1001&tab=form"],
  ["Admin demo: approve CASE-1001 worksheet. CASE-1002 cannot be approved while blocked.", "/demo-admin/"],
  ["New case: save, refresh, and keep its checklist and dates.", "/app/"],
  ["Audit: Verify chain, then Simulate tampering on a copy.", "/audit/"],
];

export default function FeaturesPage() {
  return (
    <main>
      <PageTitle title="Features">Each claim has an Open this link. Unfinished items are listed below.</PageTitle>
      <ol className="mb-8 list-decimal pl-5">
        {CLAIMS.map(([text, href]) => (
          <li key={href} className="mb-3">
            {text}{" "}
            <Link href={href}>Open this</Link>
          </li>
        ))}
      </ol>
      <h2 className="mb-2 text-xl font-semibold">Limits</h2>
      <p>Two countries, English-only model, rules change, no OCR, not legal advice.</p>
    </main>
  );
}
