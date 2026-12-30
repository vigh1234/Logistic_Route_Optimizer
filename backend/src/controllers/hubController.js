const hubService = require("../services/hubService");
const { paginated } = require("../utils/query");
const asyncHandler = require("../utils/asyncHandler");

exports.list = asyncHandler(async (req, res) => {
  res.json(paginated(await hubService.list(req.query), req.query));
});
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await hubService.create(req.body) });
});
exports.update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await hubService.update(req.params.id, req.body) });
});
exports.remove = asyncHandler(async (req, res) => {
  await hubService.remove(req.params.id);
  res.json({ success: true, message: "Hub deleted" });
});
