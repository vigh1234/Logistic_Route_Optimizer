import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchSummary } from "../api/analyticsApi";
import { fetchTrafficEvents } from "../api/trafficApi";
import Button from "../components/common/Button";
import { LoadError, Loading } from "../components/common/States";
import { ConditionTag } from "../components/common/Tag";
import TrafficForm from "../components/forms/TrafficForm";
import PageHeader from "../components/layout/PageHeader";
import MapPanel from "../components/map/MapPanel";
import { describeRoad } from "../components/map/roadLookup";
import { useAuth } from "../context/AuthContext";
import { useLive } from "../context/LiveContext";
import { useApi } from "../hooks/useApi";
import { useNetwork } from "../hooks/useNetwork";
import { formatDateTime, formatNumber } from "../utils/format";
import { canDispatch } from "../utils/permissions";

function SummaryList({ summary: { hubs, routes, deliveries } }) {
  const rows = [
    ["Closed roads", routes.blocked, "/app/roads?condition=blocked", routes.blocked && "blocked"],
    ["Slow roads", routes.congested, "/app/roads?condition=congested", routes.congested && "congested"],
    ["Pending deliveries", deliveries.pending, "/app/deliveries?status=pending"],
    ["In transit", deliveries.inTransit, "/app/deliveries?status=in-transit"],
    ["Active hubs", hubs.total - hubs.inactive, "/app/hubs"]
  ];
  return (
    <ul className="summary">
      {rows.map(([label, value, to, tone]) => (
        <li key={label}>
          <Link to={to}><span>{label}</span><strong className={tone ? `is-${tone}` : undefined}>{formatNumber(value)}</strong></Link>
        </li>
      ))}
    </ul>
  );
}

export default function OverviewPage() {
  const { user } = useAuth();
  const { revision } = useLive();
  const network = useNetwork();
  const summary = useApi(fetchSummary, `summary:${revision}`);
  const events = useApi(() => fetchTrafficEvents(8), `events:${revision}`);
  const [selected, setSelected] = useState(null);
  const editable = canDispatch(user);
  const stranded = summary.data?.deliveries.unreachable;

  return (
    <>
      <PageHeader title="Overview">
        <Button variant="primary" to="/app/plan">Plan route</Button>
      </PageHeader>
      {stranded > 0 && (
        <p className="notice">
          {stranded === 1 ? "1 pending delivery has" : `${formatNumber(stranded)} pending deliveries have`} no open route.{" "}
          <Link to="/app/deliveries?status=pending">See pending deliveries</Link>
        </p>
      )}
      <section aria-label="Right now">
        {summary.data ? <SummaryList summary={summary.data} />
          : summary.error ? <LoadError error={summary.error} onRetry={summary.reload} /> : <Loading />}
      </section>
      <div className="workspace">
        <MapPanel
          network={network}
          onSelectRoad={editable ? (road) => setSelected(describeRoad(road, network)) : undefined}
          hint={editable ? "Click a road to report traffic or close it." : undefined}
        />
        <aside className="workspace__side">
          <section className="panel">
            <h2>Latest road reports</h2>
            {events.error && !events.data && <LoadError error={events.error} onRetry={events.reload} />}
            {events.data?.length === 0 && <p className="muted">No one has reported traffic or a closure yet.</p>}
            <ul className="feed">
              {events.data?.map((event) => (
                <li key={event._id}>
                  <div><strong>{event.sourceHub?.city || "Deleted hub"} to {event.destinationHub?.city || "deleted hub"}</strong><ConditionTag road={event.after} /></div>
                  <small>{event.changedBy?.name || "Someone"}, {formatDateTime(event.createdAt)}</small>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      {selected && <TrafficForm {...selected} onClose={() => setSelected(null)} onSaved={() => setSelected(null)} />}
    </>
  );
}
