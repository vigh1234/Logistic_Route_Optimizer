const mongoose = require("mongoose");

const hubSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  location: {
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 }
  },
  status: { type: String, enum: ["active", "inactive"], default: "active" }
}, { timestamps: true });

hubSchema.index({ city: 1, name: 1 }, { unique: true });
hubSchema.index({ status: 1 });
module.exports = mongoose.model("Hub", hubSchema);
