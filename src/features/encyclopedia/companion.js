import scenes from "../../../content/atlas/reader-scenes.json";
import { portableAsset } from "../../core/portable.ts";
import { icon } from "../../ui/icons.js";

// Entries are curated by paragraph, not inferred from adjacent anatomical names.
export function sceneURL(query) {
  return "atlas.html?" + new URLSearchParams(query);
}

export function companion(article, topic) {
  const host = article.querySelector(".readerModel");
  const exhibit = host.querySelector(".exFrame");
  const mapping = scenes[topic.id] ?? {};
  const linked = Object.keys(mapping).length > 0;
  let step = -1;
  let locked = /\/p[0-2]$/.test(location.hash);
  const panel = document.createElement("div");
  panel.className = "scenePair";
  panel.innerHTML = `<div class="pairTabs" role="group" aria-label="Hình minh họa">
    <button type="button" aria-pressed="true">Theo mục</button>
    <button type="button" aria-pressed="false">Mẫu toàn bài</button>
    </div>
    <a class="sceneLink" hidden>
      <span class="sceneName"></span>
      <img alt="" width="768" height="480"/>
      <span class="explorePair"><span>Khám phá trong Atlas 3D</span><i></i></span>
    </a>`;
  const [follow, pin] = panel.querySelectorAll("button");
  const link = panel.querySelector("a");
  const image = panel.querySelector("img");
  icon(panel.querySelector("i"), "arrow-right", "");
  if (linked) host.prepend(panel);
  function update() {
    const query = mapping[step];
    const show = !!query && !locked;
    follow.setAttribute("aria-pressed", String(!locked));
    pin.setAttribute("aria-pressed", String(locked));
    link.hidden = !show;
    exhibit.hidden = show;
    if (show) {
      const id = topic.id + "-" + step;
      link.href = sceneURL(query);
      link.querySelector(".sceneName").textContent = topic.notes[step][0];
      image.src =
        import.meta.env.MODE === "portable"
          ? portableAsset("scene-" + id)
          : "previews/atlas/" + id + ".webp";
    }
    const parts = topic.exhibit.parts.flatMap(([, n], i) =>
      n === step ? [i] : [],
    );
    exhibit.dispatchEvent(
      new CustomEvent("followsection", { detail: locked || show ? [] : parts }),
    );
  }
  follow.onclick = () => {
    locked = false;
    update();
  };
  pin.onclick = () => {
    locked = true;
    update();
  };
  exhibit.addEventListener("manualmodel", () => {
    if (!linked || locked) return;
    locked = true;
    update();
  });
  return (next) => {
    if (next !== step) {
      step = next;
      update();
    }
  };
}
