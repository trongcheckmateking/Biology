export function cutSurface(ctx, bounds, reverse) {
  const axis = ctx.$("slice").value;
  const plane = ctx.meshes[ctx.key].material.userData.sectionPlane.value;
  plane.set(0, 0, 0, -1);
  ctx.$("cutTools").hidden = axis === "none";
  if (axis !== "none") {
    const box = bounds(),
      fraction = Number(ctx.$("depth").value) / 100;
    plane[axis] = reverse ? -1 : 1;
    const location = box.max[axis] - fraction * (box.max[axis] - box.min[axis]);
    plane.w = -location * plane[axis];
    ctx.$("cutInfo").textContent =
      "Độ sâu " +
      ctx.$("depth").value +
      "% · Giữ phần " +
      { x: ["phải", "trái"], y: ["dưới", "trên"], z: ["sau", "trước"] }[axis][
        Number(reverse)
      ];
  }
  ctx.draw();
}
