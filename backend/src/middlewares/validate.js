const { z } = require("zod");
const { AppError } = require("../utils/AppError");

/** Validates and normalizes one part of the request: "body", "query" or "params". */
module.exports = (schema, part = "body") => (req, res, next) => {
  const result = schema.safeParse(req[part]);
  if (!result.success) {
    return next(new AppError("Request validation failed", 400, z.flattenError(result.error)));
  }
  req[part] = result.data;
  next();
};
