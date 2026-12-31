import { createBreathing } from "./breathing.js";
import { showNavigation } from "./navigation.js";
import { createLoader, group } from "./layers.js";
import { bindControls } from "./controls.js";
import { atlasAddress, replaceAddress } from "./layer-link.js";
import { createViewport } from "./viewport.js";
import { showOrgan, buttons, shuffled } from "./panels.js";
import content2 from "../../../content/courses/lessons.json";
import content3 from "../../../content/atlas/regions.json";
import content4 from "../../../content/atlas/catalog.json";
import { evidenceByOrgan, healthGuides, reviews } from "../../ui/sources.js";

const { courses, readings } = content2;
import { specimens } from "./specimens.js";
const { regionNotes } = content3;

import { createDiscovery, curiosities } from "./discover.js";
import { createSections } from "./sections.js";
import { createExplorer } from "./explore.js";
import { createStudy } from "../learning/index.ts";
import { createPlayback } from "../../ui/playback.js";
import { physiology } from "../../ui/physiology.js";
import { lightScene, turning } from "../../ui/ui.js";
const { catalog } = content4;
import * as THREE from "three";
export function mountAtlas(renderer) {
  const $ = (id) => document.getElementById(id),
    canvas = document.querySelector("canvas"),
    T = THREE,
    keys = Object.keys(catalog),
    layers = ["Bề mặt", "Cơ", "Xương", "Mạch", "Nội tạng"];
  let mode = 0,
    key = "heart",
    level = 0,
    resume = false,
    solo = false,
    visible = [false, false, false, false, true];
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10),
    body = new T.Group(),
    pivot = new T.Group(),
    meshes = {};
  camera.position.z = 4;
  scene.add(pivot);
  pivot.add(body);
  lightScene(scene);

  const viewport = createViewport({
    renderer,
    canvas,
    camera,
    body,
    pivot,
    meshes,
    scene,
    $,
    get study() {
      return study;
    },
    get lyingDown() {
      return sheets.model?.scenario.state === "sleep";
    },
    get bounds() {
      return breathing.bounds ?? explore.bounds();
    },
    get mode() {
      return mode;
    },
    get key() {
      return key;
    },
    get solo() {
      return solo;
    },
  });
  const { draw, home, resize, fitOrgan } = viewport;
  const motion = createPlayback(
    $("cycle"),
    draw,
    () => {
      if (!solo) isolate();
    },
    (phase) => breathing.sync(phase),
  );
  const ctx = {
    set key(value) {
      key = value;
    },
    set solo(value) {
      solo = value;
    },
    set visible(value) {
      visible = value;
    },
    get study() {
      return study;
    },
    $,
    buttons,
    get mode() {
      return mode;
    },
    set mode(value) {
      mode = value;
    },
    choose,
    get breathing() {
      return breathing;
    },
    meshes,
    draw,
    body,
    canvas,
    camera,
    pivot,
    home,
    shuffled,
    get sheets() {
      return sheets;
    },
    keys,
    closeMenu,
    update,
    get key() {
      return key;
    },
    isolate,
    get solo() {
      return solo;
    },
    get visible() {
      return visible;
    },
    get resume() {
      return resume;
    },
    set resume(value) {
      resume = value;
    },
    get level() {
      return level;
    },
    set level(value) {
      level = value;
    },
  };
  const study = createStudy(ctx);
  const explore = createExplorer(ctx);
  const sheets = createSections(ctx);
  const discover = createDiscovery(ctx, explore);
  const loader = createLoader(ctx, fitOrgan);
  const breathing = createBreathing(ctx, loader, motion, explore);
  function isolate() {
    solo = true;
    document.body.classList.add("solo");
    home();
    if (meshes[key]) fitOrgan();
    update();
  }
  function choose(k, focus = false, regionName, inside = false) {
    breathing.reset();
    explore.reset(regionName, inside ? k : null);
    level = 0;
    resume = false;
    key = k;
    solo = false;
    visible = layers.map((_, i) => i === group(k));
    home();
    if (focus) isolate();
    else update();
  }
  function closeMenu() {
    if (innerWidth <= 1050 && document.body.classList.contains("fold")) {
      document.body.classList.remove("fold");
      $("menu").setAttribute("aria-expanded", "false");
      if ($("sidebar").contains(document.activeElement))
        $("menu").focus({ preventScroll: true });
    }
  }
  function update() {
    loader.invalidate();
    breathing.refresh();
    if (mode !== 2) explore.cancelDrill();
    $("loading").hidden = true;
    const { studying, sectioning, topic } = showNavigation(ctx, {
      motion,
      discover,
      explore,
      layers,
    });
    if (sheets.model) {
      if (!sectioning) {
        const params = studying ? { part: study.topic } : { organ: key };
        if (!studying && $("slice").value !== "none") params.inside = 1;
        replaceAddress(atlasAddress(params));
      }
      sheets.destroy();
      if (!sectioning && !studying) {
        home();
        if (solo && meshes[key]) fitOrgan();
      }
    }
    if (sectioning) {
      if (study.model) study.destroy();
      const missing = sheets.requiredMeshes.filter((k) => !meshes[k]);
      if (missing.length) {
        $("sections").hidden =
          $("sampleHeading").hidden =
          $("scaleNav").hidden =
            true;
        return loader.waitForLayers(missing);
      }
      sheets.enter();
      return;
    }
    if (studying) {
      resume = true;
      const missing = study.requiredMeshes.filter((k) => !meshes[k]);
      if (missing.length) {
        study.destroy();
        for (const id of ["diagram", "instruments", "study"])
          $(id).hidden = true;
        return loader.waitForLayers(missing);
      }
      study.enter();
      return;
    }
    if (study.model) {
      study.destroy();
      home();
      if (solo && meshes[key]) fitOrgan();
    }
    const missing = keys.filter(
      (k) =>
        !meshes[k] && (solo ? k === key : k === "skin" || visible[group(k)]),
    );
    $("lesson").hidden = $("explore").hidden = missing.length > 0;
    if (missing.length) $("selection").hidden = $("cutSlot").hidden = true;
    $("pick").value = key;
    if (missing.length) return loader.waitForLayers(missing);
    body.visible = true;

    for (const [k, m] of Object.entries(meshes)) {
      const glass = breathing.active && k === "lung";
      const ghost = glass || (k === "skin" && !solo && !visible[0]);
      m.visible = solo
        ? k === key || breathing.includes(k)
        : visible[group(k)] || ghost;
      // Three compiles opacity and sidedness into the shader. A previously
      // rendered opaque lung must change programs when the airways appear.
      const side = ghost ? T.FrontSide : T.DoubleSide;
      if (m.material.transparent !== ghost || m.material.side !== side) {
        m.material.transparent = ghost;
        m.material.side = side;
        m.material.needsUpdate = true;
      }
      m.material.opacity = glass ? 0.38 : ghost ? 0.215 : 1;
      m.material.depthWrite = !ghost;
      m.material.emissive.setHex(k === key && !ghost && !solo ? 0x321509 : 0);
    }
    buttons(
      "layers",
      layers,
      (i) => !solo && visible[i],
      (i) => {
        explore.reset();
        resume = false;
        level = 0;
        if (solo) {
          home();
          solo = false;
          visible.fill(false);
        }
        visible[i] = !visible[i];
        if (!visible.some(Boolean)) visible[i === 4 ? 2 : 4] = true;
        if (!visible[group(key)]) key = keys.find((k) => visible[group(k)]);
        update();
      },
    );
    explore.apply();

    showOrgan(ctx, explore, discover, topic);
    resize();
  }
  bindControls(ctx, {
    breathing,
    explore,
    discover,
    motion,
    zoom: viewport.zoom,
  });
  if (import.meta.env.MODE === "test")
    Object.defineProperties((window.__test ??= {}), {
      dirty: { get: () => viewport.dirty },
      meshes: { get: () => meshes },
      specimens: { get: () => specimens },
      evidenceByOrgan: { get: () => evidenceByOrgan },
      readings: { get: () => readings },
      healthGuides: { get: () => healthGuides },
      reviews: { get: () => reviews },
      mode: { get: () => mode },
      solo: { get: () => solo },
      curiosities: { get: () => curiosities },
      keys: { get: () => keys },
      choose: { get: () => choose },
      key: { get: () => key },
      $: { get: () => $ },
      regionNotes: { get: () => regionNotes },
      T: { get: () => T },
      physiology: { get: () => physiology },
      explore: { get: () => explore },
      renderer: { get: () => renderer },
      sheets: { get: () => sheets },
      pivot: { get: () => pivot },
      body: { get: () => body },
      study: { get: () => study },
      turning: { get: () => turning },
      courses: { get: () => courses },
      camera: { get: () => camera },
      canvas: { get: () => canvas },
      catalog: { get: () => catalog },
    });
}
