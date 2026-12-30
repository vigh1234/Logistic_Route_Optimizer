const IORedis = require("ioredis");
const { logger } = require("../utils/logger");

const connectionOptions = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined
};
let client = null;

/**
 * Connects to Redis once at startup. If Redis is disabled or unreachable the
 * app keeps working in single-process mode: no shared cache, in-process jobs
 * and in-process events.
 */
async function initRedis() {
  if (process.env.REDIS_ENABLED === "false") {
    logger.info("Redis disabled; using in-process cache, queue and events");
    return false;
  }
  const candidate = new IORedis({
    ...connectionOptions,
    lazyConnect: true,
    connectTimeout: 3000,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy: (attempt) => Math.min(attempt * 200, 3000)
  });
  candidate.on("error", (error) => {
    if (client) logger.warn(`Redis error: ${error.message}`);
  });
  try {
    await candidate.connect();
    client = candidate;
    logger.info("Redis connected");
    return true;
  } catch (error) {
    candidate.disconnect();
    logger.warn(`Redis unavailable (${error.message}); using in-process cache, queue and events`);
    return false;
  }
}

const getRedis = () => client;
const isRedisConfigured = () => client !== null;
const isRedisReady = () => client?.status === "ready";

/** Dedicated connection for BullMQ workers and pub/sub, which block or subscribe. */
function createBlockingConnection() {
  const connection = new IORedis({ ...connectionOptions, maxRetriesPerRequest: null });
  connection.on("error", (error) => logger.warn(`Redis error: ${error.message}`));
  return connection;
}

module.exports = { connectionOptions, initRedis, getRedis, isRedisConfigured, isRedisReady, createBlockingConnection };
