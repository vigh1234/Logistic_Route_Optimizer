/* Loads demo data. Usage: npm run seed            (only into an empty database)
 *                         npm run seed -- --reset (deletes existing data first) */
require("dotenv").config({ path: require("node:path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { checkSettings } = require("../src/utils/checkSettings");
const connectDatabase = require("../src/configs/database");
const { initRedis } = require("../src/configs/redis");
const Hub = require("../src/repositories/models/Hub");
const Route = require("../src/repositories/models/Route");
const Delivery = require("../src/repositories/models/Delivery");
const TrafficEvent = require("../src/repositories/models/TrafficEvent");
const User = require("../src/repositories/models/User");
const authService = require("../src/services/authService");
const deliveryService = require("../src/services/deliveryService");
const graphService = require("../src/services/graphService");
const seedData = require("./seedData");
const { logger } = require("../src/utils/logger");

const DEMO_PASSWORD = "Password@123";

async function seed() {
  if (process.env.NODE_ENV === "production") throw new Error("The demo seed is disabled in production");
  checkSettings();
  await connectDatabase();
  await initRedis();

  const models = [Hub, Route, Delivery, TrafficEvent, User];
  if (process.argv.includes("--reset")) {
    for (const model of models) await model.deleteMany({});
  } else if (await Hub.countDocuments()) {
    throw new Error("The database already has hubs. Run `npm run seed -- --reset` to replace everything");
  }

  const passwordHash = await authService.hashPassword(DEMO_PASSWORD);
  for (const [name, email, role] of seedData.users) {
    await User.updateOne({ email }, { $set: { name, role, passwordHash } }, { upsert: true });
  }

  const hubs = await Hub.insertMany(seedData.hubs.map(([city, name, latitude, longitude]) => ({
    city, name, location: { latitude, longitude }
  })));
  const id = Object.fromEntries(hubs.map((hub) => [hub.city, String(hub._id)]));

  await Route.insertMany(seedData.roads.flatMap(([from, to, distance, travelTime, twoWay, trafficMultiplier = 1, isBlocked = false]) => {
    // Fuel at about Rs 25 per km, stored in hundreds of rupees.
    const road = { distance, travelTime, fuelCost: Math.round(distance * 0.25), trafficMultiplier, isBlocked };
    const forward = { ...road, sourceHub: id[from], destinationHub: id[to] };
    return twoWay ? [forward, { ...road, sourceHub: id[to], destinationHub: id[from] }] : [forward];
  }));
  await graphService.invalidate();

  const created = [];
  for (const [from, to, description] of seedData.deliveries) {
    created.push(await deliveryService.create({ sourceHub: id[from], destinationHub: id[to], description }));
  }
  await deliveryService.updateStatus(String(created[0]._id), "in-transit");
  await deliveryService.updateStatus(String(created[1]._id), "in-transit");
  await deliveryService.updateStatus(String(created[1]._id), "completed");

  logger.info(`Seeded ${hubs.length} hubs, ${await Route.countDocuments()} roads and ${created.length} deliveries`);
  logger.info(`Demo accounts (password ${DEMO_PASSWORD}): ${seedData.users.map(([, email]) => email).join(", ")}`);
}

seed()
  .then(() => mongoose.disconnect())
  .then(() => process.exit(0))
  .catch((error) => { logger.error(error.message); process.exit(1); });
