// Project the mesh bounding box onto the normal, keeping 50% through its
// centre at any angle. The clipping shader and ray picker read this same plane.
export function sectionPlane(out, box, axis, depth, reverse, yaw, pitch) {
  const u = (yaw * Math.PI) / 180;
  const v = (pitch * Math.PI) / 180;
  const [side, up] =
    axis === "z" ? ["x", "y"] : axis === "x" ? ["z", "y"] : ["x", "z"];
  out[axis] = Math.cos(u) * Math.cos(v);
  out[side] = Math.sin(u) * Math.cos(v);
  out[up] = Math.sin(v);
  let centre = 0,
    extent = 0;
  for (const k of ["x", "y", "z"]) {
    centre += (out[k] * (box.min[k] + box.max[k])) / 2;
    extent += (Math.abs(out[k]) * (box.max[k] - box.min[k])) / 2;
  }
  out.w = -centre - extent * (1 - depth / 50);
  if (reverse) out.multiplyScalar(-1);
  return out;
}
