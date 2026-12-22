import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  "https://sienna.iglustar.io"
).replace(/\/+$/, "");

function siteUrlHtmlPlugin(): Plugin {
  return {
    name: "sienna-site-url-html",
    transformIndexHtml(html) {
      return html.replaceAll("__SITE_URL__", SITE_URL);
    },
  };
}

export default defineConfig({
  define: {
    "import.meta.env.VITE_SITE_URL": JSON.stringify(SITE_URL),
  },
  plugins: [react(), tailwindcss(), cloudflare(), siteUrlHtmlPlugin()],
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/framer-motion") || id.includes("node_modules/motion")) {
            return "motion";
          }
          if (id.includes("node_modules/lucide-react")) {
            return "icons";
          }
          if (id.includes("src/data/integrations.json")) {
            return "integrations-data";
          }
          return undefined;
        },
      },
    },
  },
});
