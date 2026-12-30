const { EventEmitter } = require("node:events");
const { getRedis, isRedisReady, isRedisConfigured, createBlockingConnection } = require("../configs/redis");
const { logger } = require("../utils/logger");

const CHANNEL = "logistics:events";
const EVENTS = {
  TRAFFIC_UPDATED: "traffic:updated",
  NETWORK_CHANGED: "network:changed",
  NETWORK_RECALCULATED: "network:recalculated",
  DELIVERY_CREATED: "delivery:created",
  DELIVERY_STATUS: "delivery:status-changed",
  DELIVERY_ROUTE_UPDATED: "delivery:route-updated"
};

/**
 * Domain events. With Redis, events travel over pub/sub so a worker process or
 * another API instance reaches every connected client. Without Redis they stay
 * in this process.
 */
class EventBus {
  constructor() {
    this.emitter = new EventEmitter();
  }

  async startListening() {
    if (!isRedisConfigured()) return;
    this.subscriber = createBlockingConnection();
    await this.subscriber.subscribe(CHANNEL);
    this.subscriber.on("message", (_channel, message) => this.deliver(JSON.parse(message)));
  }

  deliver(event) {
    this.emitter.emit("event", event);
  }

  onEvent(handler) {
    this.emitter.on("event", handler);
  }

  async publish(type, payload) {
    const event = { type, payload, at: new Date().toISOString() };
    if (isRedisReady()) {
      try {
        await getRedis().publish(CHANNEL, JSON.stringify(event));
        return;
      } catch (error) {
        logger.warn(`Event publish failed, delivering locally: ${error.message}`);
      }
    }
    this.deliver(event);
  }
}

module.exports = { eventBus: new EventBus(), EVENTS };
