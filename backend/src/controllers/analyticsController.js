const analyticsService = require("../services/analyticsService");
const asyncHandler = require("../utils/asyncHandler");

exports.topRoutes = asyncHandler(async (req, res) => {
  const data = await analyticsService.topRoutes(req.query.limit);
  res.json({ success: true, count: data.length, data });
});
exports.cycles = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await analyticsService.cycles(req.query.limit) });
});
exports.summary = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await analyticsService.summary() });
});
exports.network = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await analyticsService.network() });
});
