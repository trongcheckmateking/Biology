import { icon } from "../../ui/icons.js";
import { highlights } from "./highlights.js";
import { portableAsset } from "../../core/portable.ts";
// The catalogue stays usable on devices without a WebGL context.
function createGallery({ groups, allTopics, arrow, byId }) {
  const poster = (id) =>
    import.meta.env.MODE === "portable"
      ? portableAsset(id)
      : "previews/" + id + ".webp";
  const cube =
    '<svg width="19" height="19" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/></svg>';
  const swatches = [
    "#e7efe1",
    "#f3eadb",
    "#f4e6dd",
    "#e1eeee",
    "#e5efeb",
    "#ece8f2",
    "#f4ebd9",
    "#e4eff1",
    "#e4edf1",
    "#e9eee0",
  ];
  function card({ id, g, title }, small = false) {
    return (
      '<a class="exCard" href="#t/' +
      id +
      '"><div style="--dye:' +
      swatches[g] +
      '"><img width="960" height="540" loading="lazy" src="' +
      (small === true && import.meta.env.MODE !== "portable"
        ? "previews/small/" + id + ".webp"
        : poster(id)) +
      '" alt=""/></div><span>' +
      title +
      "</span><strong>" +
      byId[id].exhibit.title +
      "</strong></a>"
    );
  }
  function strip() {
    return (
      '<section class="exRow"><div class="exTop"><h2>Khám phá 3D</h2><a href="#3d">Xem cả ' +
      allTopics.length +
      " mô hình " +
      arrow +
      '</a></div><div class="exStrip">' +
      highlights.map((id) => card(byId[id], true)).join("") +
      "</div></section>"
    );
  }
  function collection(q) {
    const domain = /^\d+$/.test(q) && groups[q] ? +q : null;
    const topics = allTopics.filter((t) => domain === null || t.g === domain);
    const options = groups.map(
      (g, i) =>
        '<option value="' +
        i +
        '" ' +
        (i === domain ? "selected" : "") +
        ">" +
        g.name +
        "</option>",
    );
    return `<section class="museum">
     <div class="galleryTop">
      <div><h1>Bộ sưu tập 3D</h1><p>Chọn một mẫu để xoay, tách từng phần và đọc thêm về cấu trúc đang quan sát.</p></div>
      <a class="surprise" data-icon="shuffle" href="#t/${topics[Math.floor(Math.random() * topics.length)].id}">Ngẫu nhiên</a>
     </div>
     ${domain === null || domain === byId.tim.g || domain === byId.vandong.g ? '<a class="motionEntry" href="atlas.html?sheet=body"><span data-icon="activity"></span>Mô phỏng toàn thân ' + arrow + "</a>" : ""}
     <div class="galleryTools">
       <label><span data-icon="layers"></span><select id="galleryDomain" aria-label="Nhóm lĩnh vực"><option value="">Tất cả lĩnh vực</option>${options.join("")}</select></label>
       <strong role="status">${cube} ${topics.length}</strong>
     </div>
     <div class="exGrid">${topics.map(card).join("")}</div>
    </section>`;
  }
  function panel(t) {
    const e = t.exhibit;
    return `<figure class="exFrame" data-scene="${t.id}" style="--dye:${swatches[t.g]}">
   <div class="exTop"><h2>${e.title}</h2><a class="exAll" href="#3d">${cube} Bộ sưu tập</a></div>
   <div class="exStage">
    <img width="960" height="540" src="${poster(t.id)}" alt="${e.title}. Hình minh họa gồm ${e.parts.map((p) => p[0].toLowerCase()).join(", ")}."/>
    <div class="exCanvas"></div>
    <button class="expandScene" aria-label="Phóng rộng mô hình" title="Phóng rộng mô hình" hidden></button>
    <button class="exOpen" type="button">${cube} Mở mô hình 3D</button>
    <div class="exControls" hidden>
     <button type="button" data-op="out" aria-label="Thu nhỏ">−</button>
     <button type="button" data-op="in" aria-label="Phóng to">+</button>
     <button type="button" data-op="home" aria-label="Góc nhìn ban đầu" title="Góc nhìn ban đầu">↺</button>
     <button type="button" data-op="solo" aria-pressed="false" disabled>Tách riêng</button>
    </div>
   </div>
   <figcaption>Minh họa giản lược, không theo tỉ lệ. <span class="exHint" role="status">Chọn một phần để đọc giải thích.</span></figcaption>
   <div class="exParts">${e.parts.map(([name], i) => '<button type="button" data-part="' + i + '" aria-pressed="false">' + name + "</button>").join("")}</div>
   <div class="exText" aria-live="polite"></div>
   </figure>`;
  }
  let studio, closeViewer;
  function expand(frame, button) {
    const dialog = document.createElement("dialog");
    dialog.className = "sceneDialog";
    dialog.setAttribute("aria-label", frame.querySelector("h2").textContent);
    const home = frame.parentNode;
    const moveBack = () => {
      if (closeViewer !== moveBack) return;
      closeViewer = null;
      dialog.close();
      home.append(frame);
      dialog.remove();
      setExpand(button, false);
      button.focus({ preventScroll: true });
    };
    closeViewer = moveBack;
    setExpand(button, true);
    document.body.append(dialog);
    dialog.append(frame);
    dialog.onclose = moveBack;
    dialog.onclick = (e) => {
      if (e.target === dialog || e.target.closest("a")) moveBack();
    };
    dialog.showModal();
    button.focus({ preventScroll: true });
  }
  function setExpand(button, open) {
    button.title = open ? "Thu gọn mô hình" : "Phóng rộng mô hình";
    button.setAttribute("aria-label", button.title);
    icon(button, open ? "minimize-2" : "maximize-2", "");
  }
  let attempts = 0;
  async function preload() {
    if (import.meta.env.MODE === "portable") return import("./interactive.js");
    // A failed module request may be cached by the browser. Use a fresh URL on retry.
    const asset = import.meta.env.DEV
      ? "/src/features/encyclopedia/interactive.js"
      : "assets/exhibit.js";
    const url = new URL(asset, document.baseURI);
    if (attempts) url.searchParams.set("retry", String(attempts));
    try {
      return await import(/* @vite-ignore */ url.href);
    } catch (error) {
      attempts++;
      throw error;
    }
  }
  function bind(frame, t, initial) {
    const e = t.exhibit,
      expandButton = frame.querySelector(".expandScene"),
      btn = frame.querySelector(".exOpen"),
      holder = frame.querySelector(".exCanvas"),
      controls = frame.querySelector(".exControls"),
      solo = frame.querySelector('[data-op="solo"]'),
      hint = frame.querySelector(".exHint"),
      tabs = [...frame.querySelectorAll("[data-part]")],
      detail = frame.querySelector(".exText");
    let index = -1,
      alone = false,
      active = false;
    let suggested = [];
    frame.addEventListener("followsection", ({ detail }) => {
      suggested = detail;
      tabs.forEach((tab, i) =>
        tab.classList.toggle("forSection", detail.includes(i)),
      );
      if (active && index < 0)
        studio.show(suggested.length === 1 ? suggested[0] : -1, false);
    });
    function pick(i) {
      index = i;
      if (i < 0) alone = false;
      tabs.forEach((tab, j) => tab.setAttribute("aria-pressed", i === j));
      solo.disabled = i < 0;
      solo.setAttribute("aria-pressed", alone);
      solo.textContent = alone ? "Ghép lại" : "Tách riêng";
      if (i >= 0) frame.dispatchEvent(new Event("manualmodel"));
      if (active)
        studio.show(i < 0 && suggested.length === 1 ? suggested[0] : i, alone);
      const [name, n, desc] = e.parts[i] ?? [];
      detail.innerHTML =
        i < 0
          ? ""
          : "<p><strong>" +
            name +
            "</strong> · <span>" +
            desc +
            '</span></p><a class="textlink" href="#t/' +
            t.id +
            "/" +
            n +
            '"><span>Đọc và xem nguồn</span> · <span>' +
            t.notes[n][0] +
            "</span> ↓</a>";
    }
    tabs.forEach((tab, i) => (tab.onclick = () => pick(i === index ? -1 : i)));
    if (/^[0-2]$/.test(initial)) pick(+initial);
    btn.onclick = async () => {
      frame.dispatchEvent(new Event("manualmodel"));
      btn.disabled = true;
      btn.textContent = "Đang tải…";
      try {
        const { createStudio } = await preload();
        if (!frame.isConnected) return;
        studio ??= createStudio();
        studio.mount(holder, t.id, pick);
        active = true;
        frame.classList.add("interactive");
        controls.hidden = false;
        expandButton.hidden = false;
        setExpand(expandButton, false);
        expandButton.onclick = () =>
          closeViewer ? closeViewer() : expand(frame, expandButton);
        btn.hidden = true;
        hint.textContent =
          "Kéo để xoay, chụm để thu phóng. Dùng hai ngón hoặc Shift và kéo để di chuyển.";
        pick(index);
        holder.querySelector("canvas").focus({ preventScroll: true });
      } catch {
        if (!frame.isConnected) return;
        studio?.clear();
        studio = null;
        active = false;
        controls.hidden = true;
        frame.classList.remove("interactive");
        btn.disabled = false;
        btn.hidden = false;
        btn.textContent = "Thử lại 3D";
        hint.textContent =
          "Chưa mở được 3D. Kiểm tra mạng và WebGL. Bạn vẫn có thể đọc các phần bên dưới.";
      }
    };
    controls.onclick = (event) => {
      const op = event.target.dataset.op;
      if (op === "home") {
        pick(-1);
        studio.reset();
      }
      if (op === "solo") {
        alone = !alone;
        pick(index);
      }
      if (op === "out" || op === "in")
        studio.magnify(op === "out" ? 1 / 1.22 : 1.22);
    };
  }
  return {
    card,
    strip,
    collection,
    panel,
    bind,
    clear: () => {
      closeViewer?.();
      studio?.clear();
    },
  };
}

export { createGallery };
