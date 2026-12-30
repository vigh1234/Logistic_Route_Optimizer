const deliveryService = require("../services/deliveryService");
const { paginated } = require("../utils/query");
const asyncHandler = require("../utils/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  res.json(paginated(await deliveryService.list(req.query), req.query));
});
exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await deliveryService.get(req.params.id) });
});
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await deliveryService.create(req.body) });
});
exports.updateStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await deliveryService.updateStatus(req.params.id, req.body.status) });
});
