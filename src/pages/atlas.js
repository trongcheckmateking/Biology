import "../core/offline.ts";
import "../ui/icons.js";
import "../features/atlas/walls.js";
import "../features/atlas/organs.js";
import "../features/atlas/microanatomy.js";
import { WebGLRenderer } from "three";
import { mountAtlas } from "../features/atlas/app.js";
import { mountTextAtlas } from "../features/atlas/text.js";
import { installLanguages } from "../core/language.ts";
const portable = import.meta.env.MODE === "portable";
const params = new URLSearchParams(
  portable ? frameElement.dataset.search : location.search,
);
const reading = params.get("read") === "1";
function renderer() {
  if (reading || !window.DecompressionStream) return;
  const canvas = document.querySelector("canvas");
  try {
    const options = { alpha: true, antialias: true };
    const context =
      canvas.getContext("webgl2", options) ??
      canvas.getContext("webgl", options);
    if (context) return new WebGLRenderer({ canvas, context, ...options });
  } catch {
    // The driver can reject a context even when WebGL is enabled.
  }
}
const view = renderer();
if (view) mountAtlas(view);
else mountTextAtlas(params, reading);
installLanguages();
