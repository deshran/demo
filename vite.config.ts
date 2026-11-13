import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  base: "/demo/",
  server: {
    host: "::",
    port: 8080,
  },
  preview: {
    allowedHosts: ["deshran-ui-demo-pq8g7.ondigitalocean.app", "localhost", "demo.deshran.tech"],
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
