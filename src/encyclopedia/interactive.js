import { buildExhibit } from "./models.js";
import * as THREE from "three";
export { createStudio } from "./studio.js";
if (import.meta.env.MODE === "test")
  Object.defineProperties((window.__test ??= {}), {
    THREE: { get: () => THREE },
    buildExhibit: { get: () => buildExhibit },
  });
