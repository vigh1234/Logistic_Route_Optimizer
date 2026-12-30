const Route = require("./models/Route");

const HUB_FIELDS = "name city status";
const GRAPH_FIELDS = "sourceHub destinationHub distance travelTime fuelCost trafficMultiplier isBlocked";

class RouteRepository {
  create(data) { return Route.create(data); }
  findById(id) { return Route.findById(id).lean(); }
  /** Streams open roads in batches so the whole collection is never buffered. */
  streamActive() { return Route.find({ isBlocked: false }).select(GRAPH_FIELDS).lean().cursor({ batchSize: 2000 }); }
  findAll(limit) { return Route.find().limit(limit).lean(); }
  async findPage({ hubIds, condition, page, limit }) {
    const filter = {};
    if (hubIds) filter.$or = [{ sourceHub: { $in: hubIds } }, { destinationHub: { $in: hubIds } }];
    if (condition === "blocked") filter.isBlocked = true;
    if (condition === "congested") Object.assign(filter, { isBlocked: false, trafficMultiplier: { $gt: 1 } });
    if (condition === "clear") Object.assign(filter, { isBlocked: false, trafficMultiplier: { $lte: 1 } });
    const [items, total] = await Promise.all([
      Route.find(filter).sort({ _id: 1 }).skip((page - 1) * limit).limit(limit)
        .populate("sourceHub destinationHub", HUB_FIELDS).lean(),
      Route.countDocuments(filter)
    ]);
    return { items, total };
  }
  /** Returns the road as it was before the update, for the audit trail. */
  updateById(id, update) {
    return Route.findByIdAndUpdate(id, { $set: update }, { returnDocument: "before", runValidators: true }).lean();
  }
  deleteById(id) { return Route.findByIdAndDelete(id).lean(); }
  existsForHub(hubId) { return Route.exists({ $or: [{ sourceHub: hubId }, { destinationHub: hubId }] }); }
  count(filter = {}) { return Route.countDocuments(filter); }
}
module.exports = new RouteRepository();
