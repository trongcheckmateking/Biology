import { createMarker } from "./marker.js";
import * as T from "three";
import { bindViewer } from "./viewer.js";
import { layerIndex } from "./layer-link.js";
import { atlas } from "./atlas.js";
import { specimens } from "./specimens.js";
import { turnTo, stopView } from "../../ui/ui.js";
import { initTutor } from "../tutor/index.ts";
import { initHerbs } from "../herbs/index.ts";
import { attachGestures, offsetAtPointer } from "../../ui/gestures.js";
import profiles from "../../../content/herbs/profiles.json";
import lessons from "../../../content/courses/lessons.json";
import regions from "../../../content/atlas/regions.json";
import data from "../../../content/atlas/catalog.json";
const { herbs } = profiles,
  { courses } = lessons,
  { regionNotes } = regions,
  { catalog, topics } = data;
export function bindControls(
  ctx,
  { breathing, explore, discover, motion, zoom },
) {
  const {
    canvas,
    pivot,
    draw,
    body,
    camera,
    home,
    keys,
    choose,
    closeMenu,
    study,
    sheets,
    $,
    update,
    isolate,
  } = ctx;
  bindViewer(ctx);
  const labelHit = createMarker(ctx);
  const ray = new T.Raycaster();
  $("plus").onclick = () => zoom(1.3);
  $("minus").onclick = () => zoom(1 / 1.3);
  $("flip").onclick = () => {
    $("view").value = "custom";
    turnTo(pivot, pivot.rotation.x, pivot.rotation.y + Math.PI, draw);
  };
  // Reset the camera only. Keep the selected structure, cut and motion phase.
  $("recenter").onclick = () => {
    home();
    if (ctx.solo && ctx.meshes[ctx.key]) ctx.fitOrgan();
  };
  $("reset").onclick = () => {
    if (ctx.mode === 1 || ctx.mode === 4) return home();
    motion.show(null);
    ctx.resume = false;
    ctx.level = 0;
    ctx.solo = false;
    ctx.visible = [false, false, false, false, true];
    explore.reset();
    ctx.key = "heart";
    home();
    update();
  };
  $("layersToggle").onclick = () => {
    const btn = $("layersToggle");
    btn.setAttribute(
      "aria-expanded",
      btn.getAttribute("aria-expanded") !== "true",
    );
  };
  const narrow = matchMedia("(max-width:1050px)");
  function reflectMenu() {
    const open = narrow.matches === document.body.classList.contains("fold");
    $("menu").setAttribute("aria-expanded", String(open));
  }
  $("shade").onclick = $("closeSidebar").onclick = () => {
    closeMenu();
    $("menu").focus({ preventScroll: true });
  };
  $("menu").onclick = () => {
    document.body.classList.toggle("fold");
    reflectMenu();
    if (narrow.matches && document.body.classList.contains("fold")) {
      $("sidebar")
        .querySelector(".current, [aria-current]")
        ?.scrollIntoView({ block: "nearest" });
      $("closeSidebar").focus({ preventScroll: true });
    }
  };
  narrow.addEventListener("change", () => {
    document.body.classList.remove("fold");
    reflectMenu();
  });
  reflectMenu();
  document.addEventListener("keydown", (e) => {
    if (!narrow.matches || !document.body.classList.contains("fold")) return;
    if (e.key === "Escape") closeMenu();
    if (e.key !== "Tab") return;
    const links = Array.from(
      $("sidebar").querySelectorAll("a,button,select,summary"),
    ).filter((el) => el.getClientRects().length && !el.disabled);
    const first = links[0],
      last = links.at(-1);
    if (
      e.shiftKey
        ? document.activeElement === first
        : document.activeElement === last
    ) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });
  document.querySelector("main").addEventListener("click", (e) => {
    if (!e.target.closest("#menu")) closeMenu();
  });
  $("save").onclick = () =>
    downloadText("BioRoots.txt", document.querySelector("textarea").value);
  function downloadText(filename, text) {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  attachGestures(canvas, {
    reset: () => $(ctx.mode === 0 ? "recenter" : "reset").click(),
    rotate(x, y) {
      stopView();
      $("view").value = "custom";
      pivot.rotation.y += x * 0.011;
      pivot.rotation.x += y * 0.009;
      draw();
    },
    transform(factor, dx, dy, x, y) {
      const old = camera.zoom;
      if (factor !== 1) zoom(factor);
      offsetAtPointer(
        canvas,
        pivot.position,
        (2 * camera.top) / camera.zoom / canvas.clientHeight,
        camera.zoom / old,
        dx,
        dy,
        x,
        y,
      );
      draw();
    },
    tap(e, twice) {
      if (!$("loading").hidden) return;
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - b.left)) / b.width - 1,
          y: 1 - (2 * (e.clientY - b.top)) / b.height,
        },
        camera,
      );
      if (ctx.mode === 4) return sheets.pick(ray, twice);
      if (ctx.mode === 1) {
        const hits = ray
          .intersectObject(study.model, true)
          .filter((h) => h.object.visible);
        const part =
          hits.find((h) => !h.object.material.transparent) || hits[0];
        if (part) {
          study.selectPart(part.object.userData.index);
          if (twice) study.togglePart(part.object.userData.index);
        } else if (twice) home();
        return;
      }
      if (!body.visible || explore.testing) return;
      const hit = ray
        .intersectObjects(
          breathing.active
            ? [ctx.meshes.lung]
            : body.children.filter((m) => m.visible && !m.material.transparent),
        )
        .find(explore.pickable);
      if (hit) {
        const region = atlas.regionAt(hit);
        explore.pick(hit.object.name, region);
        if (!twice) labelHit(e, region);
        if (twice) {
          ctx.key = hit.object.name;
          ctx.mode = 0;
          ctx.resume = false;
          return explore.drillDown();
        }
        if (ctx.mode === 0 && hit.object.name === ctx.key)
          return explore.apply();
        ctx.resume = false;
        ctx.level = 0;
        ctx.key = hit.object.name;
        if (ctx.mode > 1) ctx.mode = 0;
        update();
      } else if (twice) {
        if (ctx.solo) isolate();
        else home();
      }
    },
  });
  topics.forEach((title, i) => {
    const group = document.createElement("optgroup");
    group.label = title;
    for (const k of keys) {
      if (catalog[k][0] === i) group.append(new Option(catalog[k][1], k));
    }
    if (group.childElementCount) $("pick").append(group);
  });
  $("pick").onchange = (e) => choose(e.target.value, true);

  function connectTool(trigger, id, init) {
    let ready = false;
    $(trigger).onclick = () => {
      if (!ready) {
        init(ctx);
        ready = true;
      }
      closeMenu();
      motion.pause();
      study.stop();
      sheets.pause();
      $(id).showModal();
    };
  }

  connectTool("openHerbs", "herbDialog", initHerbs);
  connectTool("openTutor", "tutor", initTutor);

  // Accept only known atlas identifiers. A deep link can skip downloading a
  // second mesh and still uses the same loader and history as the atlas controls.
  function openAtlas(params) {
    const organ = params.get("organ");
    const region = params.get("region");
    const part = params.get("part");
    if (keys.includes(organ)) {
      if (params.get("body") === "1") return choose(organ);
      const area = Object.hasOwn(regionNotes[organ] ?? {}, region)
        ? region
        : undefined;
      const inside = !area && params.get("inside") === "1";
      choose(organ, true, area, inside);
      if (!inside && organ === "lung" && !area && params.get("breath") === "1")
        breathing.enable();
      return;
    }
    const sheet = specimens.get(params.get("sheet"));
    if (sheet) {
      const layer = layerIndex(params.get("layer"), sheet.layers.length);
      return sheets.open(sheet.id, {
        detail: layer === undefined && params.get("detail") === "1",
        layer,
        state: params.get("state"),
        highlight: layer !== undefined && sheet.id !== "body",
      });
    }
    if (part && /^\d+$/.test(part) && Number(part) < courses.length) {
      const view = Number(params.get("view"));
      return study.openCourse(Number(part), [1, 2].includes(view) ? view : 0);
    }
    if (params.has("body")) return $("reset").click();
    discover.start();
    if (params.has("herb")) {
      $("openHerbs").click();
      const herb = params.get("herb");
      $("herbQuery").value = herbs.find((h) => h.slug === herb)?.name ?? herb;
      $("herbQuery").oninput();
    }
  }
  openAtlas(
    new URLSearchParams(
      import.meta.env.MODE === "portable"
        ? frameElement.dataset.search
        : location.search,
    ),
  );
  document.addEventListener("bioroots-hide", () => {
    motion.pause();
    study.stop();
    sheets.pause();
  });
  document.addEventListener("bioroots-visit", (e) => {
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    ctx.mode = 0;
    openAtlas(new URLSearchParams(e.detail));
  });
}
