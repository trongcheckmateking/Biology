import { createStudio } from "../src/features/encyclopedia/studio.js";
import { exhibits } from "../src/features/encyclopedia/data.js";
import { highlights } from "../src/features/encyclopedia/highlights.js";
export const studio = createStudio();
export const ids = Object.keys(exhibits);
export { highlights };
