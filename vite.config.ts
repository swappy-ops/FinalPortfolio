import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  // "/FinalPortfolio/" for the GitHub Pages build (CI sets VITE_BASE);
  // "/" locally and on root deployments (Vercel/Netlify).
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: { port: 5173, host: true },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html"),
        board: resolve(process.cwd(), "archive.html"),
      },
    },
  },
});
