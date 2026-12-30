import * as T from "three";
import { signals } from "./body-state.js";
import { stateNotes, validState } from "./body-notes.js";

export function bodyGuide(ctx, refresh, playback) {
  const { $ } = ctx;
  const panel = $("bodyLab"),
    modes = [...$("bodyModes").children];
  const traces = panel.querySelectorAll("polyline");
  const cursor = panel.querySelector("line");
  const cut = $("bodyCut");
  let scenario, chestZoom;
  function chart() {
    for (const [index, key] of ["beat", "breath"].entries()) {
      const state = {};
      const values = Array.from({ length: 481 }, (_, i) => {
        const sample = signals(scenario.state, i / 480, state);
        return i + "," + (38 + index * 44 - 30 * sample[key]).toFixed(2);
      });
      traces[index].setAttribute("points", values.join(" "));
    }
    for (const button of modes)
      button.setAttribute(
        "aria-pressed",
        button.dataset.state === scenario.state,
      );
    $("bodyNote").textContent = stateNotes[scenario.state];
    cut.setAttribute("aria-pressed", scenario.window);
  }
  function apply() {
    playback.refresh();
    refresh();
  }
  for (const button of modes) {
    button.onclick = () => {
      if (button.dataset.state === scenario.state) return;
      const refit =
        scenario.state === "sleep" || button.dataset.state === "sleep";
      const close = ctx.camera.zoom === chestZoom;
      scenario.state = button.dataset.state;
      if (refit && !close) ctx.home();
      chart();
      apply();
      if (close) focusChest();
    };
  }
  cut.onclick = () => {
    scenario.window = !scenario.window;
    cut.setAttribute("aria-pressed", scenario.window);
    apply();
  };
  $("bodyFit").onclick = ctx.home;
  function focusChest() {
    const { root } = ctx.sheets.model;
    ctx.home();
    // Centre the chest in world coordinates in both standing and supine poses.
    const target = root
      .getObjectByName("heart")
      .localToWorld(new T.Vector3(0, 0.423, 0.02));
    ctx.pivot.position.copy(target).negate();
    ctx.camera.zoom = Math.min(
      4.3,
      ctx.camera.right / 0.58,
      ctx.camera.top / 0.62,
    );
    chestZoom = ctx.camera.zoom;
    ctx.camera.updateProjectionMatrix();
    ctx.draw();
  }
  $("bodyChest").onclick = focusChest;
  return {
    enter(id, options, pending) {
      panel.hidden = id !== "body";
      if (panel.hidden) return;
      chestZoom = undefined;
      scenario = options;
      scenario.state = validState(pending?.state);
      scenario.window = pending?.window ?? true;
      chart();
      cursor.setAttribute("transform", "translate(0 0)");
    },
    update(t) {
      if (!panel.hidden)
        cursor.setAttribute("transform", "translate(" + 480 * t + " 0)");
    },
  };
}
