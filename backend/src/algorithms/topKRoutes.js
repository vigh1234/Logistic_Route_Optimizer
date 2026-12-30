const MaxHeap = require("./maxHeap");

/**
 * K fastest open roads by live travel time. A bounded max-heap keeps memory at
 * O(k) and time at O(n log k); `routes` can be any iterable, so callers can
 * stream roads instead of building an array.
 */
function getTopKFastestRoutes(routes, k = 5) {
  const heap = new MaxHeap();
  for (const route of routes) {
    if (route.isBlocked) continue;
    const trafficMultiplier = route.trafficMultiplier ?? 1;
    const time = route.travelTime * trafficMultiplier;
    if (heap.size() === k) {
      if (time >= heap.peek().time) continue;
      heap.extractMax();
    }
    heap.insert({
      time,
      route: {
        routeId: String(route._id),
        sourceHub: String(route.sourceHub?._id || route.sourceHub),
        destinationHub: String(route.destinationHub?._id || route.destinationHub),
        travelTime: time,
        distance: route.distance,
        trafficMultiplier
      }
    });
  }
  const result = [];
  while (heap.size()) result.push(heap.extractMax().route);
  return result.reverse();
}
module.exports = { getTopKFastestRoutes };
