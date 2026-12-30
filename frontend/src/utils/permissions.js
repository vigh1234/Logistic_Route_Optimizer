export const canDispatch = (user) => user?.role === "admin" || user?.role === "dispatcher";
export const isAdmin = (user) => user?.role === "admin";

export const ROLES = {
  viewer: { label: "Viewer", summary: "Sees everything, changes nothing" },
  dispatcher: { label: "Dispatcher", summary: "Reports traffic and manages deliveries" },
  admin: { label: "Admin", summary: "Also manages hubs, roads and the team" }
};
