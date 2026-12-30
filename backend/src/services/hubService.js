const hubRepository = require("../repositories/hubRepository");
const routeRepository = require("../repositories/routeRepository");
const deliveryRepository = require("../repositories/deliveryRepository");
const networkService = require("./networkService");
const { AppError } = require("../utils/AppError");

class HubService {
  list(query) { return hubRepository.findPage(query); }
  async create(data) {
    const hub = await hubRepository.create(data);
    await networkService.announce("hub-created");
    return hub;
  }
  async update(id, data) {
    const hub = await hubRepository.updateById(id, data);
    if (!hub) throw new AppError("Hub not found", 404);
    if (data.status) await networkService.changed("hub-status");
    else await networkService.announce("hub-updated");
    return hub;
  }
  async remove(id) {
    if (await routeRepository.existsForHub(id)) {
      throw new AppError("Remove the roads that use this hub first", 409);
    }
    if (await deliveryRepository.existsOpenForHub(id)) {
      throw new AppError("This hub still has open deliveries", 409);
    }
    if (!(await hubRepository.deleteById(id))) throw new AppError("Hub not found", 404);
    await networkService.changed("hub-deleted");
  }
}
module.exports = new HubService();
