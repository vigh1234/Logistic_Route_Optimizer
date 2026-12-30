import { dataOf, get, post } from "./client";

export const updateTraffic = (change) => dataOf(post("/traffic/update", change));
export const fetchTrafficEvents = (limit = 10) => dataOf(get("/traffic/events", { limit }));
