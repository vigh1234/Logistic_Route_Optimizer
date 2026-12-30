import { dataOf, get } from "./client";

export const fetchSummary = () => dataOf(get("/analytics/summary"));
export const fetchNetwork = () => dataOf(get("/analytics/network"));
export const fetchTopRoutes = () => dataOf(get("/analytics/top-routes"));
export const fetchCycles = () => dataOf(get("/analytics/cycles"));
