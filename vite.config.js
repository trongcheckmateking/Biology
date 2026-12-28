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
        article: "src/pages/article.js",
        exhibit: "src/features/encyclopedia/interactive.js",
      },
      output: {
        entryFileNames: (chunk) =>
          ["exhibit", "article"].includes(chunk.name)
            ? "assets/[name].js"
            : "assets/[name]-[hash].js",
        manualChunks(id) {
          if (id.includes("node_modules/three/")) return "three";
        },
      },
    },
  },
});
