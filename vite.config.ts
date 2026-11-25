import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    // Lokal ishlab chiqishda proxy-backendga yo'naltirish (ixtiyoriy):
    // backendni `node server/index.mjs` bilan ishga tushirib, VITE_API_BASE=/api qo'yilsa ishlaydi.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
