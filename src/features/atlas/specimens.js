import { tissue } from "../../ui/tissue.js";
import metadata from "../../../content/atlas/specimens.json";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
// A specimen owns its schematic geometry or an independent copy of atlas data.
// Builders work in local drawing units. Only the displayed specimen owns resources.
const specimens = new Map();
function specimen(
  id,
  build,
  { requiredMeshes = [], period = 7600, scale } = {},
) {
  const { title, source, layers, action, phases, observe, topic } =
    metadata[id];
  const cycle = {
    title: action,
    period,
    phases: phases.map((label, i) => [i / phases.length, label]),
  };
  specimens.set(id, {
    id,
    requiredMeshes,
    scale,
    topic,
    title,
    refs: metadata[id].refs,
    source,
    layers,
    cycle,
    observe,
    build,
  });
}

function makeSpecimen(def, magnification = 1, meshes) {
  const releases = [];
  const root = new T.Group(),
    sample = new T.Group();
  root.add(sample);
  const groups = def.layers.map((_, i) => {
    const g = new T.Group();
    g.name = def.layers[i][0];
    sample.add(g);
    return g;
  });
  const materials = new Map(),
    geometries = new Set(),
    tracks = [];
  let seed = 143;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const vec = (p) => new T.Vector3(...p);
  const unit = new T.SphereGeometry(1, 44, 30);
  const small = new T.SphereGeometry(1, 16, 12);
  function material(i, color = def.layers[i][1], kind = def.id) {
    const key = [i, color, kind].join(":");
    if (!materials.has(key)) {
      const m = new T.MeshStandardMaterial({
        color,
        roughness: kind === "bone" ? 0.64 : 0.42,
        side: T.DoubleSide,
      });
      if (kind === "signal") m.emissive.setHex(color).multiplyScalar(0.58);
      else tissue.coat(m, kind, 0.037);
      materials.set(key, m);
    }
    return materials.get(key);
  }
  function put(i, obj, position) {
    obj.userData.layer = i;
    if (position) obj.position.set(...position);
    geometries.add(obj.geometry);
    groups[i].add(obj);
    return obj;
  }
  function mesh(i, geo, p, color, kind) {
    return put(i, new T.Mesh(geo, material(i, color, kind)), p);
  }
  function oval(i, p, s, c, k) {
    const obj = mesh(i, unit, p, c, k);
    if (Array.isArray(s)) obj.scale.set(...s);
    else obj.scale.setScalar(s);
    return obj;
  }
  // One draw for hundreds of cells, nuclei or fat lobules in the same layer.
  let tiny;
  function cells(i, points, c, k) {
    const shape =
      points.length > 200 ? (tiny ??= new T.SphereGeometry(1, 9, 6)) : small;
    const obj = new T.InstancedMesh(shape, material(i, c, k), points.length);
    const mat = new T.Matrix4(),
      scale = new T.Vector3();
    points.forEach(([x, y, z, a, b = a, d = a, angle = 0], j) => {
      if (angle) mat.makeRotationX(-angle).scale(scale.set(a, b, d));
      else mat.makeScale(a, b, d);
      mat.setPosition(x, y, z);
      obj.setMatrixAt(j, mat);
    });
    return put(i, obj);
  }
  // Static paths sharing a layer and material can be picked as one mesh.
  const paths = new Map();
  function tube(i, points, radius, c, k, closed = false) {
    const r = Array.isArray(radius) ? radius[0] : radius;
    const path = new T.CatmullRomCurve3(points.map(vec), closed);
    const geo = new T.TubeGeometry(
      path,
      Math.max(10, points.length * 4),
      r,
      r > 0.09 ? 24 : r < 0.026 ? 8 : 12,
      closed,
    );
    // Taper each vessel along arc length without extra joins or draw calls.
    if (Array.isArray(radius)) {
      const { position, normal } = geo.attributes;
      const { tubularSegments, radialSegments } = geo.parameters;
      const offset = new T.Vector3(),
        vertex = new T.Vector3();
      for (let j = 0; j < position.count; j++) {
        const u = Math.floor(j / (radialSegments + 1)) / tubularSegments;
        vertex
          .fromBufferAttribute(position, j)
          .addScaledVector(
            offset.fromBufferAttribute(normal, j),
            (radius[1] - r) * u,
          );
        position.setXYZ(j, vertex.x, vertex.y, vertex.z);
      }
      geo.computeVertexNormals();
    }
    const mat = material(i, c, k);
    if (!paths.has(mat)) paths.set(mat, { i, parts: [] });
    paths.get(mat).parts.push(geo);
    return mat;
  }
  function plate(i, outline, z, depth, c, k, bevel = 0.032) {
    const shape = new T.Shape();
    outline.forEach(([x, y], j) =>
      j ? shape.lineTo(x, y) : shape.moveTo(x, y),
    );
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
    });
    return mesh(i, geo, [0, 0, z], c, k);
  }
  function track(fn) {
    tracks.push(fn);
  }
  function flow(i, pts, color, r = 0.068, count = 1, start = 0, end = 1) {
    const path = new T.CatmullRomCurve3(pts.map(vec));
    const marker = new T.InstancedMesh(
      small,
      material(i, color, "signal"),
      count,
    );
    marker.frustumCulled = false;
    marker.instanceMatrix.setUsage(T.DynamicDrawUsage);
    put(i, marker);
    const mat = new T.Matrix4(),
      v = new T.Vector3();
    track((t) => {
      marker.visible = t >= start && t <= end;
      // Prime the initial bounding box once, skip inactive paths during playback.
      if (!marker.visible && t !== 0) return;
      const u = T.MathUtils.clamp((t - start) / (end - start), 0, 1);
      for (let j = 0; j < count; j++) {
        const f = (u + j / count) % 1;
        const s = r * Math.min(1, f * 14, (1 - f) * 14);
        path.getPointAt(f, v);
        mat.makeScale(s, s, s).setPosition(v);
        marker.setMatrixAt(j, mat);
      }
      marker.instanceMatrix.needsUpdate = true;
      marker.boundingSphere = null;
    });
    return marker;
  }
  const tau = 2 * Math.PI,
    pulse = (t) => 0.5 - 0.5 * Math.cos(t * tau);
  const scenario = { block: "none" };
  const arrange = def.build({
    meshes,
    release: (fn) => releases.push(fn),
    adopt(i, obj) {
      materials.set(obj, obj.material);
      return put(i, obj);
    },
    scenario,
    id: def.id,
    detail: groups.length - 1,
    groups,
    sample,
    mesh,
    oval,
    cells,
    tube,
    plate,
    track,
    flow,
    random,
    pulse,
    tau,
    vec,
  });
  for (const [mat, { i, parts }] of paths) {
    const geo = parts.length === 1 ? parts[0] : mergeGeometries(parts);
    put(i, new T.Mesh(geo, mat));
    if (parts.length > 1) for (const part of parts) part.dispose();
  }
  paths.clear();
  const seek = (t) => {
    for (const animate of tracks) animate(t);
  };
  seek(0);
  const shifts = groups.map((_, i) =>
    vec(arrange?.[i] ?? [0, 0, (groups.length - 1 - 2 * i) * 0.32]),
  );
  const spread = (f) =>
    groups.forEach((g, i) => g.position.copy(shifts[i]).multiplyScalar(f));
  // Fit once, preserving user's magnification through peeling and reassembly.
  if (def.scale) root.scale.setScalar(def.scale);
  else {
    const box = new T.Box3().setFromObject(sample);
    const size = box.getSize(new T.Vector3());
    root.scale.setScalar(
      magnification * Math.min(4.42 / size.x, 3.64 / size.y, 4.2 / size.z),
    );
    const center = box.getCenter(new T.Vector3());
    root.position.copy(center).multiplyScalar(-root.scale.x);
  }
  function highlight(selected, fade = false) {
    groups.forEach((g, i) => {
      for (const m of g.children) {
        if (m.material.userData.base === undefined)
          m.material.userData.base = m.material.emissive.clone();
        m.material.emissive.copy(m.material.userData.base);
        if (i === selected) m.material.emissive.addScalar(0.045);
        const dim = fade && i !== selected;
        const opacity = dim ? 0.115 : (m.material.userData.translucency ?? 1);
        m.material.opacity = opacity;
        const transparent = opacity < 1;
        if (m.material.transparent !== transparent) {
          m.material.transparent = transparent;
          m.material.depthWrite = !transparent;
          m.material.forceSinglePass = transparent;
          m.material.needsUpdate = true;
        }
      }
    });
  }
  function dispose() {
    root.removeFromParent();
    for (const fn of releases) fn();
    for (const g of groups)
      for (const m of g.children) if (m.isInstancedMesh) m.dispose();
    for (const geo of geometries) geo.dispose();
    for (const m of materials.values()) m.dispose();
    materials.clear();
    tracks.length = 0;
  }
  return {
    root,
    groups,
    scenario,
    highlight,
    spread,
    seek,
    cycle: def.cycle,
    dispose,
  };
}

export { specimens, makeSpecimen, specimen };
