import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { getRequestListener } from "@hono/node-server";
import { local } from "./server/local.ts";
import app from "./server/app.ts";
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: "local-veyra",
      async configureServer(server) {
        const env = await local(
          loadEnv("development", process.cwd(), "").OLLAMA_MODEL,
        );
        server.httpServer?.once("close", () => env.local?.close());
        const handler = getRequestListener((req) => app.fetch(req, env));
        server.middlewares.use((req, res, next) =>
          req.url?.startsWith("/api/") ? handler(req, res) : next(),
        );
      },
    },
  ],
  server: {
    host: "127.0.0.1",
    fs: {
      deny: [
        "**/.local/**",
        "**/.env*",
        "**/.dev.vars*",
        "**/.git/**",
        "**/*.{crt,pem}",
      ],
    },
  },
});
