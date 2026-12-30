const { Router } = require("express");

module.exports = function createApiRouter({ authLimiter }) {
  const router = Router();
  router.use("/auth", require("./authRoutes")(authLimiter));
  router.use("/hubs", require("./hubRoutes"));
  router.use("/routes", require("./routeRoutes"));
  router.use("/deliveries", require("./deliveryRoutes"));
  router.use("/optimize", require("./optimizeRoutes"));
  router.use("/traffic", require("./trafficRoutes"));
  router.use("/analytics", require("./analyticsRoutes"));
  router.use("/health", require("./healthRoutes"));
  return router;
};
