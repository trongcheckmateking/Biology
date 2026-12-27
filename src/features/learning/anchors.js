// Preferred label positions in each diagram's local coordinates.
export function labelPosition(anchors, topic, level, alternate, i, out) {
  const mesh = anchors[i],
    geo = mesh.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  geo.boundingBox.getCenter(out);
  if (topic === 1 && i === 1) out.set(0.66, -0.57, 0.38);
  if (topic === 1 && i === 2) out.set(0.25, 0.285, 0.38);
  if (topic === 2 && i === 1) out.set(0.04, 1.55, 0.32);
  if (topic === 11 && level === 0 && i === 0) out.set(-0.81, 0.47, 0);
  if (topic === 11 && level === 1 && i === 0)
    out.copy(geo.parameters.path.getPoint(0.94));
  if (topic === 3) {
    const a = geo.attributes.position;
    out.fromBufferAttribute(a, 5 * [4, 15, 26][i] + 2);
  }
  if (topic === 4 && i === 1) out.set(-0.08, 0.426, 0.087);
  if (topic === 4 && i === 2)
    out.set(0.065, 0.392 - 0.021 * mesh.morphTargetInfluences[0], 0.052);
  if (topic === 5 && i === 0) out.set(-0.75, 1, 0);
  if (topic === 2 && i === 0) out.set(-0.4, -0.83, 0);
  if (topic === 10 && alternate && i === 1) out.set(0.36, -0.77, 0);
  if (topic === 10 && alternate && i === 2) out.set(0.82, 0.22, -0.2);
  if (topic === 10 && !alternate && i === 1) out.set(-1.32, 1.14, 0);
  if (topic === 9 && i === 1) out.set(0.08, 1, 0.32);
  if (topic === 0 && i === 1) out.set(-0.72, 0.1, 1.13);
  if (topic === 10 && !alternate && i === 2) out.set(0.43, 0.22, 0.35);
  return out.applyMatrix4(mesh.matrixWorld);
}
