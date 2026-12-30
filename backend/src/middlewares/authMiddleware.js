const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");
const { AppError } = require("../utils/AppError");

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new AppError("Authentication required", 401);
  req.user = (await authService.verifyToken(token)).user;
  next();
});

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new AppError("Your role does not allow this", 403));
    next();
  };
}
module.exports = { authenticate, authorizeRoles };
