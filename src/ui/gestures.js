// Pointer positions use CSS pixels. Rebase on every finger change to avoid jumps.
function attachGestures(surface, { rotate, transform, tap, reset }) {
  const pointers = new Map();
  let origin, moved, previousTap;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const point = (e) => ({ x: e.clientX, y: e.clientY });
  const pair = () => {
    const [a, b] = pointers.values();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      span: Math.max(4, distance(a, b)),
    };
  };
  surface.onpointerdown = (e) => {
    if (e.button > 1) return;
    surface.setPointerCapture(e.pointerId);
    origin = point(e);
    pointers.set(e.pointerId, origin);
    moved = pointers.size > 1 || e.button === 1;
    if (moved) previousTap = null;
  };
  surface.onpointermove = (e) => {
    const before = pointers.get(e.pointerId);
    if (!before) return;
    const p = point(e);
    if (pointers.size > 1) {
      const old = pair();
      pointers.set(e.pointerId, p);
      const next = pair();
      transform(
        next.span / old.span,
        next.x - old.x,
        next.y - old.y,
        old.x,
        old.y,
      );
      return;
    }
    if (!moved && distance(origin, p) < (e.pointerType === "touch" ? 7 : 4))
      return;
    moved = true;
    previousTap = null;
    pointers.set(e.pointerId, p);
    const dx = p.x - before.x,
      dy = p.y - before.y;
    if (e.shiftKey || e.buttons & 4) transform(1, dx, dy, before.x, before.y);
    else rotate(dx, dy);
  };
  surface.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId) || pointers.size || moved) return;
    const p = point(e);
    const twice =
      previousTap &&
      previousTap.type === e.pointerType &&
      e.timeStamp - previousTap.time < 380 &&
      distance(p, previousTap) < 22;
    previousTap = twice
      ? null
      : { ...p, time: e.timeStamp, type: e.pointerType };
    tap(e, Boolean(twice));
  };
  surface.onpointercancel = surface.onlostpointercapture = (e) => {
    if (pointers.delete(e.pointerId)) {
      moved = true;
      previousTap = null;
    }
  };
  surface.onwheel = (e) => {
    e.preventDefault();
    const unit =
      e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? surface.clientHeight : 1;
    transform(
      Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.009 : 0.0013)),
      0,
      0,
      e.clientX,
      e.clientY,
    );
  };
  surface.tabIndex = 0;
  surface.onkeydown = (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const delta = {
      ArrowLeft: [-14, 0],
      ArrowRight: [14, 0],
      ArrowUp: [0, -14],
      ArrowDown: [0, 14],
    }[e.key];
    if (delta) {
      if (e.shiftKey) transform(1, ...delta);
      else rotate(...delta);
    } else if (["+", "=", "-"].includes(e.key))
      transform(e.key === "-" ? 1 / 1.25 : 1.25, 0, 0);
    else if (e.key === "Home") reset();
    else return;
    e.preventDefault();
  };
}

// Keep the point under the pinch centre stationary. Units are world units per CSS pixel.
function offsetAtPointer(surface, position, units, ratio, dx, dy, x, y) {
  const b = surface.getBoundingClientRect();
  const px = x === undefined ? 0 : x - b.left - b.width / 2;
  const py = y === undefined ? 0 : y - b.top - b.height / 2;
  position.x += units * (dx + (1 - ratio) * px);
  position.y -= units * (dy + (1 - ratio) * py);
}

export { attachGestures, offsetAtPointer };
