import { useMemo, useState } from "react";
import Button from "../components/common/Button";
import Field from "../components/common/Field";
import Logo from "../components/layout/Logo";
import MapLegend from "../components/map/MapLegend";
import NetworkMap from "../components/map/NetworkMap";
import RouteSummary, { NoRoute } from "../components/routing/RouteSummary";
import { useAuth } from "../context/AuthContext";
import { useTitle } from "../hooks/useTitle";
import { demoHubs, demoRoads, planDemoRoute } from "../utils/demoNetwork";
import { formatDistance, formatNumber, plural } from "../utils/format";
import { ROLES } from "../utils/permissions";

const CITIES = demoHubs.map((hub) => hub.city).sort();

const STEPS = [
  ["A dispatcher reports it", "They mark the road closed or slow, from the map or the road list."],
  ["Pending deliveries are replanned", "Each one gets the cheapest route still open. Trucks already in transit keep the route they left with."],
  ["The whole team sees it", "Maps, costs and delivery lists update on every open screen, with no refresh."]
];

// [what, roles that can do it]
const ACCESS = [
  ["See the map, roads and deliveries", ["viewer", "dispatcher", "admin"]],
  ["Plan a route between hubs", ["viewer", "dispatcher", "admin"]],
  ["Report traffic and close roads", ["dispatcher", "admin"]],
  ["Create and dispatch deliveries", ["dispatcher", "admin"]],
  ["Add and remove hubs and roads", ["admin"]],
  ["Change people’s roles", ["admin"]]
];

const sum = (legs, field) => legs.reduce((total, leg) => total + leg[field], 0);

/** What closing roads did to the trip, compared with every road open. */
function describeChange(closedCount, plan, usual) {
  const closed = `${plural(closedCount, "road")} closed`;
  if (plan.path.join() === usual.path.join()) return `${closed}. The best route is unchanged.`;
  const extra = plan.totalDistance - usual.totalDistance;
  const distance = extra === 0 ? "The new route is the same length" : `The new route is ${formatDistance(Math.abs(extra))} ${extra > 0 ? "longer" : "shorter"}`;
  return `${closed}. ${distance} and costs ${formatNumber(plan.totalCost - usual.totalCost)} more.`;
}

