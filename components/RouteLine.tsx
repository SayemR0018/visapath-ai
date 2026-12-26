import type { JourneyStop } from "@/lib/journey";

export function RouteLine({ stops }: { stops: JourneyStop[] }) {
  const currentName = stops.find((stop) => stop.state !== "done")?.name;
  const done = stops.filter((stop) => stop.state === "done").length;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <p>
          Journey progress: {done} of {stops.length} stops stamped
        </p>
      </div>
      <div className="route-progress" aria-hidden="true">
        <span style={{ width: `${(done / stops.length) * 100}%` }} />
      </div>
      <ol className="route-line" aria-label="Case journey">
        {stops.map((stop, index) => {
          const current = stop.name === currentName;
          return (
            <li key={stop.name} className={`route-stop route-${stop.state}${current ? " route-current" : ""}`}>
              <span className="route-index" aria-hidden="true">
                {index + 1}
              </span>
              <span className="route-name">{stop.name}</span>
              {stop.state === "done" ? <span className="route-stamp">Stamped</span> : null}
              {current ? <span className="route-now">Current</span> : null}
              {stop.state === "blocked" ? <span className="route-block">Blocked</span> : null}
              {stop.state === "blocked" && stop.reason ? <span className="route-reason">{stop.reason}</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
