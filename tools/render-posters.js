import { createStudio } from "../src/encyclopedia/studio.js";
import { exhibits } from "../src/encyclopedia/exhibits.js";
import { highlights } from "../src/encyclopedia/highlights.js";
export const studio = createStudio();
export const ids = Object.keys(exhibits);
export { highlights };
