const trafficService = require("../services/trafficService");
const asyncHandler = require("../utils/asyncHandler");

exports.updateTraffic = asyncHandler(async (req, res) => {
  const route = await trafficService.update(req.body, req.user._id);
  res.json({ success: true, message: "Traffic updated; recalculation queued", data: route });
});
exports.recentEvents = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await trafficService.recent(req.query.limit) });
});
