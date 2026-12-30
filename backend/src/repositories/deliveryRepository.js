const Delivery = require("./models/Delivery");
const { containsText } = require("../utils/query");

const HUBS = [
  { path: "sourceHub", select: "name city" },
  { path: "destinationHub", select: "name city" },
  { path: "optimizedPath", select: "name city location" }
];

class DeliveryRepository {
  create(data) { return Delivery.create(data); }
  findById(id) { return Delivery.findById(id).populate(HUBS).lean(); }
  async findPage({ status, search, page, limit }) {
    const filter = { ...(status ? { status } : {}), ...(search ? { reference: containsText(search) } : {}) };
    const [items, total] = await Promise.all([
      Delivery.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).populate(HUBS).lean(),
      Delivery.countDocuments(filter)
    ]);
    return { items, total };
  }
  /** Sorted by origin and destination so identical trips arrive together. */
  streamPending() {
    return Delivery.find({ status: "pending" }).sort({ sourceHub: 1, destinationHub: 1 })
      .select("reference sourceHub destinationHub optimizedPath totalCost").lean().cursor({ batchSize: 1000 });
  }
  /** Only touches deliveries that are still pending when the write lands. */
  bulkUpdatePaths(updates) {
    return Delivery.bulkWrite(updates.map(({ id, set }) => ({
      updateOne: { filter: { _id: id, status: "pending" }, update: { $set: set } }
    })), { ordered: false });
  }
  /** Conditional on the current status, so two dispatchers cannot both move it. */
  updateStatus(id, from, to) {
    return Delivery.findOneAndUpdate({ _id: id, status: from }, { $set: { status: to } }, { returnDocument: "after" })
      .populate(HUBS).lean();
  }
  existsOpenForHub(hubId) {
    return Delivery.exists({
      status: { $in: ["pending", "in-transit"] },
      $or: [{ sourceHub: hubId }, { destinationHub: hubId }]
    });
  }
  count(filter = {}) { return Delivery.countDocuments(filter); }
}
module.exports = new DeliveryRepository();
