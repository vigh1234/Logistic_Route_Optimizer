const graphService = require("./graphService");
const { eventBus, EVENTS } = require("../queues/eventBus");
const { enqueueRecalculation } = require("../queues/trafficQueue");

/** One place for what must happen after the road network changes. */
class NetworkService {
  announce(reason) {
    return eventBus.publish(EVENTS.NETWORK_CHANGED, { reason });
  }
  async changed(reason, details = {}) {
    await graphService.invalidate();
    await this.announce(reason);
    await enqueueRecalculation({ reason, ...details });
  }
}
module.exports = new NetworkService();
