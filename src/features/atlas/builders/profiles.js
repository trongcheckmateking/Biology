function contour(rx, ry, profile = () => 1, n = 96) {
  return Array.from({ length: n }, (_, j) => {
    const a = (2 * Math.PI * j) / n,
      k = profile(a);
    return [rx * k * Math.cos(a), ry * k * Math.sin(a)];
  });
}
function kidneyShape(a) {
  return (
    1 - 0.49 * Math.exp(-((Math.sin(a / 2) * 6) ** 2)) + 0.034 * Math.sin(3 * a)
  );
}
function sliceStack(s, outline, scales, depth = 0.25) {
  const { plate, sample } = s;
  sample.rotation.set(0.19, -0.24, 0.07);
  scales.forEach((k, i) =>
    plate(
      i,
      outline.map(([x, y]) => [x * k, y * k]),
      (i - scales.length) * depth,
      depth - 0.007,
      undefined,
      undefined,
      0.024,
    ),
  );
}
function radial(a, r, z) {
  return [Math.cos(a) * r, Math.sin(a) * r, z];
}

export { contour, kidneyShape, sliceStack, radial };
