const mongoose = require("mongoose");
const { isRedisConfigured, isRedisReady } = require("../configs/redis");

exports.health = (req, res) => {
  const mongo = mongoose.connection.readyState === 1;
  res.status(mongo ? 200 : 503).json({
    success: mongo,
    status: mongo ? "ok" : "unavailable",
    dependencies: {
      mongodb: mongo ? "connected" : "disconnected",
      redis: isRedisReady() ? "connected" : isRedisConfigured() ? "disconnected" : "not in use"
    }
  });
};
