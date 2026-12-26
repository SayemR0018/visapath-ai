import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

const CLAIMS = [
  {
    where: "/demo-user/",
    click: "Start user demo",
    appears: "CASE-1002 opens with the Akter/Akhter mismatch, GBP 827 shortfall, and 40-day statement. No login.",
  },
  {
    where: "/app/?case=CASE-1001&tab=deadlines",
    click: "Set the what-if application date more than 31 days after the statement end",
    appears: "Status turns Blocked and shows the day count. The case date is not saved.",
  },
  {
    where: "/app/?case=CASE-1002&tab=evidence",
    click: "Run checks",
    appears: "Akter/Akhter mismatch, GBP 827 shortfall, and 40-day statement, each with Why? and a source.",
  },
  {
    where: "/app/?case=CASE-1002&tab=interview",
    click: "Enter My father pays and click Score answer",
    appears: "The uncle conflict, a score, and a method badge.",
  },
  {
    where: "/app/?case=CASE-1002&tab=messages",
    click: "Draft message, then English and Bangla",
    appears: "Both drafts show the same numbers and status draft.",
  },
  {
    where: "/app/?case=CASE-1001&tab=form",
    click: "Generate worksheet",
    appears: "A filled draft with a source for each field. Download stays locked and says why.",
  },
  {
    where: "/demo-admin/",
    click: "Start admin demo, then Approve on the CASE-1001 worksheet",
    appears: "CASE-1001 Download unlocks. CASE-1002 stays blocked without an override reason.",
  },
  {
    where: "/app/",
    click: "Fill New case and Save case, then refresh",
    appears: "The case remains with its checklist and dates.",
  },
  {
    where: "/audit/",
    click: "Verify chain, then Simulate tampering",
    appears: "Chain intact, then the broken event id.",
  },
  {
    where: "/",
    click: "Try as consultant or Try as admin",
    appears: "The matching demo page. The four-step guide is on the home page.",
  },
  {
    where: "/app/",
    click: "Open a Today’s task, or Mark done",
    appears: "The right case tab opens. A done task leaves the list after refresh.",
  },
  {
    where: "/app/",
    click: "Search, Status filter, Edit, or Delete then Confirm delete",
    appears: "The list filters. A success or error message appears after the action.",
  },
  {
    where: "/app/?case=CASE-1004&tab=evidence",
    click: "Choose a PDF or image, enter issue date and amount, then Mark Received",
    appears: "The item shows Received. File name, type and size are stored. Content is not read. Checks re-run.",
  },
  {
    where: "/app/?case=CASE-1002&tab=messages",
    click: "Save draft, Approve draft, or Copy draft",
    appears: "The draft updates. History records the action. Nothing is sent.",
  },
  {
    where: "/app/",
    click: "Reset demo data",
    appears: "Seed cases return. The action is local to this browser.",
  },
];

export default function FeaturesPage() {
  return (
    <main>
      <PageTitle title="Features">Each claim says where to go, what to click, and what appears.</PageTitle>
      <ol className="mb-8 grid gap-3">
        {CLAIMS.map((claim, index) => (
          <li key={claim.where + claim.click} className="claim-card">
            <p className="mb-1 text-sm text-[var(--muted)]">Claim {index + 1}</p>
            <p>
              Go to <Link href={claim.where}>{claim.where}</Link>. Click {claim.click}. {claim.appears}
            </p>
          </li>
        ))}
      </ol>
      <section className="panel mb-6">
        <h2 className="mb-2 text-xl font-semibold">Not built</h2>
        <ul className="list-disc pl-5">
          <li>Reading PDF or image contents. Not built.</li>
          <li>Sending a message to a client. Not built.</li>
          <li>Real login, encryption at rest, and backup. Not built.</li>
        </ul>
      </section>
      <section className="panel">
        <h2 className="mb-2 text-xl font-semibold">Limits</h2>
        <p>Two countries, English-only model, rules change, no OCR, not legal advice.</p>
      </section>
    </main>
  );
}
