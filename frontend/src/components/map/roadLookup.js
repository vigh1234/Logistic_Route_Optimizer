/** Finds the city names and the opposite lane for a road from the network data. */
export function describeRoad(road, { hubs = [], roads = [] }) {
  const idOf = (hub) => hub?._id || hub;
  const source = idOf(road.sourceHub);
  const destination = idOf(road.destinationHub);
  const cityOf = (id) => hubs.find((hub) => hub._id === id)?.city || "Unknown hub";
  return {
    road,
    from: cityOf(source),
    to: cityOf(destination),
    reverse: roads.find((other) => other.sourceHub === destination && other.destinationHub === source)
  };
}
