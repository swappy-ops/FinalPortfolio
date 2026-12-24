import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { piny } from "@pinegrow/piny/vite";
import { resolve } from "node:path";

// Feega's feega-source-map plugin injects data-feega-src attributes in load(),
// which Piny's transform rejects as STALE_TRANSFORM (HTTP 500 on JSX modules).
// Keep Piny active for normal dev and Piny runs, and disable it only when it
// runs inside Feega's own Vite server.
function pinyForThisServer(): Plugin {
  const plugin = piny();
  const baseApply = plugin.apply;
  plugin.apply = (config, env) => {
    const hasFeega = (config.plugins ?? []).flat(Infinity).some((p) =>
      Boolean(p && typeof p === "object" && "name" in p && (p as { name?: string }).name === "feega-source-map"),
    );
    if (hasFeega) return false;
    if (typeof baseApply === "function") return baseApply(config, env);
    if (!baseApply) return true;
    if (baseApply === "serve" || baseApply === "build") return baseApply === env.command;
    return true;
  };
  return plugin;
}

export default defineConfig({
  // "/FinalPortfolio/" for the GitHub Pages build (CI sets VITE_BASE);
  // "/" locally and on root deployments (Vercel/Netlify).
  base: process.env.VITE_BASE ?? "/",
  plugins: [pinyForThisServer(), react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html"),
      },
    },
  },
});
