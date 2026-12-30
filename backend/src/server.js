require("dotenv").config({ path: require("node:path").join(__dirname, "../.env") });
const http = require("http");
const mongoose = require("mongoose");
const { checkSettings } = require("./utils/checkSettings");
const connectDatabase = require("./configs/database");
const { initRedis } = require("./configs/redis");
const { createSocketServer } = require("./configs/socket");
const { eventBus } = require("./queues/eventBus");
const createApp = require("./app");
const { startWorker } = require("./queues/trafficWorker");
const { logger } = require("./utils/logger");

async function start() {
  checkSettings();
  await connectDatabase();
  const hasRedis = await initRedis();
  await eventBus.startListening();

  const server = http.createServer(createApp());
  const io = createSocketServer(server);
  const worker = hasRedis && process.env.RUN_WORKER_IN_API !== "false" ? startWorker() : null;
  const port = Number(process.env.PORT || 5000);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, resolve);
  });
  logger.info(`API listening on port ${port}`);
  process.send?.("ready"); // PM2 wait_ready

  const shutdown = async (signal) => {
    logger.info(`${signal} received; shutting down`);
    setTimeout(() => process.exit(1), 10000).unref();
    await worker?.close();
    await io.close(); // also closes the HTTP server
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((error) => {
  logger.error(error.message);
  process.exit(1);
});
