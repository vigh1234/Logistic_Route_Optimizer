/* Gives an existing account the admin role. Sign up first, then run:
 * npm run make-admin -- you@company.com */
require("dotenv").config({ path: require("node:path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { checkSettings } = require("../src/utils/checkSettings");
const connectDatabase = require("../src/configs/database");
const User = require("../src/repositories/models/User");
const { logger } = require("../src/utils/logger");

async function makeAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Usage: npm run make-admin -- you@company.com");
  checkSettings();
  await connectDatabase();
  const user = await User.findOneAndUpdate({ email }, { $set: { role: "admin" } });
  if (!user) throw new Error(`No account uses ${email}. Sign up first`);
  logger.info(`${email} is now an admin`);
  await mongoose.disconnect();
}
makeAdmin().then(() => process.exit(0)).catch((error) => { logger.error(error.message); process.exit(1); });
