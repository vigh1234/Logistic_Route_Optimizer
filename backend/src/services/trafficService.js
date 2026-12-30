const routeRepository = require("../repositories/routeRepository");
const trafficEventRepository = require("../repositories/trafficEventRepository");
const graphService = require("./graphService");
const { eventBus, EVENTS } = require("../queues/eventBus");
const { enqueueRecalculation } = require("../queues/trafficQueue");
const { AppError } = require("../utils/AppError");

const conditions = ({ trafficMultiplier, isBlocked }) => ({ trafficMultiplier, isBlocked });

class TrafficService {
  async update({ routeId, trafficMultiplier, isBlocked }, userId) {
    const update = {};
    if (trafficMultiplier !== undefined) update.trafficMultiplier = trafficMultiplier;
    if (isBlocked !== undefined) update.isBlocked = isBlocked;

    const before = await routeRepository.updateById(routeId, update);
    if (!before) throw new AppError("Route not found", 404);
    const route = { ...before, ...update };

    await graphService.invalidate();
    const { sourceHub, destinationHub } = route;
    await trafficEventRepository.create({
      route: routeId, sourceHub, destinationHub, changedBy: userId,
      before: conditions(before), after: conditions(route)
    });
    await eventBus.publish(EVENTS.TRAFFIC_UPDATED, { routeId, sourceHub, destinationHub, ...conditions(route) });
    await enqueueRecalculation({ reason: "traffic", routeId });
    return route;
  }
  recent(limit) { return trafficEventRepository.findRecent(limit); }
}
module.exports = new TrafficService();
