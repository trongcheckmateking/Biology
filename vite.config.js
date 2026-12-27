import { headings } from "./tools/headings.mjs";
import { defineConfig } from "vite";
const pages = [
  "index",
  "atlas",
  "gia-pha",
  "circulation",
  "credits",
  "giao-vien",
];
export default defineConfig({
  base: "./",
  plugins: [headings],
  build: {
    target: "es2022",
    rollupOptions: {
      preserveEntrySignatures: "exports-only",
      input: {
        ...Object.fromEntries(pages.map((name) => [name, name + ".html"])),
        exhibit: "src/features/encyclopedia/interactive.js",
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === "exhibit"
            ? "assets/exhibit.js"
            : "assets/[name]-[hash].js",
        manualChunks(id) {
          if (id.includes("node_modules/three/")) return "three";
        },
      },
    },
  },
});
