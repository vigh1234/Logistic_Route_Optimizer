const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema({
  sourceHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  destinationHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  distance: { type: Number, required: true, min: 0 },
  travelTime: { type: Number, required: true, min: 0 },
  fuelCost: { type: Number, required: true, min: 0 },
  trafficMultiplier: { type: Number, default: 1, min: 0.1, max: 10 },
  isBlocked: { type: Boolean, default: false }
}, { timestamps: true });

// One directed road per hub pair; also serves lookups by source hub.
routeSchema.index({ sourceHub: 1, destinationHub: 1 }, { unique: true });
routeSchema.index({ destinationHub: 1 });
routeSchema.index({ isBlocked: 1, _id: 1 });
module.exports = mongoose.model("Route", routeSchema);
