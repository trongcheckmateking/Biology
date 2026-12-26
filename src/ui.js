function icon(target, name, text = target.textContent.trim(), after = false) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [key, value] of Object.entries({
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.7,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": true,
  }))
    svg.setAttribute(key, value);
  svg.innerHTML = lucidePaths[name];
  target.classList.add("iconLabel");
  target.replaceChildren(
    ...(text ? (after ? [text, svg] : [svg, text]) : [svg]),
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => icon(el, el.dataset.icon));
let turning = null;
function stopView() {
  cancelAnimationFrame(turning);
  turning = null;
}
function turnTo(obj, x, y, draw) {
  stopView();
  const start = performance.now(),
    from = obj.quaternion.clone();
  const to = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    obj.rotation.set(x, y, 0);
    draw();
    return;
  }
  function step(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 360));
    obj.quaternion.slerpQuaternions(from, to, t * t * (3 - 2 * t));
    if (t < 1) turning = requestAnimationFrame(step);
    else {
      obj.rotation.set(x, y, 0);
      turning = null;
    }
    draw();
  }
  turning = requestAnimationFrame(step);
}
function lightScene(scene) {
  const T = THREE;
  scene.add(new T.HemisphereLight(0xfff5ed, 0xb59fb0, 1.07));
  for (const [x, y, z, color, power] of [
    [-3, 5, 4, 0xfff0df, 2.1],
    [3, 1, -3, 0xe1edff, 2.42],
    [4, 0, 3, 0xffecde, 0.78],
    [-3, -3, 1, 0xffb495, 0.24],
  ]) {
    const key = new T.DirectionalLight(color, power);
    key.position.set(x, y, z);
    scene.add(key);
  }
}
