require("dotenv").config({ path: require("node:path").join(__dirname, "../../.env") });
const { Worker } = require("bullmq");
const { checkSettings } = require("../utils/checkSettings");
const { connectionOptions, initRedis, createBlockingConnection } = require("../configs/redis");
const connectDatabase = require("../configs/database");
const deliveryService = require("../services/deliveryService");
const { QUEUE_NAME } = require("./trafficQueue");
const { logger } = require("../utils/logger");

function startWorker() {
  // One job at a time: each job reads the newest network, so the last always wins.
  const worker = new Worker(QUEUE_NAME, (job) => deliveryService.recalculatePending(job.data), {
    connection: createBlockingConnection(),
    concurrency: 1
  });
  worker.on("completed", (job, result) =>
    logger.info(`Job ${job.id}: checked ${result.checked}, updated ${result.updated} deliveries`));
  worker.on("failed", (job, error) => logger.error(`Job ${job?.id} failed: ${error.message}`));
  worker.on("error", (error) => logger.warn(`Worker error: ${error.message}`));
  return worker;
}

// Standalone mode: `npm run worker`
async function main() {
  checkSettings();
  await connectDatabase();
  if (!(await initRedis())) throw new Error(`The worker needs Redis at ${connectionOptions.host}:${connectionOptions.port}`);
  const worker = startWorker();
  logger.info("Recalculation worker started");
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, async () => {
      await worker.close();
      process.exit(0);
    });
  }
}
if (require.main === module) {
  main().catch((error) => { logger.error(error); process.exit(1); });
}

module.exports = { startWorker };
