import type { JourneyStop } from "@/lib/journey";

export function RouteLine({ stops }: { stops: JourneyStop[] }) {
  const currentName = stops.find((stop) => stop.state !== "done")?.name;
  return (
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
  );
}
