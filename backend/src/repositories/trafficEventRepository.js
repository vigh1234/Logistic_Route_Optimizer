const TrafficEvent = require("./models/TrafficEvent");

class TrafficEventRepository {
  create(data) { return TrafficEvent.create(data); }
  findRecent(limit) {
    return TrafficEvent.find().sort({ createdAt: -1 }).limit(limit)
      .populate("sourceHub destinationHub", "name city").populate("changedBy", "name").lean();
  }
}
module.exports = new TrafficEventRepository();
