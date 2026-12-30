import * as T from "three";
import { physiology } from "../../../ui/physiology.js";
import { tissue } from "../../../ui/tissue.js";
import { specimen } from "../specimens.js";
import { createRig, assignWeights } from "./body-rig.js";
import { signals } from "../body-state.js";

const layers = [
  ["muscle"],
  ["bone"],
  ["brain", "cord"],
  ["lung", "Trachea", "bronchi"],
  ["heart"],
  ["diaphragm"],
  ["adrenal", "Kidney"],
];

// Signed aperture in the bind pose. Both WebGL and Three's raycaster
// interpolate the same UV coordinate, including across long triangles.
function aperture(x, y, z) {
  const cranium = Math.min(y - 0.752, z + 0.041);
  const width = 0.102 + 0.021 * T.MathUtils.smoothstep(y, 0.26, 0.39);
  const thorax = Math.min(width - Math.abs(x), 0.573 - y, y - 0.176, z + 0.044);
  const neck = Math.min(0.032 - Math.abs(x), 0.652 - y, y - 0.514, z + 0.018);
  return Math.max(cranium, thorax, neck);
}

// Keep fully hidden triangles outside the draw range. Clip just the
// crossing triangles along the interpolated contour instead of their edges.
function partitionView(geo, muscle) {
  const p = geo.attributes.position;
  const uv = new Float32Array(2 * p.count);
  for (let i = 0; i < p.count; i++)
    uv[2 * i] = aperture(p.getX(i), p.getY(i), p.getZ(i));
  geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
  const index = geo.index.array,
    ordered = new index.constructor(index.length);
  let first = 0,
    last = index.length;
  for (let i = 0; i < index.length; i += 3) {
    const j = index[i],
      k = index[i + 1],
      l = index[i + 2];
    // Leave the broad sheets of superficial fascia and bursae in the
    // full atlas. They hide the contracting muscle bellies in this view.
    if (muscle && [1, 11].includes(geo.attributes.zone.array[4 * j + 3]))
      continue;
    const cut = uv[2 * j] > 0 && uv[2 * k] > 0 && uv[2 * l] > 0;
    const at = cut ? (last -= 3) : first;
    if (!cut) first += 3;
    ordered[at] = j;
    ordered[at + 1] = k;
    ordered[at + 2] = l;
  }
  ordered.copyWithin(first, last);
  const total = first + index.length - last;
  geo.setIndex(new T.BufferAttribute(ordered.subarray(0, total), 1));
  return first;
}

function articulated(s, layer, geo, mat, rig) {
  assignWeights(geo, layer === 1);
  const count = partitionView(geo, layer === 0);
  const mesh = new T.SkinnedMesh(geo, mat);
  mesh.bindMode = T.DetachedBindMode;
  mesh.bind(rig.skeleton, new T.Matrix4());
  // All poses fit this fixed envelope, including during GPU skinning.
  mesh.boundingSphere = new T.Sphere(new T.Vector3(), 1.3);
  mesh.boundingBox = new T.Box3(
    new T.Vector3(-0.9, -0.94, -0.9),
    new T.Vector3(0.9, 0.94, 0.9),
  );
  const open = { value: true };
  const coat = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "body-window";
  mat.onBeforeCompile = (shader, renderer) => {
    coat.call(mat, shader, renderer);
    shader.uniforms.openWindow = open;
    const varying = "varying float apertureDistance;\n";
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\napertureDistance=uv.x;",
      );
    shader.fragmentShader =
      varying +
      "uniform bool openWindow;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif(openWindow && apertureDistance>0.) discard;",
      );
  };
  const intersect = mesh.raycast;
  mesh.raycast = function (ray, hits) {
    const start = hits.length;
    intersect.call(this, ray, hits);
    if (open.value)
      for (let i = hits.length - 1; i >= start; i--)
        if (hits[i].uv.x > 0) hits.splice(i, 1);
  };
  s.track(() => {
    open.value = s.scenario.window;
    geo.setDrawRange(0, open.value ? count : geo.index.count);
  });
  return mesh;
}

// Use the same GPU deformation fields as the individual organ views. The
// graph follows the ventricular weight and the diaphragm follows the lungs.
function organ(s, key, geo, mat, rig, state) {
  const obj = new T.Mesh(geo, mat);
  obj.name = key;
  obj.matrixAutoUpdate = false;
  const cardiac = key === "heart";
  const respiratory =
    key === "lung" || key === "bronchi" || key === "diaphragm";
  if (cardiac || respiratory) physiology.prepare(obj);
  s.track(() => {
    obj.matrix.copy(key === "brain" ? rig.head : rig.trunk);
    if (cardiac) {
      obj.morphTargetInfluences[0] = state.heart[0];
      obj.morphTargetInfluences[1] = state.heart[1];
      obj.matrix.elements[13] -= 0.007 * state.breath;
    } else if (respiratory) obj.morphTargetInfluences[0] = state.breath;
    obj.matrixWorldNeedsUpdate = true;
  });
  return obj;
}

function build(s) {
  const rig = createRig(),
    state = {};
  s.release(() => rig.skeleton.dispose());
  s.scenario.state = "run";
  s.scenario.window = true;
  s.track((t) => {
    const mode = s.scenario.state;
    signals(mode, t, state);
    s.scenario.phaseLabel = state.inhaling ? "Hít vào" : "Thở ra";
    rig.pose(mode, state);
    if (mode === "sleep") s.sample.rotation.set(-0.84, 0, Math.PI / 2, "XYZ");
    else s.sample.rotation.set(0, mode === "run" ? 0.74 : 0, 0, "XYZ");
  });
  layers.forEach((keys, i) => {
    for (const key of keys) {
      const source = s.meshes[key].geometry;
      // Atlas materials may have clipping, isolation and cardiac morph state.
      // Copy just the static attributes. Dispose this view independently.
      const geo = new T.BufferGeometry();
      for (const attr of ["position", "normal", "color"])
        geo.setAttribute(attr, source.attributes[attr].clone());
      geo.setIndex(i < 2 ? source.index : source.index.clone());
      const mat = new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.58,
        side: T.DoubleSide,
      });
      tissue.coat(mat, key);
      geo.setAttribute("zone", source.attributes.zone);
      const obj =
        i < 2
          ? articulated(s, i, geo, mat, rig)
          : organ(s, key, geo, mat, rig, state);
      geo.deleteAttribute("zone");
      obj.name = key;
      s.adopt(i, obj);
    }
  });
  return [
    [-0.65, 0, 0.12],
    [-0.34, 0, -0.07],
    [0.02, 0.03, 0],
    [0.38, 0.05, -0.04],
    [0.73, 0.015, 0.05],
    [0.39, -0.12, 0.08],
    [0.56, -0.22, 0.05],
  ];
}
specimen("body", build, {
  requiredMeshes: layers.flat(),
  period: 12000,
  scale: 2.25,
});
