import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Serves the site and the media stages without the Worker, for capture only. Never part of `vite build`. */
export default defineConfig({
  root: fileURLToPath(new URL("..", import.meta.url)),
  plugins: [react(), tailwindcss()],
  server: { port: 5199, strictPort: true, hmr: false },
});
