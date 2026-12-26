import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

const FUNCTIONS = [
  ["Case management", "Open a file, assign it, and keep the stage honest."],
  ["Deadline tracking", "Rules compute the earliest safe date. A person still decides."],
  ["Evidence organization", "Paste text, classify the document, and keep the checklist."],
  ["Interview preparation", "Score free-text answers against the file. Never write the answer."],
  ["Multilingual messages", "Draft English and Bangla notes with the same numbers. Nothing is sent."],
  ["Form generation", "Fill an answer worksheet. Download stays locked until approval."],
];

const STEPS = [
  ["Create case", "Open Cases, fill the new-case form, and save. The file stays after refresh."],
  ["Check evidence", "Open Evidence, attach a PDF or image, mark it Received, and run checks."],
  ["Prepare client", "Score an interview answer, then draft, edit, approve, and copy a message. Nothing is sent."],
  ["Approve worksheet", "Generate the worksheet. An admin approves it. Download unlocks after approval."],
];

export default function HomePage() {
  return (
    <main>
      <PageTitle title="Catch the visa file problem before the visa officer does.">
        <p>
          VisaPath AI helps a case officer see missing dates, conflicting documents, and weak
          interview answers while the file is still on the desk.
        </p>
      </PageTitle>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/demo-user/"
          className="inline-block border border-[var(--accent)] bg-[var(--accent)] px-6 py-4 text-center text-lg text-white no-underline"
        >
          Try as consultant
        </Link>
        <Link
          href="/demo-admin/"
          className="inline-block border border-[var(--accent)] px-6 py-4 text-center text-lg text-[var(--accent)] no-underline"
        >
          Try as admin
        </Link>
      </div>
      <section className="mb-8">
        <h2 className="mb-3 text-xl font-semibold">Four steps</h2>
        <ol className="list-decimal pl-5">
          {STEPS.map(([title, text]) => (
            <li key={title} className="mb-2">
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ol>
      </section>
      <section className="mb-8 max-w-3xl">
        <h2 className="mb-2 text-xl font-semibold">Nusrat&apos;s problem</h2>
        <p>
          Nusrat Jahan is a senior case officer at the fictional Shapla Study Visa Desk in
          Dhanmondi, Dhaka. She prepares student files for the UK and Canada. Checking is slow,
          dates slip, and clients need Bangla explanations.
        </p>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Demo assumption: 60 files per intake × 3 hours of checking = 180 hours × BDT 300 = BDT
          54,000. Each UK file also puts a GBP 558 fee at stake (BDT 89,280 at the demo rate).
          About 22% of Bangladeshi UK applicants were refused in the year to September 2025
          (Financial Times, via Bonik Barta).
        </p>
      </section>
      <section className="mb-8">
        <h2 className="mb-3 text-xl font-semibold">Six functions</h2>
        <ul className="grid gap-3">
          {FUNCTIONS.map(([title, text]) => (
            <li key={title} className="border-t border-[var(--line)] pt-3">
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ul>
      </section>
      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href="/demo-user/"
          className="inline-block border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-white no-underline"
        >
          Start user demo
        </Link>
        <Link
          href="/demo-admin/"
          className="inline-block border border-[var(--accent)] px-4 py-2 text-[var(--accent)] no-underline"
        >
          Start admin demo
        </Link>
      </div>
      <p className="text-sm">This product does not give legal advice. A person decides every filing.</p>
    </main>
  );
}
