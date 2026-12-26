import { ProjectionChart } from "@/components/ProjectionChart";
import { Slides } from "@/components/Slides";
import { projectionTable } from "@/lib/projection";

const rows = projectionTable();
const y5 = rows[4];

const SLIDES = [
  { title: "VisaPath AI", body: "Legal workflow for immigration attorneys and visa consultants." },
  { title: "Problem", body: "Missed dates, conflicting documents, weak interviews, confused clients." },
  { title: "Product", body: "Six functions, nine live claims, human approval." },
  { title: "Why now", body: "Refusal risk is real. Demo context: about 22% of Bangladeshi UK applicants refused in the year to September 2025." },
  { title: "Market", body: "Bangladesh desks first, then global firms. No existing customers claimed." },
  { title: "Price", body: "Projection inputs: Bangladesh USD 600, global USD 2,400, enterprise USD 18,000." },
  {
    title: "Five-year projection",
    body: rows.map((row) => `Year ${row.year}: USD ${row.revenue.toLocaleString("en-US")}`).join("\n"),
  },
  {
    title: "Year 5 economics",
    body: `Projection. Revenue ${y5.revenue.toLocaleString("en-US")}. Cost to serve ${y5.cost.toLocaleString("en-US")}. Gross profit ${y5.profit.toLocaleString("en-US")}. Gross margin ${(y5.margin * 100).toFixed(1)}%.`,
  },
  { title: "Risk", body: "Biggest risk: global sales must work by year 3." },
  { title: "Ask", body: "Pilot with Shapla-style desks. Plan, confirm with counsel before expansion." },
];

export default function PitchdeckPage() {
  return (
    <main>
      <ProjectionChart />
      <Slides slides={SLIDES} />
    </main>
  );
}
