const mongoose = require("mongoose");

// Audit trail of every traffic or closure change.
const snapshot = { trafficMultiplier: Number, isBlocked: Boolean };
const trafficEventSchema = new mongoose.Schema({
  route: { type: mongoose.Schema.Types.ObjectId, ref: "Route", required: true },
  sourceHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  destinationHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  before: snapshot,
  after: snapshot
}, { timestamps: { createdAt: true, updatedAt: false } });

trafficEventSchema.index({ createdAt: -1 });
module.exports = mongoose.model("TrafficEvent", trafficEventSchema);
