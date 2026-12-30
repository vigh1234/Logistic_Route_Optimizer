import { useState } from "react";
import { fetchCycles, fetchTopRoutes } from "../api/analyticsApi";
import { LoadError, Loading } from "../components/common/States";
import PageHeader from "../components/layout/PageHeader";
import MapPanel from "../components/map/MapPanel";
import { useLive } from "../context/LiveContext";
import { useApi } from "../hooks/useApi";
import { useNetwork } from "../hooks/useNetwork";
import { formatDistance, formatDuration, plural } from "../utils/format";

/** A two-way road is A, B, A; anything longer passes through at least three hubs. */
const isRoundTrip = (cycle) => cycle.length === 3;

export default function InsightsPage() {
  const { revision } = useLive();
  const network = useNetwork();
  const top = useApi(fetchTopRoutes, `top:${revision}`);
  const loops = useApi(fetchCycles, `loops:${revision}`);
  const [selected, setSelected] = useState([]);

  const circular = loops.data?.cycles.filter((cycle) => !isRoundTrip(cycle)) || [];
  const roundTrips = (loops.data?.cycles.length || 0) - circular.length;
  const key = selected.join();
  const pick = (hubs) => {
    const ids = hubs.map((hub) => hub._id);
    setSelected(ids.join() === key ? [] : ids);
  };
  const isPicked = (hubs) => hubs.map((hub) => hub._id).join() === key;

  return (
    <>
      <PageHeader title="Insights" />
      <div className="workspace">
        <MapPanel network={network} path={selected} pathLabel="Selected" hint="Choose a road or loop to see it on the map." />
        <div className="workspace__side">
          <section className="panel">
            <h2>Five fastest roads</h2>
            <p className="muted">By drive time in current traffic. Closed roads are left out.</p>
            {top.error && !top.data ? <LoadError error={top.error} onRetry={top.reload} /> : !top.data ? <Loading /> : (
              <ol className="ranking">
                {top.data.map((road) => (
                  <li key={road.routeId}>
                    <button type="button" aria-pressed={isPicked([road.sourceHub, road.destinationHub])} onClick={() => pick([road.sourceHub, road.destinationHub])}>
                      <span><strong>{road.sourceHub.city} to {road.destinationHub.city}</strong><small>{formatDistance(road.distance)}</small></span>
                      <span className="ranking__value">{formatDuration(road.travelTime)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section className="panel">
            <h2>Circular routes</h2>
            {loops.error && !loops.data ? <LoadError error={loops.error} onRetry={loops.reload} /> : !loops.data ? <Loading /> : (
              <>
                <p className="muted">
                  {loops.data.hasCycle
                    ? `${plural(loops.data.affectedHubs.length, "hub")} can be left and reached again along open roads. The search found ${plural(circular.length, "loop")} through three or more hubs and ${plural(roundTrips, "simple there-and-back road")}.`
                    : "No open roads lead back to where they started."}
                </p>
                <ul className="loops">
                  {circular.map((cycle) => (
                    <li key={cycle.map((hub) => hub._id).join()}>
                      <button type="button" aria-pressed={isPicked(cycle)} onClick={() => pick(cycle)}>{cycle.map((hub) => hub.city).join(" → ")}</button>
                    </li>
                  ))}
                </ul>
                {loops.data.hasCycle && (
                  <details>
                    <summary>Affected hubs</summary>
                    <p>{loops.data.affectedHubs.map((hub) => hub.city).sort().join(", ")}</p>
                  </details>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
