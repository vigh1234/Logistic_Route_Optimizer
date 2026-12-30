import { dataOf, del, get, post } from "./client";

export const fetchRoutes = (params) => get("/routes", params);
export const createRoute = (route) => dataOf(post("/routes", route));
export const deleteRoute = (id) => del(`/routes/${id}`);
export const optimizeRoute = (source, destination) => dataOf(get("/optimize", { source, destination }));
