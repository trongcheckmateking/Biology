import content1 from "../../../content/atlas/catalog.json";
import { portableAsset } from "../../core/portable.ts";
import { tissue } from "../../ui/tissue.js";
const { catalog } = content1;
import * as THREE from "three";
// Shared by the body atlas and the cardiac lesson. All positions are in metres.

const atlas = (() => {
  const T = THREE;
  const materials = {
    diaphragm: [0xad473b, 0.49],
    Pancreas: [0xe5ab70, 0.51],
    Gallbladder: [0x789053, 0.34],
    Oesophagus: [0xb97668, 0.45],
    Ureter: [0xd7a38b, 0.39],
    "Urinary bladder": [0xcb8a81, 0.41],
    Duodenum: [0xc78570, 0.42],
    pituitary: [0xcf8b78, 0.43],
    "Thyroid gland": [0x93463c, 0.41],
    heart: [0xa63b35, 0.44],
    lung: [0xcd8283, 0.45],
    Trachea: [0xe2c9b4, 0.57],
    bronchi: [0xe0bda3, 0.54],
    brain: [0xd8ac9c, 0.49],
    bone: [0xecd7b7, 0.67],
    muscle: [0xa3362b, 0.46],
    skin: [0x75acaf, 0.73],
    Kidney: [0x963831, 0.29],
    Liver: [0x793131, 0.34],
    Spleen: [0x804053, 0.32],
    Stomach: [0xce7965, 0.34],
    colon: [0xbf7360, 0.38],
    Jejunum: [0xc78670, 0.36],
    cord: [0xe8d1a3, 0.55],
    vein: [0x59485e, 0.4],
    artery: [0xc03f35, 0.38],
    adrenal: [0xe6a655, 0.46],
  };
  const colors = {
    "Tĩnh mạch tim": 0x513950,
    "Động mạch vành": 0xd35134,
    "Tĩnh mạch chủ trên": 0x69536c,
    "Động mạch chủ": 0xc77350,
    "Tĩnh mạch phổi": 0x975753,
    "Thân và nhánh động mạch phổi": 0x918294,
    "Các lá van có trong mẫu": 0xeed9b5,
    "Cơ nhú": 0x8b3333,
    "Tâm nhĩ phải": 0x90413f,
    "Tâm nhĩ trái": 0xaa4939,
    "Tâm thất trái": 0xa73c32,
    "Tâm thất phải": 0xb04d44,
    "Túi hoạt dịch": 0xe4c9af,
    "Gân và mạc": 0xdcc6b5,
    "Đồi thị": 0xb08a85,
    "Vùng hạ đồi": 0xc48974,
    "Hồi hải mã": 0xc27a67,
    "Hạch hạnh nhân": 0xa4615b,
    "Các nhân nền đại não": 0xad7571,
    "Giao thoa và dải thị giác": 0xf8d5af,
    "Thân não": 0xd3b38e,
    "Thể chai": 0xf5dfc8,
    "Tiểu não": 0xbe8377,
    "Chất trắng đại não": 0xecd7b9,
    "Thùy trên phải": 0xd99389,
    "Thùy trên trái": 0xd98e85,
    "Thùy giữa phải": 0xd0837d,
    "Thùy dưới phải": 0xbf756b,
    "Thùy dưới trái": 0xbf756b,
  };
  const swatches = [
    0xf1af62, 0x48bfb1, 0xdf7973, 0x92adf0, 0xc798d9, 0xe5d178, 0x6cb1cf,
    0xc98365, 0x76b67e,
  ];
  function surface(key) {
    const [base, roughness] = materials[key] || [catalog[key][2], 0.43];
    const mat = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness,
      vertexColors: true,
      side: T.DoubleSide,
    });
    const params = (mat.userData = {
      hiddenZones: { value: new Float32Array(24) },
      partIndex: { value: -1 },
      mapMode: { value: 0 },
      sectionPlane: { value: new T.Vector4(0, 0, 0, -1) },
    });
    mat.defines = { ...mat.defines, ATLAS_SURFACE: 1 };
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, params);
      const shared = "varying vec3 surfacePoint; varying vec4 areaTint;\n";
      shader.vertexShader =
        shared +
        "attribute vec4 zone;\n" +
        shader.vertexShader.replace(
          "#include <morphtarget_vertex>",
          "#include <morphtarget_vertex>\nsurfacePoint=transformed;areaTint=zone;",
        );
      shader.fragmentShader =
        shared +
        `
      uniform float partIndex,mapMode;
      uniform vec4 sectionPlane;
      uniform float hiddenZones[24];

    ` +
        shader.fragmentShader
          .replace(
            "#include <clipping_planes_fragment>",
            `
      #include <clipping_planes_fragment>
      float signedCut=dot(vec4(surfacePoint,1.),sectionPlane);
      float edgeWidth=max(fwidth(signedCut),1.e-7);
      if(hiddenZones[int(areaTint.a*255.+.5)]>0.5||signedCut>0.) discard;
    `,
          )
          .replace(
            "#include <color_fragment>",
            `
      #include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,areaTint.rgb,mapMode);
      if(partIndex>=0.){
        bool chosen=abs(areaTint.a*255.-partIndex)<.45;
        diffuseColor.rgb=chosen?mix(diffuseColor.rgb,vec3(.94,.49,.08),.58):diffuseColor.rgb*.27;
      }
      // Screen-space edge of actual triangles intersecting the plane.
      float edge=1.-smoothstep(0.,1.45*edgeWidth,-signedCut);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.67,.41),.58*edge);
    `,
          );
    };
    tissue.coat(mat, key);
    return { mat, base };
  }
  // Synthetic epicardial fat tint near coronary vessels. It is illustrative, not a separate tissue mesh.
  // Rasterise the coronary neighbourhood once instead of searching per fragment.
  function coronaryTint(groups, pos) {
    const side = 96,
      weights = new Uint8Array(side ** 3);
    const voxel = (i) =>
      Math.round(pos[i] * 500 + 32) +
      side *
        (Math.round((pos[i + 1] - 0.37) * 500 + 6) +
          side * Math.round(pos[i + 2] * 500 + 23));
    let first = 0;
    for (const [name, n] of groups) {
      if (name === "Động mạch vành" || name === "Tĩnh mạch tim") {
        for (let j = first; j < first + n; j++) {
          const v = voxel(3 * j);
          for (let z = -2; z <= 2; z++)
            for (let y = -2; y <= 2; y++)
              for (let x = -2; x <= 2; x++) {
                const k = v + x + side * (y + side * z);
                const intensity = 145 - 22 * (x * x + y * y + z * z);
                if (intensity > weights[k]) weights[k] = intensity;
              }
        }
      }
      first += n;
    }
    return (i) => (weights[voxel(i * 3)] || 0) / 255;
  }
  function unpackBytes(encoded) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
    const raw = atob(encoded),
      bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  async function decode(key, [groups, encoded, companionStart]) {
    const bytes = unpackBytes(encoded);
    // Keep the stream in memory. WebKit can block Blob reads in offline frames.
    const buffer = await new Response(
      new Response(bytes).body.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
    const n = groups.reduce((sum, g) => sum + g[1], 0),
      m = groups.reduce((sum, g) => sum + g[2], 0);
    const deltas = new Int16Array(buffer, 0, n * 3),
      pos = new Float32Array(n * 3);
    for (let axis = 0; axis < 3; axis++) {
      let previous = 0;
      for (let j = 0; j < n; j++) {
        previous = ((previous + deltas[axis * n + j]) << 16) >> 16;
        pos[3 * j + axis] = previous / 32000;
      }
    }
    const ao = new Uint8Array(buffer, n * 6, n),
      stream = new Uint8Array(buffer, n * 7);
    const indices = n >= 65536 ? new Uint32Array(m) : new Uint16Array(m);
    let offset = 0,
      last = 0;
    for (let i = 0; i < m; i++) {
      let x = stream[offset++];
      if (x & 128) x = (x & 127) | (stream[offset++] << 7);
      if (x & 16384) x = (x & 16383) | (stream[offset++] << 14);
      last += (x >>> 1) ^ -(x & 1);
      if (last < 0 || last >= n) throw Error("Invalid index in " + key);
      indices[i] = last;
    }
    if (offset !== stream.length) throw Error("Invalid stream for " + key);
    const geo = new T.BufferGeometry(),
      position = new T.BufferAttribute(pos, 3);
    geo.setAttribute("position", position);
    geo.setIndex(new T.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const rgb = new Uint8Array(n * 3),
      zone = new Uint8Array(n * 4);
    const { mat, base } = surface(key);
    let first = 0,
      start = 0;
    const fat = key === "heart" ? coronaryTint(groups, pos) : null;
    const gold = new T.Color(0xe7b46d),
      tint = new T.Color();
    const sections = groups.map(([name, size, count], i) => {
      const epicardium = fat && name.startsWith("Tâm ");
      const pigment = new T.Color(colors[name] ?? base),
        accent = new T.Color(
          groups.length === 1 ? catalog[key][2] : swatches[i % swatches.length],
        );
      const box = new T.Box3(),
        point = new T.Vector3();
      for (let j = first; j < first + size; j++) {
        box.expandByPoint(point.fromBufferAttribute(position, j));
        const shade = ao[j] / 255;
        const tone = epicardium
          ? tint.copy(pigment).lerp(gold, fat(j) * shade)
          : pigment;
        rgb[3 * j] = Math.round(255 * tone.r * shade);
        rgb[3 * j + 1] = Math.round(255 * tone.g * shade);
        rgb[3 * j + 2] = Math.round(255 * tone.b * shade);
        zone[4 * j] = Math.round(255 * accent.r * shade);
        zone[4 * j + 1] = Math.round(255 * accent.g * shade);
        zone[4 * j + 2] = Math.round(255 * accent.b * shade);
        zone[4 * j + 3] = i;
      }
      const area = { name, box, start, count, index: i, first, size };
      start += count;
      first += size;
      return area;
    });
    geo.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
    geo.setAttribute("zone", new T.BufferAttribute(zone, 4, true));
    const obj = new T.Mesh(geo, mat);
    obj.name = key;
    obj.userData.sections = sections;
    obj.userData.vesselOffset = sections[companionStart]?.start;

    return obj;
  }
  const loaded = new Map();
  async function load(key) {
    if (!Object.hasOwn(catalog, key)) throw Error("Unknown layer " + key);
    const asset = "geometry/" + key.replaceAll(" ", "_") + ".js";
    let raw;
    if (import.meta.env.MODE === "portable") raw = portableAsset(asset);
    else {
      const response = await fetch(asset);
      if (!response.ok) throw Error("Missing layer " + key);
      raw = await response.text();
    }
    // Keep the legacy packer format as data only. No injected scripts or eval.
    const prefix = "atlasData[" + JSON.stringify(key) + "]=";
    if (!raw.startsWith(prefix) || !raw.trimEnd().endsWith(";"))
      throw Error("Invalid layer " + key);
    return decode(key, JSON.parse(raw.trimEnd().slice(prefix.length, -1)));
  }
  function mesh(key) {
    if (!loaded.has(key))
      loaded.set(
        key,
        load(key).catch((e) => {
          loaded.delete(key);
          throw e;
        }),
      );
    return loaded.get(key);
  }
  function regionAt(hit) {
    const index = hit.faceIndex * 3;
    return hit.object.userData.sections.find(
      (s) => s.start <= index && index < s.start + s.count,
    );
  }
  return { mesh, regionAt };
})();

export { atlas };
