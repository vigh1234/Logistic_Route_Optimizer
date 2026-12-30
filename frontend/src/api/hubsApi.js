import { dataOf, del, get, patch, post } from "./client";

export const fetchHubs = (params) => get("/hubs", params);
export const createHub = (hub) => dataOf(post("/hubs", hub));
export const updateHub = (id, changes) => dataOf(patch(`/hubs/${id}`, changes));
export const deleteHub = (id) => del(`/hubs/${id}`);
