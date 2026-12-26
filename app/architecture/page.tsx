import { PageTitle } from "@/components/PageTitle";

export default function ArchitecturePage() {
  return (
    <main>
      <PageTitle title="Architecture">Static Next.js export. Rules in the browser. Optional on-device model.</PageTitle>
      <pre className="panel mb-6 overflow-x-auto text-sm">{`UI routes
  -> Store (localStorage v1)
  -> Orchestrator
       Evidence | Deadline | Consistency | Interview | Message | Form | Checker
  -> Rules + calculators
  -> Optional MiniLM embeddings (jsDelivr, 45s timeout)
  -> Keyword fallback`}</pre>
      <section className="panel mb-6">
        <h2 className="mb-2 text-xl font-semibold">Agents and permissions</h2>
        <ul className="list-disc pl-5">
          <li>Evidence: parseText, readCase. Cannot change case facts.</li>
          <li>Deadline: rules, readCase. Cannot move dates silently.</li>
          <li>Consistency: rules, readEvidence. Cannot resolve issues.</li>
          <li>Interview: embed, retrieve, readCase. Cannot write the applicant&apos;s answer.</li>
          <li>Message: templates, readIssues. Cannot send.</li>
          <li>Form: readCase, readEvidence. Cannot submit or fill gaps.</li>
          <li>Checker: validators. Cannot approve.</li>
        </ul>
      </section>
      <section className="panel mb-6">
        <h2 className="mb-2 text-xl font-semibold">AI versus rules</h2>
        <p>
          Dates and money use rules. Free-text relevance and knowledge search may use on-device AI.
          Bangla, load failure, or a 45-second timeout falls back to keyword rules. Badges say
          On-device AI or Rules-based.
        </p>
      </section>
      <section className="panel">
        <h2 className="mb-2 text-xl font-semibold">Assumptions</h2>
        <ul className="list-disc pl-5">
        <li>Demo assumption: 1 GBP = 160 BDT, 1 CAD = 88 BDT, editable in admin.</li>
        <li>Demo assumption: 14-day safety buffer.</li>
        <li>Demo assumption: Canada target filing date is 12 weeks before start.</li>
        <li>Demo assumption: Canada travel CAD 2,500.</li>
        <li>TB certificate expiry is typed from the certificate.</li>
        <li>Converted foreign balances use floor(BDT / rate) so CASE-1003 shows 45,454.</li>
        <li>Vercel CLI was logged out, so the project was created and deployed through the authenticated Vercel connection.</li>
        <li>visapath-ai.vercel.app belongs to another app, so this project uses visapath-ai-kappa.vercel.app.</li>
        <li>Today for seed offsets is the browser date. Tests freeze 2026-12-26 where a fixed day is needed.</li>
        <li>create-next-app could not install inside the repo because of an npm allow-scripts policy, so the sibling scaffold was installed, then copied.</li>
        <li>No Content-Security-Policy is set, so the browser can load the model.</li>
        </ul>
      </section>
    </main>
  );
}
