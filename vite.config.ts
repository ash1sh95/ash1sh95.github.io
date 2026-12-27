import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rollupOptions: {
      input: [
        "index",
        "projects",
        "about",
        "lab",
        "platform",
        "evaluation",
        "stagefit-story",
      ].map((name) => name + ".html"),
    },
  },
});
