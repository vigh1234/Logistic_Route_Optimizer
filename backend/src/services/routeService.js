const routeRepository = require("../repositories/routeRepository");
const hubRepository = require("../repositories/hubRepository");
const networkService = require("./networkService");
const { AppError } = require("../utils/AppError");

class RouteService {
  async list({ search, ...query }) {
    const hubIds = search ? await hubRepository.findIdsMatching(search) : undefined;
    return routeRepository.findPage({ ...query, hubIds });
  }
  async createRoute(data) {
    if (String(data.sourceHub) === String(data.destinationHub)) {
      throw new AppError("Source and destination hubs must be different", 400);
    }
    const hubs = await hubRepository.findByIds([data.sourceHub, data.destinationHub]);
    if (hubs.length < 2) throw new AppError("One of these hubs does not exist", 404);
    const route = await routeRepository.create(data);
    await networkService.changed("route-created", { routeId: String(route._id) });
    return route;
  }
  async remove(id) {
    if (!(await routeRepository.deleteById(id))) throw new AppError("Route not found", 404);
    await networkService.changed("route-deleted", { routeId: id });
  }
}
module.exports = new RouteService();
