// Preserve fine edges on high-density displays without a full 3x framebuffer
// on large tablets. A small canvas can afford some supersampling at 1x.
export function detailRatio(width: number, height: number, density: number) {
  const pixels = Math.max(1, width * height);
  const target = Math.max(pixels < 420000 ? 1.4 : 1, density || 1);
  return Math.min(
    target,
    2.75,
    Math.sqrt(2800000 / pixels),
    4096 / Math.max(1, width, height),
  );
}
