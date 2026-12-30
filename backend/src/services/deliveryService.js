const { randomBytes } = require("node:crypto");
const deliveryRepository = require("../repositories/deliveryRepository");
const hubRepository = require("../repositories/hubRepository");
const graphService = require("./graphService");
const { dijkstra } = require("../algorithms/dijkstra");
const { eventBus, EVENTS } = require("../queues/eventBus");
const { AppError } = require("../utils/AppError");

const BATCH_SIZE = 500;
const NOTIFY_LIMIT = 50;
const TRANSITIONS = {
  pending: ["in-transit", "cancelled"],
  "in-transit": ["completed", "cancelled"],
  completed: [],
  cancelled: []
};

const pathFields = (result) => ({
  optimizedPath: result?.path ?? [],
  totalCost: result?.totalCost ?? null,
  totalDistance: result?.totalDistance ?? null,
  totalTravelTime: result?.totalTravelTime ?? null
});

class DeliveryService {
  list(query) { return deliveryRepository.findPage(query); }

  async get(id) {
    const delivery = await deliveryRepository.findById(id);
    if (!delivery) throw new AppError("Delivery not found", 404);
    return delivery;
  }

  async create({ sourceHub, destinationHub, description }) {
    if (sourceHub === destinationHub) throw new AppError("Choose two different hubs", 400);
    const hubs = await hubRepository.findByIds([sourceHub, destinationHub]);
    if (hubs.length < 2) throw new AppError("One of these hubs does not exist", 404);
    const { graph } = await graphService.getSnapshot();
    const created = await deliveryRepository.create({
      reference: `DL-${randomBytes(4).toString("hex").toUpperCase()}`,
      sourceHub, destinationHub, description,
      ...pathFields(dijkstra(graph, sourceHub, destinationHub))
    });
    await eventBus.publish(EVENTS.DELIVERY_CREATED, { deliveryId: String(created._id), reference: created.reference });
    return this.get(created._id);
  }

  async updateStatus(id, status) {
    const delivery = await this.get(id);
    if (!TRANSITIONS[delivery.status].includes(status)) {
      throw new AppError(`A delivery that is ${delivery.status} cannot become ${status}`, 409);
    }
    if (status === "in-transit" && delivery.totalCost === null) {
      throw new AppError("This delivery has no open path, so it cannot be dispatched", 409);
    }
    const updated = await deliveryRepository.updateStatus(id, delivery.status, status);
    if (!updated) throw new AppError("Someone else just changed this delivery. Reload and try again", 409);
    await eventBus.publish(EVENTS.DELIVERY_STATUS, { deliveryId: String(id), reference: updated.reference, status });
    return updated;
  }

  /**
   * Recomputes every pending delivery against the current network and writes
   * only those whose path or cost changed. All of them are checked, because a
   * road that opens or clears can improve trips that never used it.
   */
  async recalculatePending({ reason = "traffic", routeId } = {}) {
    const { graph } = await graphService.getSnapshot();
    const summary = { reason, routeId, checked: 0, updated: 0, rerouted: 0, unreachable: 0, deliveries: [] };
    let batch = [];
    let tripKey;
    let result;

    for await (const delivery of deliveryRepository.streamPending()) {
      summary.checked += 1;
      const key = `${delivery.sourceHub}:${delivery.destinationHub}`;
      if (key !== tripKey) {
        tripKey = key;
        result = dijkstra(graph, delivery.sourceHub, delivery.destinationHub);
      }
      const next = pathFields(result);
      const rerouted = (delivery.optimizedPath || []).join() !== next.optimizedPath.join();
      if (!rerouted && delivery.totalCost === next.totalCost) continue;
      batch.push({ delivery, next, rerouted });
      if (batch.length === BATCH_SIZE) {
        await this.saveBatch(batch, summary);
        batch = [];
      }
    }
    if (batch.length) await this.saveBatch(batch, summary);
    await eventBus.publish(EVENTS.NETWORK_RECALCULATED, summary);
    return summary;
  }

  async saveBatch(batch, summary) {
    const recalculatedAt = new Date();
    await deliveryRepository.bulkUpdatePaths(
      batch.map(({ delivery, next }) => ({ id: delivery._id, set: { ...next, recalculatedAt } }))
    );
    for (const { delivery, next, rerouted } of batch) {
      summary.updated += 1;
      if (next.totalCost === null) summary.unreachable += 1;
      else if (rerouted) summary.rerouted += 1;
      const change = {
        deliveryId: String(delivery._id),
        reference: delivery.reference,
        path: next.optimizedPath,
        previousCost: delivery.totalCost,
        totalCost: next.totalCost,
        rerouted
      };
      if (summary.deliveries.length < NOTIFY_LIMIT) summary.deliveries.push(change);
      await eventBus.publish(EVENTS.DELIVERY_ROUTE_UPDATED, change);
    }
  }
}
module.exports = new DeliveryService();
