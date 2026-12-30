const test = require("node:test");
const assert = require("node:assert/strict");
const { buildGraph, dijkstra } = require("../src/algorithms/dijkstra");
const { detectCycle, findCycles, findHubsInCycles } = require("../src/algorithms/cycleDetection");
const { getTopKFastestRoutes } = require("../src/algorithms/topKRoutes");

test("Dijkstra returns the minimum weighted-cost path and skips blocked routes", () => {
  const routes = [
    { sourceHub: "A", destinationHub: "B", distance: 1, travelTime: 1, fuelCost: 1, trafficMultiplier: 1, isBlocked: false },
    { sourceHub: "B", destinationHub: "C", distance: 1, travelTime: 1, fuelCost: 1, trafficMultiplier: 1, isBlocked: false },
    { sourceHub: "A", destinationHub: "C", distance: 10, travelTime: 10, fuelCost: 10, trafficMultiplier: 1, isBlocked: false },
    { sourceHub: "A", destinationHub: "D", distance: 1, travelTime: 1, fuelCost: 1, trafficMultiplier: 1, isBlocked: true }
  ];
  const result = dijkstra(buildGraph(routes), "A", "C");
  assert.deepEqual(result.path, ["A", "B", "C"]);
  assert.equal(result.totalCost, 2);
});

test("DFS returns the hubs in a directed cycle", () => {
  const graph = new Map([
    ["A", [{ node: "B" }]], ["B", [{ node: "C" }]], ["C", [{ node: "A" }]]
  ]);
  assert.deepEqual(detectCycle(graph), ["A", "B", "C", "A"]);
});

test("top K returns the fastest unblocked route edges", () => {
  const routes = [
    { _id: "1", sourceHub: "A", destinationHub: "B", travelTime: 60, trafficMultiplier: 1, isBlocked: false },
    { _id: "2", sourceHub: "A", destinationHub: "C", travelTime: 20, trafficMultiplier: 1, isBlocked: false },
    { _id: "3", sourceHub: "B", destinationHub: "C", travelTime: 10, trafficMultiplier: 1, isBlocked: true }
  ];
  const result = getTopKFastestRoutes(routes, 5);
  assert.deepEqual(result.map((r) => r.routeId), ["2", "1"]);
});

test("Dijkstra reports each leg and matches brute force on random networks", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 40; round += 1) {
    const nodes = [..."ABCDEFG"];
    const routes = [];
    for (const from of nodes) for (const to of nodes) {
      if (from !== to && random() < 0.35) {
        routes.push({ sourceHub: from, destinationHub: to, distance: random() * 100, travelTime: random() * 100,
          fuelCost: random() * 100, trafficMultiplier: 1 + random(), isBlocked: random() < 0.2 });
      }
    }
    const graph = buildGraph(routes);
    let best = Infinity;
    const walk = (node, cost, seen) => {
      if (node === "G") { best = Math.min(best, cost); return; }
      for (const edge of graph.get(node) || []) {
        if (!seen.has(edge.node)) walk(edge.node, cost + edge.cost, new Set([...seen, edge.node]));
      }
    };
    walk("A", 0, new Set(["A"]));
    const result = dijkstra(graph, "A", "G");
    if (best === Infinity) assert.equal(result, null);
    else {
      assert.ok(Math.abs(result.totalCost - best) < 0.001);
      assert.equal(result.legs.length, result.path.length - 1);
    }
  }
});

test("only hubs that are on a cycle are reported as affected", () => {
  const graph = new Map([
    ["S", [{ node: "A" }]], ["A", [{ node: "B" }]], ["B", [{ node: "C" }]],
    ["C", [{ node: "A" }, { node: "T" }]], ["T", []], ["X", [{ node: "Y" }]], ["Y", [{ node: "X" }]]
  ]);
  assert.deepEqual(findHubsInCycles(graph).sort(), ["A", "B", "C", "X", "Y"]);
  assert.equal(findCycles(graph).length, 2);
  assert.deepEqual(findHubsInCycles(new Map([["A", [{ node: "B" }]], ["B", []]])), []);
});

test("cycle detection survives a chain of 200,000 hubs", () => {
  const size = 200000;
  const graph = new Map();
  for (let i = 0; i < size; i += 1) graph.set(i, [{ node: (i + 1) % size }]);
  assert.equal(detectCycle(graph).length, size + 1);
  assert.equal(findHubsInCycles(graph).length, size);
});
