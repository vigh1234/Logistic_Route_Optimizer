const { rateLimit } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { getRedis, isRedisConfigured } = require("../configs/redis");

const WINDOW_MS = 15 * 60 * 1000;

function createLimiter(name, limit) {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Wait a few minutes and try again" },
    passOnStoreError: true,
    // Shared counters, so limits hold across several API processes.
    ...(isRedisConfigured()
      ? { store: new RedisStore({ prefix: `logistics:rate:${name}:`, sendCommand: (...args) => getRedis().call(...args) }) }
      : {})
  });
}

module.exports = {
  createApiLimiter: () => createLimiter("api", Number(process.env.RATE_LIMIT_MAX || 1000)),
  createAuthLimiter: () => createLimiter("auth", Number(process.env.AUTH_RATE_LIMIT_MAX || 20))
};
