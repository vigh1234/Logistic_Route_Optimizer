const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const createApiRouter = require("./routes");
const { createApiLimiter, createAuthLimiter } = require("./middlewares/rateLimiters");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");

/** Built after Redis is initialised, because the rate limiters share its connection. */
function createApp() {
  const app = express();
  app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));
  app.use(helmet());
  app.use(cors({ origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()) }));
  app.use(express.json({ limit: "1mb" }));
  app.use(mongoSanitize());
  app.use(createApiLimiter());

  const api = createApiRouter({ authLimiter: createAuthLimiter() });
  app.use("/api", api);
  app.use("/", api); // The assignment lists the endpoints without a prefix.

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
module.exports = createApp;
