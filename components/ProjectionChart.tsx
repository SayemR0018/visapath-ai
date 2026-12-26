import { projectionTable } from "@/lib/projection";

export function ProjectionChart() {
  const rows = projectionTable();
  const max = Math.max(...rows.map((row) => row.revenue));
  return (
    <section className="panel mb-8" aria-label="Five-year revenue projection">
      <h2 className="mb-2 text-xl font-semibold">Five-year revenue projection</h2>
      <p className="mb-4 text-sm text-[var(--muted)]">Projection, not actual revenue. Figures come from the same table used on this page.</p>
      <div className="chart">
        {rows.map((row) => (
          <div key={row.year} className="chart-row">
            <span>Year {row.year}</span>
            <div className="chart-bar" aria-hidden="true">
              <span style={{ width: `${(row.revenue / max) * 100}%` }} />
            </div>
            <span>USD {row.revenue.toLocaleString("en-US")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
