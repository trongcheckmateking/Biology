import { portrait } from "../../ui/portraits.js";
import { $, label, dates } from "./family-elements.js";
// Generation order is independent of import order. Align shorter branches
// with their children, then keep co-parents together where possible.
function familyLayout({ byId, children, depth }) {
  const levels = new Map(depth);
  const rows = Array.from({ length: Math.max(0, ...depth.values()) }, () => []);
  for (const id of [...byId.keys()].sort(
    (a, b) => depth.get(b) - depth.get(a),
  )) {
    const next = children.get(id);
    if (next.length)
      levels.set(id, Math.min(...next.map((n) => levels.get(n))) - 1);
  }
  for (const p of byId.values()) {
    if (!p.parents.length && !children.get(p.id).length && p.partner)
      levels.set(p.id, levels.get(p.partner));
    rows[levels.get(p.id) - 1].push(p);
  }
  const w = 166,
    h = 176,
    width = Math.max(1, ...rows.map((r) => r.length)) * w,
    height = rows.length * h;
  const points = new Map();
  rows.forEach((row, i) => {
    function middle(p) {
      const xs = p.parents.map((id) => points.get(id).x);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : Infinity;
    }
    row.sort(
      (a, b) =>
        middle(a) - middle(b) ||
        (a.year ?? 9999) - (b.year ?? 9999) ||
        a.id - b.id,
    );
    const remaining = new Set(row.map((p) => p.id));
    let j = 0;
    function put(id) {
      if (!remaining.delete(id)) return;
      points.set(id, {
        x: width / 2 + (j++ - (row.length - 1) / 2) * w,
        y: h * i + h / 2,
      });
    }
    for (const p of row) {
      if (!remaining.has(p.id)) continue;
      put(p.id);
      put(p.partner);
    }
  });
  return { points, width, height };
}
function familyCanvas(select) {
  const view = $("pedigree"),
    space = $("treeSpace"),
    nodes = new Map(),
    edges = new Map();
  let layout,
    x = 0,
    y = 0,
    z = 1;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pair = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
  const touch = new Map();
  function paint(animate = false) {
    // Keep some of the chart within reach after panning.
    x = clamp(
      x,
      Math.min(view.clientWidth / 2, 82 * z) - layout.width * z,
      view.clientWidth - Math.min(view.clientWidth / 2, 82 * z),
    );
    y = clamp(
      y,
      Math.min(view.clientHeight / 2, 88 * z) - layout.height * z,
      view.clientHeight - Math.min(view.clientHeight / 2, 88 * z),
    );
    space.classList.toggle("move", animate);
    space.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    $("scale").textContent = Math.round(z * 100) + "%";
  }
  function center(id, animate = true) {
    const point = layout.points.get(id);
    if (!point) return;
    z = Math.max(z, 0.79);
    x = view.clientWidth / 2 - point.x * z;
    y = view.clientHeight / 2 - point.y * z;
    paint(animate);
  }
  function fit(animate = true) {
    if (!layout) return;
    z = Math.min(
      1.12,
      (view.clientWidth - 12) / layout.width,
      (view.clientHeight - 12) / (layout.height || 1),
    );
    x = (view.clientWidth - layout.width * z) / 2;
    y = (view.clientHeight - layout.height * z) / 2;
    paint(animate);
  }
  function zoom(
    factor,
    cx = view.clientWidth / 2,
    cy = view.clientHeight / 2,
    dx = 0,
    dy = 0,
  ) {
    const scale = clamp(z * factor, Math.min(0.15, z), 2.4);
    x = cx + dx + ((x - cx) * scale) / z;
    y = cy + dy + ((y - cy) * scale) / z;
    z = scale;
    paint();
  }
  function show(tree) {
    const { byId } = tree;
    const prev = layout;
    layout = familyLayout(tree);
    const { points, width, height } = layout;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("aria-hidden", true);
    space.replaceChildren(svg);
    nodes.clear();
    edges.clear();
    function edge(a, b, partner = false) {
      const p = points.get(a),
        q = points.get(b);
      const path = document.createElementNS(svg.namespaceURI, "path");
      const y1 = p.y + 61,
        y2 = q.y - 64,
        mid = (y1 + y2) / 2;
      const d = partner
        ? Math.abs(q.x - p.x) === 166 && p.y === q.y
          ? `M${p.x} ${p.y}H${q.x}`
          : `M${p.x} ${p.y} C${p.x} ${p.y - 115} ${q.x} ${q.y - 115} ${q.x} ${q.y}`
        : `M${p.x} ${y1} C${p.x} ${mid + 9} ${q.x} ${mid - 9} ${q.x} ${y2}`;
      path.setAttribute("d", d);
      if (partner) path.classList.add("partner");
      else path.setAttribute("pathLength", "1");
      svg.append(path);
      edges.set(pair(a, b), path);
    }
    for (const [id, p] of byId) {
      const pt = points.get(id);
      p.parents.forEach((a) => edge(a, id));
      if (p.partner && id < p.partner) edge(id, p.partner, true);
      const el = document.createElement("button");
      el.value = id;
      el.className = "node";
      el.style.left = pt.x - 69 + "px";
      el.style.top = pt.y - 64 + "px";
      el.style.setProperty(
        "--lag",
        100 * Math.min(5, tree.depth.get(id) - 1) + "ms",
      );
      el.innerHTML = portrait(p.style, id % 6);
      el.append(
        label("strong", p.name),
        label("span", dates(p) || "Thành viên " + id),
      );
      el.title = p.name + " · #" + id;
      el.onclick = () => select(id, z < 0.56);
      el.onfocus = () => {
        if (el.matches(":focus-visible")) center(id);
      };
      nodes.set(id, el);
      space.append(el);
    }
    if (!prev || prev.width !== width || prev.height !== height) fit(false);
    else paint();
  }
  function highlight(anchor, active, trail) {
    const links = new Set();
    for (let i = 1; i < trail.length; i++)
      links.add(pair(trail[i - 1], trail[i]));
    for (const [id, path] of edges) path.classList.toggle("lit", links.has(id));
    for (const [id, node] of nodes) {
      node.classList.toggle("origin", id === anchor);
      node.classList.toggle("chosen", id === active);
      node.setAttribute("aria-pressed", id === active);
    }
  }
  $("fit").onclick = () => fit();
  $("zoomOut").onclick = () => zoom(0.8);
  $("zoomIn").onclick = () => zoom(1.25);
  view.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = view.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  const distance = (a, b) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  let moved = false,
    origin;
  view.onpointerdown = (e) => {
    if (e.button !== 0 || !layout.points.size) return;
    origin = { x: e.clientX, y: e.clientY };
    touch.set(e.pointerId, origin);
    moved = touch.size > 1;
    e.target.setPointerCapture(e.pointerId);
  };
  view.onpointermove = (e) => {
    const old = touch.get(e.pointerId);
    if (!old) return;
    const p = { x: e.clientX, y: e.clientY };
    if (!moved && distance(origin, p) < 6) return;
    moved = true;
    const other = [...touch].find(([id]) => id !== e.pointerId)?.[1];
    touch.set(e.pointerId, p);
    if (other) {
      const r = view.getBoundingClientRect();
      zoom(
        distance(p, other) / distance(old, other),
        (old.x + other.x) / 2 - r.left,
        (old.y + other.y) / 2 - r.top,
        (p.x - old.x) / 2,
        (p.y - old.y) / 2,
      );
    } else {
      x += p.x - old.x;
      y += p.y - old.y;
      paint();
    }
  };
  view.onpointerup =
    view.onpointercancel =
    view.onlostpointercapture =
      (e) => touch.delete(e.pointerId);
  // Suppress a drag's follow-up click only on the chart. The empty-tree
  // button must remain usable even when the last gesture was a pinch.
  space.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail) {
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );
  view.onkeydown = (e) => {
    const offset = {
      ArrowLeft: [48, 0],
      ArrowRight: [-48, 0],
      ArrowUp: [0, 48],
      ArrowDown: [0, -48],
    }[e.key];
    if (offset) {
      x += offset[0];
      y += offset[1];
      paint(true);
    } else if (e.key === "+" || e.key === "=") zoom(1.25);
    else if (e.key === "-") zoom(0.8);
    else if (e.key === "Home") fit();
    else return;
    e.preventDefault();
  };
  new ResizeObserver(() => fit(false)).observe(view);
  return { show, highlight, center, fit };
}

export { familyCanvas };
