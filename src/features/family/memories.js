import { portrait } from "../personal/photo.ts";
import { normalizeText } from "../../core/normalize.ts";
import { $, button, label } from "./family-elements.js";
import "./memories.css";
export function photo(data) {
  const image = document.createElement("img");
  image.src = data;
  image.alt = "";
  image.width = 72;
  image.height = 72;
  image.className = "portrait";
  image.loading = "lazy";
  return image;
}

export function editAlbum() {
  const picker = $("familyPhoto"),
    strip = $("photoStrip"),
    save = $("storePerson");
  let photos = [],
    revision = 0;
  function draw() {
    picker.disabled = photos.length >= 3;
    strip.replaceChildren(
      ...photos.map((data, index) => {
        const tile = document.createElement("div");
        tile.append(
          photo(data),
          button("Bỏ ảnh", () => {
            photos.splice(index, 1);
            draw();
          }),
        );
        return tile;
      }),
    );
  }
  picker.onchange = async () => {
    const file = picker.files[0];
    if (!file) return;
    const token = ++revision;
    picker.value = "";
    picker.disabled = save.disabled = true;
    $("photoError").textContent = "";
    try {
      const data = await portrait(file);
      if (token === revision) photos.push(data);
    } catch (error) {
      if (token === revision) $("photoError").textContent = error.message;
    } finally {
      if (token === revision) {
        save.disabled = false;
        draw();
      }
    }
  };
  $("editor").addEventListener("close", () => {
    revision++;
    photos = [];
    strip.replaceChildren();
  });
  return {
    open(images = []) {
      revision++;
      photos = [...images];
      save.disabled = false;
      picker.closest("details").open = !!images.length;
      $("photoError").textContent = "";
      draw();
    },
    get photos() {
      return photos;
    },
  };
}
export function bindTimeline(getTree, open) {
  const modal = $("timeline"),
    list = $("events"),
    field = $("timeSearch");
  let events = [];
  function draw() {
    const q = normalizeText(field.value);
    const items = events.filter((row) => row.key.includes(q));
    list.replaceChildren();
    if (!items.length) {
      list.textContent = "Chưa có mốc thời gian phù hợp.";
      return;
    }
    for (const { year, person, kind } of items) {
      const entry = button("", () => {
        modal.close();
        open(person.id);
      });
      const name = label("bdi", person.name);
      name.translate = false;
      const details = label("span", "");
      details.append(name, label("small", kind));
      entry.append(label("strong", year ?? "—"), details);
      if (person.photos?.length) entry.append(photo(person.photos[0]));
      list.append(entry);
    }
  }
  $("showTimeline").onclick = () => {
    events = [];
    for (const p of getTree().byId.values()) {
      function add(year, kind) {
        events.push({
          year,
          person: p,
          kind,
          key: normalizeText([year, p.name, p.place].join(" ")),
        });
      }
      if (p.year) add(p.year, "Năm sinh");
      if (p.died) add(p.died, "Năm mất");
      if (!p.year && !p.died) add(null, "Chưa rõ năm");
    }
    events.sort(
      (a, b) =>
        (a.year ?? Infinity) - (b.year ?? Infinity) ||
        a.person.id - b.person.id,
    );
    field.value = "";
    draw();
    modal.showModal();
    field.focus();
  };
  field.oninput = draw;
  $("closeTimeline").onclick = () => modal.close();
  modal.onclose = () => {
    events = [];
    field.value = "";
    list.replaceChildren();
  };
}
