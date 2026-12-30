const hubRepository = require("../repositories/hubRepository");
const graphService = require("./graphService");
const cacheService = require("./cacheService");
const { dijkstra } = require("../algorithms/dijkstra");
const { AppError } = require("../utils/AppError");

const TTL_SECONDS = 300;

class OptimizeService {
  async optimize(source, destination) {
    if (source === destination) throw new AppError("Choose two different hubs", 400);
    const endpoints = await hubRepository.findByIds([source, destination]);
    if (endpoints.length < 2) throw new AppError("One of these hubs does not exist", 404);

    const { graph, version } = await graphService.getSnapshot();
    const { value: result, cached } = await cacheService.remember(
      `optimize:${source}:${destination}`, version, TTL_SECONDS,
      () => dijkstra(graph, source, destination)
    );
    if (!result) {
      const [from, to] = [source, destination].map((id) => endpoints.find((hub) => String(hub._id) === id).city);
      throw new AppError(`No open path from ${from} to ${to}`, 404);
    }

    const hubs = new Map((await hubRepository.findByIds(result.path)).map((hub) => [String(hub._id), hub]));
    return { ...result, hubs: result.path.map((id) => hubs.get(id)), cached };
  }
}
module.exports = new OptimizeService();
