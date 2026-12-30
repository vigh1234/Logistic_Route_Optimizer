import { dataOf, get, patch, post } from "./client";

export const fetchDeliveries = (params) => get("/deliveries", params);
export const fetchDelivery = (id) => dataOf(get(`/deliveries/${id}`));
export const createDelivery = (delivery) => dataOf(post("/deliveries", delivery));
export const updateDeliveryStatus = (id, status) => dataOf(patch(`/deliveries/${id}/status`, { status }));
