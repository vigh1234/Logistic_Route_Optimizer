const mongoose = require("mongoose");

const STATUSES = ["pending", "in-transit", "completed", "cancelled"];

const deliverySchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  description: { type: String, trim: true, default: "" },
  sourceHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  destinationHub: { type: mongoose.Schema.Types.ObjectId, ref: "Hub", required: true },
  optimizedPath: [{ type: mongoose.Schema.Types.ObjectId, ref: "Hub" }],
  // Null when no open path currently exists.
  totalCost: { type: Number, default: null },
  totalDistance: { type: Number, default: null },
  totalTravelTime: { type: Number, default: null },
  recalculatedAt: { type: Date, default: null },
  status: { type: String, enum: STATUSES, default: "pending" }
}, { timestamps: true });

// Lets the recalculation job read pending deliveries grouped by origin.
deliverySchema.index({ status: 1, sourceHub: 1, destinationHub: 1 });
deliverySchema.index({ status: 1, createdAt: -1 });
deliverySchema.index({ createdAt: -1 });
module.exports = mongoose.model("Delivery", deliverySchema);
module.exports.STATUSES = STATUSES;
