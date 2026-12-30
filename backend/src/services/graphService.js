const routeRepository = require("../repositories/routeRepository");
const hubRepository = require("../repositories/hubRepository");
const { addRouteToGraph } = require("../algorithms/dijkstra");
const { getRedis, isRedisConfigured, isRedisReady } = require("../configs/redis");
const { logger } = require("../utils/logger");

const VERSION_KEY = "logistics:graph:version";
const MAX_AGE_MS = 60 * 1000;

/**
 * Keeps the road network in memory as an adjacency list and reloads it only
 * when its version changes. The version lives in Redis so every API and worker
 * process notices a change made by any other. MAX_AGE_MS bounds how long a
 * missed version bump could go unnoticed.
 */
class GraphService {
  constructor() {
    this.localVersion = 0;
    this.snapshot = null;
    this.loading = null;
  }

  /** Current version, or null when it cannot be known (Redis is down). */
  async currentVersion() {
    if (!isRedisConfigured()) return String(this.localVersion);
    if (!isRedisReady()) return null;
    try {
      return (await getRedis().get(VERSION_KEY)) || "0";
    } catch (_) {
      return null;
    }
  }

  /** Call after any change to roads or hub status. */
  async invalidate() {
    this.localVersion += 1;
    this.snapshot = null;
    if (!isRedisReady()) return;
    try {
      await getRedis().incr(VERSION_KEY);
    } catch (error) {
      logger.warn(`Graph version bump failed: ${error.message}`);
    }
  }

  async getSnapshot() {
    const version = await this.currentVersion();
    if (version === null) return { graph: await this.load(), version };
    const fresh = this.snapshot?.version === version && Date.now() - this.snapshot.loadedAt < MAX_AGE_MS;
    if (fresh) return this.snapshot;

    // Requests that arrive during a reload share it.
    const key = `${version}:${this.localVersion}`;
    if (this.loading?.key !== key) {
      const promise = this.load().then((graph) => ({ graph, version, loadedAt: Date.now() }));
      this.loading = { key, promise };
      const clear = () => { if (this.loading?.promise === promise) this.loading = null; };
      promise.then((snapshot) => {
        if (key === `${version}:${this.localVersion}`) this.snapshot = snapshot;
        clear();
      }, clear);
    }
    return this.loading.promise;
  }

  async load() {
    const inactiveHubs = new Set(await hubRepository.findInactiveIds());
    const graph = new Map();
    for await (const route of routeRepository.streamActive()) addRouteToGraph(graph, route, inactiveHubs);
    return graph;
  }
}
module.exports = new GraphService();
