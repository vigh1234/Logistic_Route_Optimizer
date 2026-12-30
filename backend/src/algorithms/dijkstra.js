const MinHeap = require("./minHeap");

const round = (value) => Math.round(value * 10000) / 10000;

function calculateEdgeCost(route) {
  const adjustedTravelTime = route.travelTime * (route.trafficMultiplier ?? 1);
  return route.distance * 0.4 + adjustedTravelTime * 0.4 + route.fuelCost * 0.2;
}

/** Adjacency list of open roads. Roads touching an excluded hub are skipped. */
function buildGraph(routes, excludedHubs = new Set()) {
  const graph = new Map();
  for (const route of routes) addRouteToGraph(graph, route, excludedHubs);
  return graph;
}

function addRouteToGraph(graph, route, excludedHubs = new Set()) {
  if (route.isBlocked) return;
  const from = String(route.sourceHub?._id || route.sourceHub);
  const to = String(route.destinationHub?._id || route.destinationHub);
  if (excludedHubs.has(from) || excludedHubs.has(to)) return;
  if (!graph.has(from)) graph.set(from, []);
  if (!graph.has(to)) graph.set(to, []);
  const trafficMultiplier = route.trafficMultiplier ?? 1;
  graph.get(from).push({
    node: to,
    cost: calculateEdgeCost(route),
    routeId: route._id ? String(route._id) : undefined,
    distance: route.distance,
    travelTime: route.travelTime * trafficMultiplier,
    fuelCost: route.fuelCost,
    trafficMultiplier
  });
}

/**
 * Dijkstra with a binary heap, O((V + E) log V). Stops as soon as the
 * destination is settled. Returns null when no open path exists.
 */
function dijkstra(graph, source, destination) {
  source = String(source);
  destination = String(destination);
  if (!graph.has(source) || !graph.has(destination)) return null;

  const distances = new Map([[source, 0]]);
  const previous = new Map();
  const heap = new MinHeap();
  heap.insert({ node: source, priority: 0 });

  while (!heap.isEmpty()) {
    const current = heap.extractMin();
    if (current.priority !== distances.get(current.node)) continue;
    if (current.node === destination) break;

    for (const edge of graph.get(current.node)) {
      const candidate = current.priority + edge.cost;
      if (candidate < (distances.get(edge.node) ?? Infinity)) {
        distances.set(edge.node, candidate);
        previous.set(edge.node, { from: current.node, edge });
        heap.insert({ node: edge.node, priority: candidate });
      }
    }
  }

  if (!distances.has(destination)) return null;

  const legs = [];
  let cursor = destination;
  while (cursor !== source) {
    const { from, edge } = previous.get(cursor);
    legs.push({
      routeId: edge.routeId,
      from,
      to: cursor,
      distance: edge.distance,
      travelTime: round(edge.travelTime),
      fuelCost: edge.fuelCost,
      trafficMultiplier: edge.trafficMultiplier,
      cost: round(edge.cost)
    });
    cursor = from;
  }
  legs.reverse();

  const sum = (key) => round(legs.reduce((total, leg) => total + leg[key], 0));
  return {
    path: [source, ...legs.map((leg) => leg.to)],
    totalCost: round(distances.get(destination)),
    totalDistance: sum("distance"),
    totalTravelTime: sum("travelTime"),
    totalFuelCost: sum("fuelCost"),
    legs
  };
}

module.exports = { calculateEdgeCost, buildGraph, addRouteToGraph, dijkstra };
