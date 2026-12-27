import { makeTissues } from "./diagrams/tissues.js";
import { makeCirculation } from "./diagrams/circulation.js";
import { makeTransport } from "./diagrams/transport.js";
import { makeHormones } from "./diagrams/hormones.js";
import { makeReproduction } from "./diagrams/reproduction.js";
import { makeCell } from "./diagrams/cell.js";

import { redCellGeometry, physiology } from "../../ui/physiology.js";
import { tissue } from "../../ui/tissue.js";
import * as T from "three";
// Stylized teaching diagrams. Coordinates are local to each model, not anatomical units.
function createLab(ctx, topic, alternate = false, level = 0) {
  const root = new T.Group(),
    parts = [0, 1, 2].map((_i) => {
      const part = new T.Group();
      root.add(part);
      return part;
    });
  const v = (xyz) => new T.Vector3(...xyz);
  const mat = new Map(),
    ball = new T.SphereGeometry(1, topic === 1 ? 12 : 24, topic === 1 ? 8 : 16);
  let animate = null,
    advance = null;
  const profile = [
    "dermis",
    "muscle",
    "bone",
    "artery",
    "lung",
    "Jejunum",
    "Kidney",
    "brain",
    "adrenal",
    "Spleen",
    "Stomach",
    "cell",
  ][topic];
  const red = 0xc83e40,
    rose = 0xd98176,
    blue = 0x546ea7,
    teal = 0x4ab5a2,
    yellow = 0xf1b04d,
    cream = 0xffe2b5,
    lilac = 0xae85c2;
  function add(
    i,
    color,
    shape,
    xyz = [0, 0, 0],
    opacity = 1,
    surface = profile,
  ) {
    const id = i + ":" + color + ":" + opacity + ":" + surface;
    if (!mat.has(id))
      mat.set(
        id,
        tissue.coat(
          new T.MeshStandardMaterial({
            color,
            roughness: topic === 2 ? 0.66 : 0.43,
            side: T.DoubleSide,
            transparent: opacity < 1,
            opacity,
            depthWrite: opacity === 1,
          }),
          surface,
          topic === 4 ? 0.1 : 0.042,
        ),
      );
    const obj = new T.Mesh(shape, mat.get(id));
    obj.position.copy(v(xyz));
    obj.userData.index = i;
    parts[i].add(obj);
    return obj;
  }
  function oval(i, color, xyz, x, y = x, z = x, opacity = 1) {
    const o = add(i, color, ball, xyz, opacity);
    o.scale.set(x, y, z);
    return o;
  }
  function box(i, color, xyz, x, y, z) {
    return add(i, color, new T.BoxGeometry(x, y, z), xyz);
  }
  const curve = (points) => new T.CatmullRomCurve3(points.map(v));
  function pipe(i, color, width, points) {
    return add(
      i,
      color,
      new T.TubeGeometry(
        curve(points),
        Math.max(10, points.length * 5),
        width,
        10,
        false,
      ),
    );
  }
  // Group identical shapes under a common transform instead of allocating a mesh per bead.
  function repeat(template, positions, parent = template.parent) {
    const instances = new T.InstancedMesh(
      template.geometry,
      template.material,
      positions.length,
    );
    instances.userData.index = template.userData.index;
    template.removeFromParent();
    positions.forEach((pos, i) => {
      template.position.copy(v(pos));
      template.updateMatrix();
      instances.setMatrixAt(i, template.matrix);
    });
    parent.add(instances);
    return instances;
  }
  function tracker(i, points) {
    const path = curve(points),
      dot = oval(i, 0xfff394, points[0], 0.145);
    dot.material.emissive.setHex(0xd78a30);
    dot.material.depthTest = false;
    dot.renderOrder = 5;
    dot.material.transparent = true;
    dot.material.depthWrite = false;
    dot.raycast = () => {};
    // Return the position along the list of control points for segment labels.
    return (t) => {
      const u = path.getUtoTmapping(t);
      path.getPoint(u, dot.position);
      return u * (points.length - 1);
    };
  }
  function tracer(i, color, radius, points) {
    const line = curve(points),
      marker = oval(i, color, points[0], radius);
    marker.material.emissive.setHex(0x472409);
    marker.raycast = () => {};
    return (t) => line.getPointAt(t, marker.position);
  }
  const env = {
    get animate() {
      return animate;
    },
    set animate(value) {
      animate = value;
    },
    root,
    box,
    cream,
    rose,
    oval,
    yellow,
    pipe,
    red,
    blue,
    teal,
    T,
    parts,
    repeat,
    add,
    get advance() {
      return advance;
    },
    set advance(value) {
      advance = value;
    },
    redCellGeometry,
    ctx,
    physiology,
    tracer,
    tracker,
    lilac,
    ball,
  };
  const { skin, muscle, bone } = makeTissues(env);
  const { vessel, lungs } = makeCirculation(env);
  const { villus, nephron, neuron } = makeTransport(env);
  const { axis, node } = makeHormones(env);
  const { ovary, testis } = makeReproduction(env);
  const { cell, dna, water } = makeCell(env);
  const adjust = [
    skin,
    muscle,
    bone,
    vessel,
    lungs,
    villus,
    nephron,
    neuron,
    axis,
    node,
    alternate ? testis : ovary,
    [cell, dna, water][level],
  ][topic]();
  // Assign each label to a point on a real mesh, including moving components.
  const targets = [[], [], []];
  root.traverse((o) => {
    if (o.isMesh) targets[o.userData.index].push(o);
  });
  const anchorIndices = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
    [0, 1, 2],
    [0, 0, 0],
    [0, 2, 0],
    [0, 0, 0],
    [0, 2, 3],
    [0, 0, 0],
    [1, 5, 5],
    [0, 0, 1],
    [
      [0, 0, 0],
      [0, 2, 7],
      [0, 3, 2],
    ][level],
  ][topic];
  const anchors = targets.map(
    (group, i) => group[anchorIndices[i]] || group[0],
  );
  // Use local coordinates for labels so they follow rotation and the moving parts.
  const materials = targets.map(
    (group) => new Set(group.map((o) => o.material)),
  );
  const tints = new Map();
  const accent = new T.Color(0x43200c);
  function highlight(index) {
    materials.forEach((set, i) =>
      set.forEach((m) => {
        if (!tints.has(m)) tints.set(m, m.emissive.clone());
        if (m.userData.signal) return;
        m.emissive.copy(tints.get(m));
        if (i === index) m.emissive.add(accent);
      }),
    );
  }
  function anchor(i, out) {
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
  function applyFocus(index) {
    targets.forEach((set, i) =>
      set.forEach((m) => {
        m.visible = index === null || index === i;
      }),
    );
  }
  let focus = null,
    lastT = 0;
  return {
    root,
    anchors,
    adjust(t, dt = 0) {
      lastT = t;
      advance?.(dt);
      const label = adjust(t);
      if (topic === 11 && level === 1 && focus !== null) applyFocus(focus);
      return label;
    },
    animate,
    anchor,
    highlight,
    isolate(index) {
      focus = index;
      applyFocus(index);
      if (index === null && topic === 11 && level === 1) adjust(lastT);
    },
    dispose() {
      const geometries = new Set([ball]);
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isMesh) geometries.add(o.geometry);
      });
      geometries.forEach((g) => g.dispose());
      mat.forEach((m) => m.dispose());
      root.removeFromParent();
    },
  };
}

export { createLab };