function CostBreakdown({ plan }) {
  const parts = [
    ["Distance", "40%", sum(plan.legs, "distance") * 0.4, "distance"],
    ["Drive time in current traffic", "40%", sum(plan.legs, "travelTime") * 0.4, "time"],
    ["Fuel", "20%", sum(plan.legs, "fuelCost") * 0.2, "fuel"]
  ];
  return (
    <div className="cost">
      <div className="cost__bar" aria-hidden="true">
        {parts.map(([label, , value, key]) => <span key={label} className={`cost__${key}`} style={{ flexGrow: value }} />)}
      </div>
      <table>
        <caption>{plan.path[0]} to {plan.path[plan.path.length - 1]}</caption>
        <thead><tr><th scope="col">Counted</th><th scope="col" className="numeric">Weight</th><th scope="col" className="numeric">Cost</th></tr></thead>
        <tbody>
          {parts.map(([label, weight, value, key]) => (
            <tr key={label}><td><i className={`cost__key cost__${key}`} />{label}</td><td className="numeric">{weight}</td><td className="numeric">{formatNumber(value)}</td></tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row" colSpan="2">Route cost</th><td className="numeric">{formatNumber(plan.totalCost)}</td></tr></tfoot>
      </table>
    </div>
  );
}

export default function LandingPage() {
  useTitle("");
  const { user } = useAuth();
  const [trip, setTrip] = useState({ from: "Delhi", to: "Chennai" });
  const [closed, setClosed] = useState(() => new Set());
  const { from, to } = trip;
  const roads = useMemo(() => demoRoads.map((road) => ({ ...road, isBlocked: closed.has(road._id) })), [closed]);
  const plan = useMemo(() => planDemoRoute(roads, from, to), [roads, from, to]);
  const usual = useMemo(() => planDemoRoute(demoRoads, from, to), [from, to]);

  // Picking the city already used at the other end swaps the two.
  const choose = (end, other) => (event) => {
    const city = event.target.value;
    setTrip((current) => ({ ...current, [end]: city, [other]: current[other] === city ? current[end] : current[other] }));
  };
  const toggle = ({ _id }) => setClosed((current) => {
    const next = new Set(current);
    if (!next.delete(_id)) next.add(_id);
    return next;
  });
  const cityOptions = CITIES.map((city) => <option key={city}>{city}</option>);

  return (
    <div className="landing">
      <header className="site-bar">
        <div className="wrap">
          <Logo />
          <nav className="site-bar__links" aria-label="On this page">
            <a href="#closures">Road closures</a>
            <a href="#cost">Route cost</a>
            <a href="#access">Team access</a>
          </nav>
          <nav className="site-bar__account" aria-label="Account">
            {user ? <Button variant="primary" to="/app">Open Best Route</Button> : (
              <>
                <Button variant="quiet" to="/login">Log in</Button>
                <Button variant="primary" to="/signup">Create account</Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero__copy">
              <h1>The best route for every delivery, even when a road closes.</h1>
              <p>Best Route finds the cheapest open route between your hubs, then replans pending deliveries as soon as traffic changes.</p>
            </div>

            <section className="planner" aria-label="Try the route planner">
              <div className="planner__side">
                <div className="planner__trip">
                  <Field label="From"><select value={from} onChange={choose("from", "to")}>{cityOptions}</select></Field>
                  <Field label="To"><select value={to} onChange={choose("to", "from")}>{cityOptions}</select></Field>
                </div>
                <div aria-live="polite">
                  {plan ? <RouteSummary cities={plan.path} {...plan} /> : (
                    <NoRoute>
                      <h2 className="route-card__title">No open route</h2>
                      <p>Every way from {from} to {to} is closed. Reopen a road to continue.</p>
                    </NoRoute>
                  )}
                </div>
              </div>
              <div className="planner__map">
                <div className="planner__status">
                  <p aria-live="polite">
                    {closed.size === 0 ? "Click any road to close it and see the route change."
                      : plan ? describeChange(closed.size, plan, usual) : `${plural(closed.size, "road")} closed. Click one to reopen it.`}
                  </p>
                  {closed.size > 0 && <Button size="small" onClick={() => setClosed(new Set())}>Reopen all roads</Button>}
                </div>
                <NetworkMap hubs={demoHubs} roads={roads} path={plan?.path} onSelectRoad={toggle} undirected label="Example network. Choose a road to close it" />
                <MapLegend showPath={Boolean(plan)} pathLabel="Best route" hideSlow>Example network</MapLegend>
              </div>
            </section>
          </div>
        </section>

        <section className="section" id="closures">
          <div className="wrap">
            <h2>What happens when a road closes</h2>
            <ol className="steps">
              {STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="section section--tint" id="cost">
          <div className="wrap split">
            <div>
              <h2>Every route has one cost you can check</h2>
              <p>The shortest road is not always the cheapest. Each road is scored on distance, drive time and fuel, and the route with the lowest total wins.</p>
              <p>This is the breakdown for the trip in the planner above.</p>
            </div>
            <CostBreakdown plan={plan || usual} />
          </div>
        </section>

        <section className="section" id="access">
          <div className="wrap split">
            <div>
              <h2>Each person gets the access they need</h2>
              <p>New accounts start as viewers, so nobody can close a road by accident. An admin chooses who dispatches.</p>
            </div>
            <div className="access">
              <table>
                <thead><tr><th scope="col">Can</th>{Object.entries(ROLES).map(([key, { label }]) => <th key={key} scope="col">{label}</th>)}</tr></thead>
                <tbody>
                  {ACCESS.map(([action, allowed]) => (
                    <tr key={action}>
                      <th scope="row">{action}</th>
                      {Object.keys(ROLES).map((role) => (
                        <td key={role}>{allowed.includes(role) ? <><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="m3 8.500 3.300 3.300L13 5" /></svg><span className="visually-hidden">Yes</span></> : <span className="visually-hidden">No</span>}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div>
            <h2>Plan your own network</h2>
            <p>Create an account to see your hubs, roads and deliveries on one map.</p>
          </div>
          {user ? <Button variant="primary" to="/app">Open Best Route</Button> : <Button variant="primary" to="/signup">Create account</Button>}
          <Logo />
        </div>
      </footer>
    </div>
  );
}
