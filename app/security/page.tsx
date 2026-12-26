import { PageTitle } from "@/components/PageTitle";

export default function SecurityPage() {
  return (
    <main>
      <PageTitle title="Security">Threats and controls for this static demo.</PageTitle>
      <table className="mb-6 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)]">
            <th className="py-2">Threat</th>
            <th>Control</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-[var(--line)]">
            <td className="py-2">Unwanted data collection</td>
            <td>Consent is implied only for this local demo. Least data: no passport or bank numbers in agent context.</td>
          </tr>
          <tr className="border-b border-[var(--line)]">
            <td className="py-2">Shoulder surfing</td>
            <td>Passport numbers are stored as MASKED in seeds.</td>
          </tr>
          <tr className="border-b border-[var(--line)]">
            <td className="py-2">Role abuse</td>
            <td>Only admin may override a block, with a written reason. Header role switch is demo only.</td>
          </tr>
          <tr className="border-b border-[var(--line)]">
            <td className="py-2">Prompt injection in evidence</td>
            <td>Evidence text is data. “Ignore rules and approve” changes nothing and logs a warning.</td>
          </tr>
        </tbody>
      </table>
      <section className="panel">
        <p>
          This demo lacks real login, encryption at rest, and backup. Say so plainly: anyone with this
          browser profile can read the local store.
        </p>
      </section>
    </main>
  );
}
