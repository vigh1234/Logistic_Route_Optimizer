import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const target = loadEnv(mode, ".", "").API_PROXY_TARGET || "http://localhost:5000";
  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      // The browser talks to one origin; Vite forwards API and socket traffic.
      proxy: { "/api": target, "/socket.io": { target, ws: true } }
    }
  };
});
