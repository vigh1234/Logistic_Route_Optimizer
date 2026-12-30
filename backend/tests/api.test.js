/* End-to-end API tests. They need a MongoDB they may wipe:
 * TEST_MONGODB_URI=mongodb://127.0.0.1:27017/logistics_test npm test */
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");

const uri = process.env.TEST_MONGODB_URI;
const PORT = 5055;
const base = `http://127.0.0.1:${PORT}`;
const password = "Password@123";

test("API", { skip: uri ? false : "TEST_MONGODB_URI is not set" }, async (t) => {
  const mongoose = require("mongoose");
  const { io } = require("socket.io-client");
  const User = require("../src/repositories/models/User");
  await mongoose.connect(uri);
  await Promise.all([require("../src/repositories/models/Hub"), require("../src/repositories/models/Route"), require("../src/repositories/models/Delivery"),
    require("../src/repositories/models/TrafficEvent"), User].map((model) => model.deleteMany({})));

  const server = spawn(process.execPath, [path.join(__dirname, "../src/server.js")], {
    env: { ...process.env, NODE_ENV: "test", PORT, MONGODB_URI: uri, JWT_SECRET: "test-secret-test-secret-test-secret",
      RUN_WORKER_IN_API: "true", RATE_LIMIT_MAX: "100000", AUTH_RATE_LIMIT_MAX: "1000" },
    stdio: ["ignore", "ignore", "inherit"]
  });
  let socket;
  t.after(async () => {
    socket?.close();
    server.kill("SIGTERM");
    await mongoose.disconnect();
  });

  const call = async (method, url, { token, body } = {}) => {
    const response = await fetch(base + url, {
      method,
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body && JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  };
  const until = async (check, message) => {
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      const value = await Promise.resolve(check()).catch(() => null);
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`Timed out: ${message}`);
  };
  await until(async () => (await call("GET", "/health")).status === 200, "server start");

  const signup = async (name) => {
    const { body } = await call("POST", "/api/auth/signup", { body: { name, email: `${name}@Test.example`, password } });
    return body.data;
  };
  const admin = await signup("admin");
  const dispatcher = await signup("dispatcher");
  const viewer = await signup("viewer");
  await User.updateOne({ email: "admin@test.example" }, { role: "admin" });

  await t.test("authentication", async () => {
    assert.equal(admin.user.role, "viewer", "sign-up never grants privileges");
    assert.equal(admin.user.passwordHash, undefined);
    const attempt = await call("POST", "/api/auth/signup", { body: { name: "eve", email: "eve@test.example", password, role: "admin" } });
    assert.equal(attempt.body.data.user.role, "viewer");
    assert.equal((await call("POST", "/api/auth/signup", { body: { name: "admin", email: "admin@test.example", password } })).status, 409);
    assert.equal((await call("POST", "/api/auth/signup", { body: { name: "x", email: "bad", password: "1" } })).status, 400);
    assert.equal((await call("POST", "/api/auth/login", { body: { email: "ADMIN@test.example", password } })).status, 200);
    assert.equal((await call("POST", "/api/auth/login", { body: { email: "admin@test.example", password: "wrong" } })).status, 401);
    assert.equal((await call("POST", "/api/auth/login", { body: { email: { $gt: "" }, password } })).status, 400);
    assert.equal((await call("GET", "/api/hubs")).status, 401);
    assert.equal((await call("GET", "/api/hubs", { token: "nonsense" })).status, 401);
  });

  const token = admin.token;
  await t.test("roles", async () => {
    const changed = await call("PATCH", `/api/auth/users/${dispatcher.user._id}/role`, { token, body: { role: "dispatcher" } });
    assert.equal(changed.body.data.role, "dispatcher");
    assert.equal((await call("PATCH", `/api/auth/users/${admin.user._id}/role`, { token, body: { role: "viewer" } })).status, 400);
    assert.equal((await call("GET", "/api/auth/users", { token: dispatcher.token })).status, 403);
    assert.equal((await call("POST", "/api/hubs", { token: dispatcher.token, body: {} })).status, 403);
    assert.equal((await call("POST", "/api/traffic/update", { token: viewer.token, body: {} })).status, 403);
    assert.equal((await call("POST", "/api/traffic/update", { token: dispatcher.token, body: {} })).status, 400);
  });

  const hub = {};
  for (const city of ["Aa", "Bb", "Cc", "Dd"]) {
    const { body } = await call("POST", "/api/hubs", { token, body: { name: `${city} hub`, city, location: { latitude: 20, longitude: 78 } } });
    hub[city] = body.data._id;
  }
  const road = async (from, to, size) => call("POST", "/routes", {
    token, body: { sourceHub: hub[from], destinationHub: hub[to], distance: size, travelTime: size, fuelCost: size }
  });
  const ab = (await road("Aa", "Bb", 10)).body.data;
  const bc = (await road("Bb", "Cc", 10)).body.data;
  const ac = (await road("Aa", "Cc", 50)).body.data;
  const ca = (await road("Cc", "Aa", 30)).body.data;

  await t.test("road validation", async () => {
    assert.equal((await road("Aa", "Bb", 5)).status, 409);
    assert.equal((await road("Aa", "Aa", 5)).status, 400);
    assert.equal((await road("Aa", "Dd", -5)).status, 400);
    const ghost = { sourceHub: hub.Aa, destinationHub: "64b000000000000000000001", distance: 1, travelTime: 1, fuelCost: 1 };
    assert.equal((await call("POST", "/routes", { token, body: ghost })).status, 404);
    assert.equal((await call("DELETE", `/api/hubs/${hub.Aa}`, { token })).status, 409);
    const page = await call("GET", "/api/routes?search=bb&limit=1&page=2", { token });
    assert.deepEqual([page.body.data.length, page.body.pagination.total], [1, 2]);
  });

  await t.test("optimize, top routes and cycles", async () => {
    const url = `/optimize?source=${hub.Aa}&destination=${hub.Cc}`;
    const { body } = await call("GET", url, { token });
    assert.deepEqual(body.data.path, [hub.Aa, hub.Bb, hub.Cc]);
    assert.equal(body.data.totalCost, 20);
    assert.deepEqual((await call("GET", url, { token })).body.data.path, body.data.path);
    assert.equal((await call("GET", `/optimize?source=${hub.Aa}&destination=${hub.Dd}`, { token })).status, 404);
    assert.equal((await call("GET", "/optimize?source=1&destination=2", { token })).status, 400);
    const top = await call("GET", "/analytics/top-routes", { token });
    assert.deepEqual(top.body.data.map((item) => item.travelTime), [10, 10, 30, 50]);
    assert.equal(top.body.data[2].sourceHub.city, "Cc");
    const cycles = (await call("GET", "/analytics/cycles", { token })).body.data;
    assert.deepEqual(cycles.affectedHubs.map((item) => item.city).sort(), ["Aa", "Bb", "Cc"]);
    assert.ok(cycles.cycles.length >= 1);
  });

  const created = await call("POST", "/api/deliveries", { token: dispatcher.token, body: { sourceHub: hub.Aa, destinationHub: hub.Cc } });
  const id = created.body.data._id;
  const events = [];
  socket = io(base, { auth: { token: viewer.token }, transports: ["websocket"] });
  socket.onAny((name, payload) => events.push({ name, payload }));
  await until(() => socket.connected, "socket connection");
  socket.emit("delivery:subscribe", id);
  const traffic = (routeId, change) => call("POST", "/traffic/update", { token: dispatcher.token, body: { routeId, ...change } });
  const cost = async () => (await call("GET", `/api/deliveries/${id}`, { token })).body.data;

  await t.test("traffic changes reroute pending deliveries and notify clients", async () => {
    assert.equal(created.body.data.totalCost, 20);
    await traffic(bc._id, { isBlocked: true });
    await until(async () => (await cost()).totalCost === 50, "reroute around the closure");
    await until(() => events.some((e) => e.name === "delivery:route-updated" && e.payload.totalCost === 50), "live event");
    await traffic(ac._id, { isBlocked: true });
    const stranded = await until(async () => { const d = await cost(); return d.totalCost === null && d; }, "no path left");
    assert.deepEqual(stranded.optimizedPath, []);
    assert.equal((await call("PATCH", `/api/deliveries/${id}/status`, { token, body: { status: "in-transit" } })).status, 409);
    await traffic(bc._id, { isBlocked: false, trafficMultiplier: 2 });
    await until(async () => (await cost()).totalCost === 24, "path reopened");
    assert.equal((await call("GET", "/api/traffic/events", { token })).body.data.length, 3);
    assert.ok(events.some((e) => e.name === "traffic:updated"));
  });

  await t.test("a dispatched delivery keeps its path", async () => {
    assert.equal((await call("PATCH", `/api/deliveries/${id}/status`, { token, body: { status: "completed" } })).status, 409);
    assert.equal((await call("PATCH", `/api/deliveries/${id}/status`, { token, body: { status: "in-transit" } })).status, 200);
    const seen = events.filter((e) => e.name === "network:recalculated").length;
    await traffic(ab._id, { trafficMultiplier: 3 });
    await until(() => events.filter((e) => e.name === "network:recalculated").length > seen, "recalculation");
    assert.equal((await cost()).totalCost, 24);
  });

  await t.test("deleting roads and closing hubs changes the network", async () => {
    assert.equal((await call("DELETE", `/api/routes/${ca._id}`, { token })).status, 200);
    assert.equal((await call("GET", "/analytics/cycles", { token })).body.data.hasCycle, false);
    await call("PATCH", `/api/hubs/${hub.Bb}`, { token, body: { status: "inactive" } });
    assert.equal((await call("GET", `/optimize?source=${hub.Aa}&destination=${hub.Cc}`, { token })).status, 404);
    assert.equal((await call("GET", "/api/analytics/summary", { token })).body.data.routes.total, 3);
  });

  await t.test("sockets need a valid token", async () => {
    const anonymous = io(base, { transports: ["websocket"], reconnection: false });
    const error = await new Promise((resolve) => anonymous.on("connect_error", resolve));
    assert.match(error.message, /Authentication/);
    anonymous.close();
  });

  await t.test("malformed JSON and unknown paths", async () => {
    const bad = await fetch(`${base}/api/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
    assert.equal(bad.status, 400);
    assert.equal((await call("GET", "/api/nope")).status, 404);
  });
});
