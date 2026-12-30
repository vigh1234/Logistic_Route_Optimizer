const { Queue } = require("bullmq");
const { connectionOptions, isRedisReady } = require("../configs/redis");
const { logger } = require("../utils/logger");

const QUEUE_NAME = "traffic-recalculation";
const ADD_TIMEOUT_MS = 3000;
let queue;
let inProcess = Promise.resolve();

function getQueue() {
  if (!queue) {
    queue = new Queue(QUEUE_NAME, {
      connection: { ...connectionOptions, maxRetriesPerRequest: 1, enableOfflineQueue: false },
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: "exponential", delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 500
      }
    });
    queue.on("error", (error) => logger.warn(`Queue error: ${error.message}`));
  }
  return queue;
}

const timeout = (ms) => new Promise((_, reject) => {
  setTimeout(() => reject(new Error("queue did not respond")), ms).unref();
});

/** Fallback without Redis: run jobs one after another in this process. */
function runInProcess(data) {
  // Required here because deliveryService sits above the queue in the module graph.
  const deliveryService = require("../services/deliveryService");
  inProcess = inProcess
    .then(() => deliveryService.recalculatePending(data))
    .catch((error) => logger.error(`Recalculation failed: ${error.message}`));
}

async function enqueueRecalculation(data) {
  if (isRedisReady()) {
    try {
      const target = getQueue();
      await Promise.race([target.waitUntilReady().then(() => target.add("recalculate-pending-deliveries", data)), timeout(ADD_TIMEOUT_MS)]);
      return;
    } catch (error) {
      // Recalculation is idempotent, so running it twice is harmless.
      logger.warn(`Could not queue the job, running it here: ${error.message}`);
    }
  }
  runInProcess(data);
}

module.exports = { QUEUE_NAME, enqueueRecalculation };
