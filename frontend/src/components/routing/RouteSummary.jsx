import { formatDistance, formatDuration, formatNumber } from "../../utils/format";

/**
 * A planned path as an itinerary: every stop in order with its distance from
 * the start, then the totals.
 * cities: names in order. legs: optional, adds the running distances.
 */
export default function RouteSummary({ cities, legs, totalDistance, totalTravelTime, totalCost, heading: Heading = "h2" }) {
  const covered = legs?.reduce((list, leg) => [...list, list[list.length - 1] + leg.distance], [0]);
  return (
    <section className="route-card">
      <Heading className="route-card__title">{cities[0]} to {cities[cities.length - 1]}</Heading>
      <dl className="route-card__totals">
        <div><dt>Distance</dt><dd>{formatDistance(totalDistance)}</dd></div>
        <div><dt>Drive time</dt><dd>{formatDuration(totalTravelTime)}</dd></div>
        <div><dt>Route cost</dt><dd>{formatNumber(totalCost)}</dd></div>
      </dl>
      <ol className="route-card__stops">
        {cities.map((city, index) => (
          <li key={city}>
            <span>{city}</span>
            {covered && <span className="route-card__km">{index ? formatDistance(covered[index]) : "Start"}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function NoRoute({ children }) {
  return <section className="route-card route-card--closed" role="status">{children}</section>;
}
