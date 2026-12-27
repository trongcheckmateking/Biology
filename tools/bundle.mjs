import { headings } from "./headings.mjs";
// Compile each offline document independently. Rollup inlines lazy imports.
import { build } from "vite";
const entries = process.argv.slice(2);
const pages = {};
for (const name of entries) {
  const entry =
    name === "posters"
      ? "tools/render-posters.js"
      : "src/pages/" + name + ".js";
  const result = await build({
    configFile: false,
    plugins: [headings],
    mode: "portable",
    logLevel: "error",
    publicDir: false,
    build: {
      target: "es2022",
      write: false,
      lib: { entry, formats: ["iife"], name: "BioRootsOffline" },
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  });
  pages[name] = result[0].output.find((file) => file.type === "chunk").code;
}
process.stdout.write(JSON.stringify(pages));
