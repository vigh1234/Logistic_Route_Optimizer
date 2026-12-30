const hubRepository = require("../repositories/hubRepository");
const routeRepository = require("../repositories/routeRepository");
const deliveryRepository = require("../repositories/deliveryRepository");
const graphService = require("./graphService");
const cacheService = require("./cacheService");
const { getTopKFastestRoutes } = require("../algorithms/topKRoutes");
const { findCycles, findHubsInCycles } = require("../algorithms/cycleDetection");

const TTL_SECONDS = 300;
const NETWORK_LIMIT = 500;

/** Walks the in-memory graph as roads, one at a time. Times already include traffic. */
function* openRoads(graph) {
  for (const [from, edges] of graph) {
    for (const edge of edges) {
      yield {
        _id: edge.routeId,
        sourceHub: from,
        destinationHub: edge.node,
        travelTime: edge.travelTime / edge.trafficMultiplier,
        distance: edge.distance,
        trafficMultiplier: edge.trafficMultiplier
      };
    }
  }
}

class AnalyticsService {
  async hubLookup(ids) {
    const hubs = await hubRepository.findByIds([...new Set(ids)]);
    return new Map(hubs.map(({ _id, name, city }) => [String(_id), { _id, name, city }]));
  }

  async topRoutes(limit) {
    const { graph, version } = await graphService.getSnapshot();
    const { value: top } = await cacheService.remember(`top-routes:${limit}`, version, TTL_SECONDS,
      () => getTopKFastestRoutes(openRoads(graph), limit));
    const hubs = await this.hubLookup(top.flatMap((road) => [road.sourceHub, road.destinationHub]));
    return top.map((road) => ({
      ...road,
      sourceHub: hubs.get(road.sourceHub),
      destinationHub: hubs.get(road.destinationHub)
    }));
  }

  async cycles(limit) {
    const { graph, version } = await graphService.getSnapshot();
    const { value } = await cacheService.remember(`cycles:${limit}`, version, TTL_SECONDS, () => ({
      cycles: findCycles(graph, limit).sort((a, b) => a.length - b.length),
      affected: findHubsInCycles(graph)
    }));
    const hubs = await this.hubLookup(value.affected);
    return {
      hasCycle: value.affected.length > 0,
      affectedHubs: value.affected.map((id) => hubs.get(id)).filter(Boolean),
      cycles: value.cycles.map((cycle) => cycle.map((id) => hubs.get(id)).filter(Boolean))
    };
  }

  async summary() {
    const [hubs, inactiveHubs, routes, blocked, congested, pending, inTransit, completed, cancelled, unreachable] =
      await Promise.all([
        hubRepository.count(),
        hubRepository.count({ status: "inactive" }),
        routeRepository.count(),
        routeRepository.count({ isBlocked: true }),
        routeRepository.count({ isBlocked: false, trafficMultiplier: { $gt: 1 } }),
        ...["pending", "in-transit", "completed", "cancelled"].map((status) => deliveryRepository.count({ status })),
        deliveryRepository.count({ status: "pending", totalCost: null })
      ]);
    return {
      hubs: { total: hubs, inactive: inactiveHubs },
      routes: { total: routes, blocked, congested },
      deliveries: { pending, inTransit, completed, cancelled, unreachable }
    };
  }

  /** Hubs and roads for drawing the map, capped to keep the page light. */
  async network() {
    const [hubs, routes, totalRoutes] = await Promise.all([
      hubRepository.findAll(NETWORK_LIMIT), routeRepository.findAll(NETWORK_LIMIT * 4), routeRepository.count()
    ]);
    return { hubs, routes, truncated: totalRoutes > routes.length };
  }
}
module.exports = new AnalyticsService();
