import { exhibits } from "./exhibits.js";
import { buildExhibit } from "./models.js";
import * as THREE from "three";
// A single demand-driven renderer is reused when switching topics.
export function createStudio() {
  const T = THREE,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  camera.position.z = 22;
  const light = (color, intensity, x, y, z) => {
    const source = new T.DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  };
  scene.add(new T.HemisphereLight(0xfffdf8, 0xf2e8e2, 1.58));
  light(0xffefd5, 2.08, -3, 6, 4);
  light(0xd9f9ff, 1.56, 2, 2, -4);
  light(0xffffff, 0.69, 6, -2, 1);
  const muted = new T.Color(0xb8c6be);
  let model,
    palettes,
    base,
    home,
    zoom,
    frame,
    host,
    alone = false;
  const ray = new T.Raycaster(),
    pointers = new Map();
  const draw = () => {
    if (!model) return;
    const aspect = canvas.width / canvas.height;
    const h = (Math.max(base.y, base.x / aspect) * 0.57) / zoom;
    camera.left = -h * aspect;
    camera.right = h * aspect;
    camera.top = h;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
  }
  function resize(w, h, ratio = 1) {
    renderer.setSize(
      Math.max(1, Math.round(w * ratio)),
      Math.max(1, Math.round(h * ratio)),
      false,
    );
    draw();
  }
  const observer = new ResizeObserver(() => {
    if (host)
      resize(
        host.clientWidth,
        host.clientHeight,
        Math.min(1.75, devicePixelRatio),
      );
  });
  function clear() {
    observer.disconnect();
    host = null;
    choose = null;
    palettes = null;
    canvas.remove();
    pointers.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    if (!model) return;
    const resources = new Set();
    model.traverse((o) => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) o.dispose();
      resources.add(o.geometry);
      resources.add(o.material);
    });
    resources.forEach((r) => r.dispose());
    scene.remove(model);
    model = null;
    renderer.renderLists.dispose();
  }
  function load(id) {
    clear();
    alone = false;
    zoom = 1;
    model = buildExhibit(id);
    palettes = model.children.map((group) => {
      const colors = new Map();
      for (const { material } of group.children)
        if (!colors.has(material)) colors.set(material, material.color.clone());
      return colors;
    });
    home = model.rotation.clone();
    base = new T.Box3().setFromObject(model, true).getSize(new T.Vector3());
    scene.add(model);
  }
  function show(index, solo) {
    alone = solo && index >= 0;
    model.children.forEach((group, i) => {
      group.visible = !alone || i === index;
      for (const [material, color] of palettes[i]) {
        material.color.copy(color);
        if (index >= 0 && !alone && i !== index)
          material.color.lerp(muted, 0.83);
      }
    });
    schedule();
  }
  function magnify(f) {
    zoom = Math.min(3, Math.max(0.48, zoom * f));
    schedule();
  }
  function reset() {
    zoom = 1;
    model.rotation.copy(home);
    show(-1, false);
  }
  function rotate(dx, dy) {
    model.rotation.y += dx;
    model.rotation.x += dy;
    schedule();
  }
  const distance = (a, b) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  let origin, moved, choose;
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    origin = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, origin);
    moved = pointers.size > 1;
  };
  canvas.onpointermove = (e) => {
    const old = pointers.get(e.pointerId);
    if (!old || !model) return;
    const p = { x: e.clientX, y: e.clientY };
    if (!moved && distance(origin, p) < 5) return;
    moved = true;
    const other = [...pointers.entries()].find(
      ([id]) => id !== e.pointerId,
    )?.[1];
    pointers.set(e.pointerId, p);
    if (other) magnify(distance(p, other) / distance(old, other));
    else rotate((p.x - old.x) * 0.012, (p.y - old.y) * 0.012);
  };
  canvas.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId) || moved || !model) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(
      model.children.filter((g) => g.visible),
      true,
    )[0];
    if (hit) choose(hit.object.parent.userData.part);
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) =>
    pointers.delete(e.pointerId);
  canvas.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      magnify(Math.exp(-0.004 * e.deltaY));
    }
  };
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case "ArrowUp":
        rotate(0, -0.22);
        break;
      case "ArrowDown":
        rotate(0, 0.22);
        break;
      case "ArrowLeft":
        rotate(-0.22, 0);
        break;
      case "ArrowRight":
        rotate(0.22, 0);
        break;
      case "+":
      case "=":
        magnify(1.2);
        break;
      case "-":
        magnify(0.84);
        break;
      case "Home":
        choose(-1);
        reset();
        break;
      default:
        return;
    }
    e.preventDefault();
  };
  canvas.tabIndex = 0;
  function mount(el, id, callback) {
    load(id);
    host = el;
    choose = callback;
    canvas.setAttribute(
      "aria-label",
      exhibits[id].title +
        ". Dùng phím mũi tên để xoay, cộng trừ để thu phóng.",
    );
    host.append(canvas);
    observer.observe(host);
    resize(el.clientWidth, el.clientHeight, Math.min(1.75, devicePixelRatio));
  }
  // Render printable, local previews with the exact same camera and geometry.
  function poster(id, small = false) {
    load(id);
    resize(small ? 288 : 960, small ? 162 : 540);
    return canvas.toDataURL("image/webp", small ? 0.72 : 0.91);
  }
  return { mount, clear, show, reset, magnify, rotate, poster };
}
