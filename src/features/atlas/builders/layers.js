function stratify(s, heights, wave, width = 2.12, depth = 1.86) {
  const { plate, sample } = s;
  sample.rotation.set(0.33, -0.39, 0.025);
  const edge = (i) =>
    Array.from({ length: 81 }, (_, j) => {
      const x = width * (j / 40 - 1);
      return [x, heights[i] + wave(i, x)];
    });
  heights
    .slice(1)
    .forEach((_, i) =>
      plate(
        i,
        edge(i).concat(edge(i + 1).reverse()),
        -depth / 2,
        depth,
        undefined,
        undefined,
        0.012,
      ),
    );
  return s.groups.map((_, i) => [0, (heights.length - 2 - i * 2) * 0.174, 0]);
}

export { stratify };
