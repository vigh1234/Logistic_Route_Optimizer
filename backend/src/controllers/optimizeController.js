const optimizeService = require("../services/optimizeService");
const asyncHandler = require("../utils/asyncHandler");

exports.optimize = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await optimizeService.optimize(req.query.source, req.query.destination) });
});
