import { dataOf, get, patch, post } from "./client";

export const login = (credentials) => dataOf(post("/auth/login", credentials));
export const signup = (details) => dataOf(post("/auth/signup", details));
export const fetchCurrentUser = () => dataOf(get("/auth/me"));
export const fetchUsers = (params) => get("/auth/users", params);
export const updateUserRole = (id, role) => dataOf(patch(`/auth/users/${id}/role`, { role }));
