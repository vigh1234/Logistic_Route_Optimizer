const Hub = require("./models/Hub");
const { containsText } = require("../utils/query");

class HubRepository {
  create(data) { return Hub.create(data); }
  findById(id) { return Hub.findById(id).lean(); }
  findByIds(ids) { return Hub.find({ _id: { $in: ids } }).lean(); }
  findAll(limit) { return Hub.find().sort({ city: 1 }).limit(limit).lean(); }
  async findInactiveIds() {
    const hubs = await Hub.find({ status: "inactive" }).select("_id").lean();
    return hubs.map((hub) => String(hub._id));
  }
  async findPage({ search, status, page, limit }) {
    const filter = {
      ...(status ? { status } : {}),
      ...(search ? { $or: [{ city: containsText(search) }, { name: containsText(search) }] } : {})
    };
    const [items, total] = await Promise.all([
      Hub.find(filter).sort({ city: 1, name: 1 }).skip((page - 1) * limit).limit(limit).lean(),
      Hub.countDocuments(filter)
    ]);
    return { items, total };
  }
  async findIdsMatching(search) {
    const hubs = await Hub.find({ $or: [{ city: containsText(search) }, { name: containsText(search) }] })
      .select("_id").limit(500).lean();
    return hubs.map((hub) => hub._id);
  }
  updateById(id, update) { return Hub.findByIdAndUpdate(id, update, { returnDocument: "after", runValidators: true }).lean(); }
  deleteById(id) { return Hub.findByIdAndDelete(id).lean(); }
  count(filter = {}) { return Hub.countDocuments(filter); }
}
module.exports = new HubRepository();
