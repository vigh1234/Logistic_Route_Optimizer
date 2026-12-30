const mongoose = require("mongoose");
const { logger } = require("../utils/logger");

async function connectDatabase() {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  logger.info("MongoDB connected");
  // Surface index problems (for example duplicates blocking a unique index).
  for (const model of Object.values(mongoose.models)) {
    model.init().catch((error) => logger.warn(`Index build failed for ${model.modelName}: ${error.message}`));
  }
}
module.exports = connectDatabase;
