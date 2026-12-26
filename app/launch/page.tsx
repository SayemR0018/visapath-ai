import { PageTitle } from "@/components/PageTitle";

const PLAN = [
  ["Week 1", "Visit 8 desks in Dhanmondi", "8 visits"],
  ["Week 2", "Visit Farmgate and Banani", "30 visits total"],
  ["Week 3", "IELTS coaching centres", "10 of 25"],
  ["Week 4", "Finish IELTS centres", "25 centres"],
  ["Week 5", "Bangla Facebook demos", "10 of 20"],
  ["Week 6", "Finish Facebook demos", "20 demos"],
  ["Week 7", "Chattogram and Sylhet workshops", "15 workshops"],
  ["Week 8", "Referrals and 5 free file checks", "10 referrals, first 100 conversations"],
];

export default function LaunchPage() {
  return (
    <main>
      <PageTitle title="Launch">First 100 customers. No existing customers are claimed.</PageTitle>
      <section className="panel mb-6">
        <p>Offer: 5 free file checks. Channel mix: 30 visits, 25 IELTS centres, 20 Facebook demos, 15 workshops, 10 referrals.</p>
      </section>
      <table className="mb-8 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)]">
            <th className="py-2">Week</th>
            <th>Action</th>
            <th>Target</th>
          </tr>
        </thead>
        <tbody>
          {PLAN.map(([week, action, target]) => (
            <tr key={week} className="border-b border-[var(--line)]">
              <td className="py-2">{week}</td>
              <td>{action}</td>
              <td>{target}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="panel">
        <h2 className="mb-2 text-xl font-semibold">Expansion</h2>
        <p className="mb-2 text-sm">Plan, confirm with counsel.</p>
        <ul className="list-disc pl-5">
          <li>Dhaka, Chattogram, Sylhet: Bangla, English, BDT; Personal Data Protection Act 2026 (reported by The Daily Star); Singapore region plus a synced copy in Bangladesh where required.</li>
          <li>Nepal: Nepali, NPR, Individual Privacy Act 2018, Singapore region.</li>
          <li>India: Hindi, INR, Digital Personal Data Protection Act 2023, Mumbai region.</li>
          <li>United Kingdom: English, GBP, UK GDPR and Data Protection Act 2018, London region.</li>
        </ul>
      </section>
    </main>
  );
}
