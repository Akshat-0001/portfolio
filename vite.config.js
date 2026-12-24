import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Runs api/ask.js in `npm run dev` and `npm run preview`, the way the host runs it once deployed.
const askApi = () => ({
  name: "ask-api",
  configureServer(server) {
    serveAsk(server, () => server.ssrLoadModule("/api/ask.js"));
  },
  configurePreviewServer(server) {
    serveAsk(server, () => import("./api/ask.js"));
  },
});

function serveAsk(server, load) {
    const env = loadEnv("development", __dirname, "");
    for (const name of ["GROQ_API_KEY", "ASK_MODEL"]) if (env[name]) process.env[name] = env[name];
    server.middlewares.use("/api/ask", (req, res) => {
      let body = "";
      req.on("data", (chunk) => { body += chunk; if (body.length > 50_000) req.destroy(); });
      req.on("end", async () => {
        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (data) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(data)); };
        try {
          req.body = body ? JSON.parse(body) : {};
          await (await load()).default(req, res);
        } catch (error) {
          console.error(error);
          res.status(500).json({ error: "AI unavailable" });
        }
      });
    });
}

export default defineConfig({
  plugins: [tailwindcss(), react(), askApi()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // a function, so React's JSX runtime can't end up in the desktop-only animation chunk
          if (/node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]|commonjsHelpers/.test(id)) return "react-vendor";
          if (/node_modules[\\/](framer-motion|motion-dom|motion-utils|gsap|@react-spring)[\\/]/.test(id)) return "motion-vendor";
          if (/node_modules[\\/](lucide-react|react-icons)[\\/]/.test(id)) return "icons-vendor";
        },
      },
    },
  },
});
