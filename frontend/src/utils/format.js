const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const formatNumber = (value) => number.format(value);
export const formatDistance = (km) => `${number.format(km)} km`;
export const formatDateTime = (value) => dateTime.format(new Date(value));

export function formatDuration(minutes) {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export const plural = (count, one, many = `${one}s`) => `${formatNumber(count)} ${count === 1 ? one : many}`;

/** One vocabulary for road conditions across the map, tables and activity feed. */
export function roadCondition({ isBlocked, trafficMultiplier }) {
  if (isBlocked) return { key: "blocked", label: "Closed" };
  if (trafficMultiplier > 1) return { key: "congested", label: `Slow, ${formatNumber(trafficMultiplier)}× time` };
  return { key: "clear", label: "Clear" };
}

export const DELIVERY_STATUS = {
  pending: "Pending",
  "in-transit": "In transit",
  completed: "Completed",
  cancelled: "Cancelled"
};
