const fs = require("node:fs");
const path = require("node:path");

const ENV_FILE = path.join(__dirname, "../../.env");
const PLACEHOLDER_SECRET = "replace_this_with_a_long_random_secret";

/** Stops startup with a clear message when a required .env value is missing or unsafe. */
function checkSettings() {
  const { MONGODB_URI, JWT_SECRET, NODE_ENV } = process.env;
  const missing = Object.entries({ MONGODB_URI, JWT_SECRET }).filter(([, value]) => !value).map(([name]) => name);
  if (missing.length) {
    throw new Error(fs.existsSync(ENV_FILE)
      ? `${missing.join(" and ")} missing from ${ENV_FILE}`
      : `No .env file at ${ENV_FILE}. Copy .env.example to .env in the backend folder`);
  }
  if (NODE_ENV === "production" && (JWT_SECRET === PLACEHOLDER_SECRET || JWT_SECRET.length < 32)) {
    throw new Error("JWT_SECRET must be a private value of at least 32 characters in production");
  }
}
module.exports = { checkSettings };
