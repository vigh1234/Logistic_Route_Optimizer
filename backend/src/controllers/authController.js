const authService = require("../services/authService");
const { paginated } = require("../utils/query");
const asyncHandler = require("../utils/asyncHandler");

exports.signup = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await authService.signup(req.body) });
});
exports.login = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.login(req.body) });
});
exports.me = (req, res) => res.json({ success: true, data: req.user });
exports.listUsers = asyncHandler(async (req, res) => {
  res.json(paginated(await authService.listUsers(req.query), req.query));
});
exports.updateRole = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.updateRole(req.user, req.params.id, req.body.role) });
});
