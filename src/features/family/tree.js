import { photo } from "./memories.js";
import { portrait } from "../../ui/portraits.js";
import { $, label, dates } from "./family-elements.js";
// Generation order is independent of import order. Align shorter branches
// with their children, then keep co-parents together where possible.
function familyLayout({ byId, children, depth }, compact) {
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
  const w = compact ? 121 : 166,
    h = compact ? 157 : 176,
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
  return { points, width, height, step: w };
}
function familyCanvas(select, selected) {
  const view = $("pedigree"),
    space = $("treeSpace"),
    nodes = new Map(),
    edges = new Map();
  let layout,
    x = 0,
    y = 0,
    z = 1;
  const narrow = matchMedia("(max-width: 520px)");
  const touch = new Map();
  let moved = false,
    origin,
    listed = false,
    current,
    selection;
  narrow.addEventListener("change", () => {
    if (!current) return;
    const last = selection;
    show(current);
    if (last) highlight(...last);
  });
  let shifting = false,
    drag,
    picked;
  const slots = new Map();
  function arrange(enabled) {
    shifting = enabled;
    picked = null;
    $("arrange").setAttribute("aria-pressed", String(enabled));
    $("arrangeTip").hidden = !enabled;
    view.classList.toggle("arranging", enabled);
  }
  $("arrange").onclick = () => arrange(!shifting);
  function swap(from, to) {
    const a = layout.points.get(from),
      b = layout.points.get(to);
    if (!a || !b || a.y !== b.y || from === to) return;
    slots.set(from, b.x);
    slots.set(to, a.x);
    const last = selection;
    show(current);
    if (last) highlight(...last);
  }
  const description = view.getAttribute("aria-label");
  function setList(next) {
    // Touch gestures can end without a click. Never carry drag suppression
    // or captured positions into the other view.
    touch.clear();
    moved = false;
    listed = next;
    arrange(false);
    view.classList.toggle("roster", next);
    view.setAttribute(
      "aria-label",
      next ? "Danh sách thành viên" : description,
    );
    $("listView").setAttribute("aria-pressed", next);
    $("chartView").setAttribute("aria-pressed", !next);
    $("chartTools").hidden = next;
    space.classList.remove("move");
    view.scrollTop = 0;
    if (next) {
      const node = nodes.get(selected());
      if (node && node.offsetTop + node.offsetHeight > view.clientHeight)
        center(selected());
    } else fit(false);
  }
  $("listView").onclick = () => setList(true);
  $("chartView").onclick = () => setList(false);
  function locate(id) {
    setList(false);
    center(id, false);
    view.focus({ preventScroll: true });
    view.scrollIntoView({ block: "nearest" });
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pair = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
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
    if (listed) {
      const node = nodes.get(id);
      if (node)
        view.scrollTop =
          node.offsetTop - (view.clientHeight - node.offsetHeight) / 2;
      return;
    }
    const point = layout.points.get(id);
    if (!point) return;
    z = Math.max(z, 0.79);
    x = view.clientWidth / 2 - point.x * z;
    y = view.clientHeight / 2 - point.y * z;
    paint(animate);
  }
  function fit(animate = true) {
    if (!layout || listed) return;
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
    if (current !== tree || layout?.step !== (narrow.matches ? 121 : 166)) {
      slots.clear();
      arrange(false);
    }
    current = tree;
    selection = null;
    const { byId } = tree;
    const prev = layout;
    layout = familyLayout(tree, narrow.matches);
    $("listView").disabled = !tree.byId.size;
    if (!tree.byId.size && listed) setList(false);
    const { points, width, height, step } = layout;
    for (const [id, left] of slots) points.get(id).x = left;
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
        ? Math.abs(q.x - p.x) === step && p.y === q.y
          ? `M${p.x} ${p.y}H${q.x}`
          : `M${p.x} ${p.y} C${p.x} ${p.y - 115} ${q.x} ${q.y - 115} ${q.x} ${q.y}`
        : `M${p.x} ${y1} C${p.x} ${mid + 9} ${q.x} ${mid - 9} ${q.x} ${y2}`;
      path.setAttribute("d", d);
      if (partner) path.classList.add("partner");
      else path.setAttribute("pathLength", "1");
      svg.append(path);
      edges.set(pair(a, b), path);
    }
    // Reuse the same buttons, in visual order, for both views.
    let previousY,
      generation = 0;
    for (const [id, pt] of points) {
      const p = byId.get(id);
      if (previousY !== pt.y) {
        previousY = pt.y;
        const heading = document.createElement("h3");
        heading.append(label("span", "Thế hệ"), " " + ++generation);
        space.append(heading);
      }
      p.parents.forEach((a) => edge(a, id));
      if (p.partner && id < p.partner) edge(id, p.partner, true);
      const el = document.createElement("button");
      el.value = id;
      el.className = "node";
      el.style.left = pt.x - (narrow.matches ? 52 : 69) + "px";
      el.style.top = pt.y - 64 + "px";
      el.style.setProperty(
        "--lag",
        100 * Math.min(5, tree.depth.get(id) - 1) + "ms",
      );
      if (p.photos?.length) el.append(photo(p.photos[0]));
      else el.innerHTML = portrait(p.style, id % 6);
      el.append(
        label("strong", p.name),
        label("span", dates(p) || "Thành viên " + id),
      );
      el.title = p.name + " · #" + id;
      el.onclick = () => {
        if (shifting) {
          if (picked != null) {
            swap(picked, id);
            picked = null;
          } else {
            picked = id;
            select(id);
          }
          return;
        }
        select(id, !listed && z < 0.56);
        if (listed && $("quickProfile").offsetHeight) $("quickProfile").click();
      };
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
    selection = [anchor, active, trail];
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
      if (listed || (!e.ctrlKey && !e.metaKey)) return;
      e.preventDefault();
      const r = view.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  const distance = (a, b) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  view.onpointerdown = (e) => {
    if (listed || e.button !== 0 || !layout.points.size) return;
    origin = { x: e.clientX, y: e.clientY };
    touch.set(e.pointerId, origin);
    moved = touch.size > 1;
    if (drag) {
      drag.node.classList.remove("dragging");
      drag.node.style.translate = "";
      drag = null;
    }
    const node = e.target.closest(".node");
    if (shifting && node && !moved) {
      drag = { node, id: Number(node.value), pid: e.pointerId };
    }
    e.target.setPointerCapture(e.pointerId);
  };
  view.onpointermove = (e) => {
    const old = touch.get(e.pointerId);
    if (!old) return;
    const p = { x: e.clientX, y: e.clientY };
    if (!moved && distance(origin, p) < 6) return;
    moved = true;
    if (drag && drag.pid === e.pointerId) {
      drag.node.classList.add("dragging");
      drag.node.style.translate = (p.x - origin.x) / z + "px 0";
      return;
    }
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
      (e) => {
        touch.delete(e.pointerId);
        if (!drag || drag.pid !== e.pointerId) return;
        const { node, id } = drag;
        drag = null;
        node.classList.remove("dragging");
        node.style.translate = "";
        if (e.type !== "pointerup" || !moved) return;
        picked = null;
        const from = layout.points.get(id);
        const x = from.x + (e.clientX - origin.x) / z;
        const target = Array.from(layout.points).find(
          ([, pt]) => pt.y === from.y && Math.abs(pt.x - x) < layout.step / 2,
        );
        if (target) swap(id, target[0]);
      };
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
    if (listed) return;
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
  return { show, highlight, center, fit, locate };
}

export { familyCanvas };
