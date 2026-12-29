import * as THREE from "three";
// Biconcave disc used both in the blood lesson and in the arteriole.
export function redCellGeometry(samples = 128, sides = 96) {
  const points = [];
  for (let k = 0; k <= samples; k++) {
    const t = (Math.PI * k) / samples,
      x = Math.sin(t);
    points.push(
      new THREE.Vector2(
        1.94 * x,
        -Math.cos(t) * (0.19 + 1.37 * x * x - 0.64 * x ** 4),
      ),
    );
  }
  return new THREE.LatheGeometry(points, sides);
}
