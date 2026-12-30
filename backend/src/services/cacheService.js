const { getRedis, isRedisReady } = require("../configs/redis");
const { logger } = require("../utils/logger");

/** Best-effort JSON cache. A Redis problem is a cache miss, never an error. */
class CacheService {
  async get(key) {
    if (!isRedisReady()) return null;
    try {
      const value = await getRedis().get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.warn(`Cache read failed: ${error.message}`);
      return null;
    }
  }
  async set(key, value, ttlSeconds) {
    if (!isRedisReady()) return;
    try {
      await getRedis().set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch (error) {
      logger.warn(`Cache write failed: ${error.message}`);
    }
  }
  /** Returns cached data, or computes and stores it. A null version skips the cache. */
  async remember(name, version, ttlSeconds, compute) {
    if (version === null) return { value: await compute(), cached: false };
    const key = `logistics:${name}:v${version}`;
    const hit = await this.get(key);
    if (hit !== null) return { value: hit, cached: true };
    const value = await compute();
    await this.set(key, value, ttlSeconds);
    return { value, cached: false };
  }
}
module.exports = new CacheService();
