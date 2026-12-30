const { Server } = require("socket.io");
const { eventBus, EVENTS } = require("../queues/eventBus");
const authService = require("../services/authService");

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
const MAX_TIMEOUT = 2 ** 31 - 1;

function createSocketServer(server) {
  const io = new Server(server, { cors: { origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()) } });

  io.use(async (socket, next) => {
    try {
      const { user, expiresAt } = await authService.verifyToken(socket.handshake.auth?.token);
      socket.data.user = user;
      socket.data.expiresAt = expiresAt;
      next();
    } catch (_) {
      next(new Error("Authentication required"));
    }
  });

  io.on("connection", (socket) => {
    const lifetime = Math.min(Math.max(socket.data.expiresAt - Date.now(), 0), MAX_TIMEOUT);
    const expiry = setTimeout(() => socket.disconnect(true), lifetime);

    socket.emit("socket:connected", { connected: true });
    socket.on("delivery:subscribe", (id) => {
      if (OBJECT_ID.test(String(id))) socket.join(`delivery:${id}`);
    });
    socket.on("delivery:unsubscribe", (id) => socket.leave(`delivery:${id}`));
    socket.on("disconnect", () => clearTimeout(expiry));
  });

  // Domain events become socket messages here and nowhere else.
  eventBus.onEvent(({ type, payload, at }) => {
    const target = type === EVENTS.DELIVERY_ROUTE_UPDATED ? io.to(`delivery:${payload.deliveryId}`) : io;
    target.emit(type, { ...payload, at });
  });

  return io;
}
module.exports = { createSocketServer };
