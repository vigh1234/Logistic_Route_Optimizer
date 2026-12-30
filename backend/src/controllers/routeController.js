const routeService = require("../services/routeService");
const { paginated } = require("../utils/query");
const asyncHandler = require("../utils/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  res.json(paginated(await routeService.list(req.query), req.query));
});
exports.createRoute = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await routeService.createRoute(req.body) });
});
exports.remove = asyncHandler(async (req, res) => {
  await routeService.remove(req.params.id);
  res.json({ success: true, message: "Route deleted; recalculation queued" });
});
