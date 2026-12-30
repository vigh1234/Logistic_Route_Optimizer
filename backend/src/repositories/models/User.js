const mongoose = require("mongoose");

const ROLES = ["admin", "dispatcher", "viewer"];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, default: "viewer" }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;
