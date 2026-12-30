const { AppError } = require("../utils/AppError");
const { logger } = require("../utils/logger");

exports.notFound = (req, res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

/** Turns library errors into the right HTTP status. */
function normalize(error) {
  if (error.name === "ValidationError") return { statusCode: 400, message: error.message };
  if (error.name === "CastError") return { statusCode: 400, message: `Invalid value for ${error.path}` };
  if (error.code === 11000) return { statusCode: 409, message: "This record already exists" };
  return { statusCode: error.statusCode || error.status || 500, message: error.message, details: error.details };
}

exports.errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const { statusCode, message, details } = normalize(error);
  if (statusCode >= 500) logger.error(error);
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === "production" ? "Internal server error" : message,
    ...(details ? { details } : {})
  });
};
