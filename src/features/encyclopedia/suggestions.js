import { portableAsset } from "../../core/portable.ts";
import { shortNames } from "./directory.js";

const ids = ["tim", "contrung", "quang", "gene", "nam", "bien"];
const artwork =
  import.meta.env.MODE === "portable"
    ? portableAsset("plates")
    : new URL("plates.avif", document.baseURI).href;
let offset = 0;
export function featured(byId) {
  return `<section class="picks" aria-labelledby="pickTitle" style="--plates:url('${artwork}')">
    <div class="picksHead"><h2 id="pickTitle">Gợi ý khám phá</h2>
      <button id="nextPicks" type="button" data-icon="refresh">Đổi gợi ý</button>
    </div>
    <div class="pickGrid" aria-live="polite">${cards(byId)}</div>
    </section>`;
}
function cards(byId) {
  return Array.from({ length: 4 }, (_, i) => {
    const n = (i + offset) % ids.length;
    const t = byId[ids[n]];
    return `<div class="pick">
      <a href="#t/${t.id}">
        <span class="plate" style="--x:${(n % 3) * 50}%;--y:${n < 3 ? 0 : 100}%" aria-hidden="true"></span>
        <div><small>${shortNames[t.g]}</small><strong>${t.title}</strong></div>
      </a>
      <button type="button" data-save="${t.id}"></button>
    </div>`;
  }).join("");
}
export function cycle(page, byId) {
  offset = (offset + 2) % ids.length;
  page.querySelector(".pickGrid").innerHTML = cards(byId);
}
