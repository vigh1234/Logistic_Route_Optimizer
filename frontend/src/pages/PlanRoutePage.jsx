import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { optimizeRoute } from "../api/routesApi";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import { Empty, LoadError, Loading } from "../components/common/States";
import DeliveryForm from "../components/forms/DeliveryForm";
import HubSelect from "../components/forms/HubSelect";
import PageHeader from "../components/layout/PageHeader";
import MapPanel from "../components/map/MapPanel";
import RouteSummary, { NoRoute } from "../components/routing/RouteSummary";
import { useAuth } from "../context/AuthContext";
import { useLive } from "../context/LiveContext";
import { useApi } from "../hooks/useApi";
import { useNetwork } from "../hooks/useNetwork";
import { formatDistance, formatDuration, formatNumber } from "../utils/format";
import { canDispatch } from "../utils/permissions";

function LegTable({ plan }) {
  const city = Object.fromEntries(plan.hubs.map((hub) => [hub._id, hub.city]));
  return (
    <div className="table-scroll">
      <table>
        <caption>Each road on this route</caption>
        <thead><tr><th scope="col">Road</th><th scope="col" className="numeric">Distance</th><th scope="col" className="numeric">Drive time</th><th scope="col" className="numeric">Cost</th></tr></thead>
        <tbody>
          {plan.legs.map((leg) => (
            <tr key={leg.routeId}>
              <td>{city[leg.from]} to {city[leg.to]}</td>
              <td className="numeric">{formatDistance(leg.distance)}</td>
              <td className="numeric">{formatDuration(leg.travelTime)}{leg.trafficMultiplier > 1 && <small className="is-congested"> slow</small>}</td>
              <td className="numeric">{formatNumber(leg.cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PlanRoutePage() {
  const { user } = useAuth();
  const { revision } = useLive();
  const navigate = useNavigate();
  const network = useNetwork();
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const same = Boolean(from) && from === to;
  const ready = Boolean(from && to && !same);
  const { data, error, loading, reload } = useApi(() => optimizeRoute(from, to), ready ? `plan:${from}:${to}:${revision}` : null);

  const isCurrent = data?.path[0] === from && data?.path[data.path.length - 1] === to;
  const plan = ready && isCurrent ? data : null;
  const choose = (name) => (event) => {
    const next = new URLSearchParams(params);
    next.set(name, event.target.value);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Plan route" />
      <div className="workspace workspace--plan">
        <div className="workspace__side">
          <div className="trip">
            <Field label="From"><HubSelect hubs={network.hubs} value={from} onChange={choose("from")} /></Field>
            <Field label="To" error={same ? "Choose a different hub from the start" : undefined}>
              <HubSelect hubs={network.hubs} value={to} onChange={choose("to")} />
            </Field>
            <Button disabled={!from && !to} onClick={() => setParams({ from: to, to: from }, { replace: true })}>Swap</Button>
          </div>
          {!from || !to ? <Empty title="Choose two hubs"><p>The cheapest open route appears here and on the map.</p></Empty>
            : error?.status === 404 ? (
              <NoRoute><h2 className="route-card__title">{error.message}</h2><p>Closed roads or inactive hubs block every way. This updates by itself when one opens.</p></NoRoute>
            ) : error && !plan ? <LoadError error={error} onRetry={reload} />
              : plan ? (
                <>
                  <RouteSummary cities={plan.hubs.map((hub) => hub.city)} {...plan} />
                  {canDispatch(user) && <Button variant="primary" onClick={() => setCreating(true)}>Create delivery on this route</Button>}
                  <LegTable plan={plan} />
                  <p className="muted">Cost is 0.4 × km + 0.4 × minutes + 0.2 × fuel (₹ hundreds). Lower is better.</p>
                </>
              ) : loading ? <Loading label="Finding the best route" /> : null}
        </div>
        <MapPanel network={network} path={plan?.path} />
      </div>
      {creating && (
        <DeliveryForm hubs={network.hubs} initial={{ sourceHub: from, destinationHub: to }} onClose={() => setCreating(false)}
          onSaved={(delivery) => navigate(`/app/deliveries?open=${delivery._id}`)} />
      )}
    </>
  );
}
