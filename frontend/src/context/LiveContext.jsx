import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { plural } from "../utils/format";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const LiveContext = createContext({ connected: false, revision: 0, socket: null });
const SETTLE_MS = 250;

function describeRecalculation({ updated, rerouted, unreachable }) {
  const parts = [];
  if (rerouted) parts.push(`${plural(rerouted, "delivery", "deliveries")} rerouted`);
  if (unreachable) parts.push(`${plural(unreachable, "delivery", "deliveries")} left with no open route`);
  const recosted = updated - rerouted - unreachable;
  if (recosted) parts.push(`${plural(recosted, "delivery", "deliveries")} updated to new travel times`);
  return parts.join(", ");
}

/**
 * Holds the live connection. `revision` goes up after any server event, and
 * pages put it in their data key to refresh.
 */
export function LiveProvider({ children }) {
  const { token } = useAuth();
  const toast = useToast();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const connection = io(import.meta.env.VITE_API_URL || undefined, { auth: { token }, transports: ["websocket"] });
    let timer;
    let connectedBefore = false;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setRevision((n) => n + 1), SETTLE_MS);
    };
    connection.on("connect", () => {
      setConnected(true);
      if (connectedBefore) refresh(); // Catch up on anything missed while offline.
      connectedBefore = true;
    });
    connection.on("disconnect", () => setConnected(false));
    connection.onAny((event, payload) => {
      if (event === "socket:connected") return;
      refresh();
      if (event === "network:recalculated" && payload.updated) {
        toast(describeRecalculation(payload), payload.unreachable ? "warn" : "ok");
      }
    });
    setSocket(connection);
    return () => {
      clearTimeout(timer);
      connection.close();
    };
  }, [token, toast]);

  const value = useMemo(() => ({ connected, revision, socket }), [connected, revision, socket]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export const useLive = () => useContext(LiveContext);
