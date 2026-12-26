import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

export default function HomePage() {
  return (
    <main>
      <PageTitle title="Catch the visa file problem before the visa officer does.">
        <p>
          VisaPath AI helps a case officer see missing dates, conflicting documents, and weak
          interview answers while the file is still on the desk.
        </p>
      </PageTitle>
      <p className="mb-6 max-w-3xl">
        Demo persona: Nusrat Jahan, senior case officer at the fictional Shapla Study Visa Desk
        in Dhanmondi, Dhaka. She prepares student files for the UK and Canada.
      </p>
      <p className="mb-8 max-w-3xl text-sm text-[var(--muted)]">
        Demo assumption: 60 files per intake × 3 hours of checking = 180 hours × BDT 300 = BDT
        54,000. Each UK file also puts a GBP 558 fee at stake.
      </p>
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
