// Shared by the body atlas and the cardiac lesson. All positions are in metres.
const atlasData = Object.create(null);
const atlas = (() => {
  const T = THREE;
  const materials = {
    diaphragm: [0xad473b, 0.49, 3],
    heart: [0x9f3f38, 0.36, 1],
    lung: [0xce817b, 0.48, 2],
    brain: [0xdaa998, 0.43, 1],
    bone: [0xecd7b7, 0.67, 1],
    muscle: [0xa3362b, 0.46, 3],
    skin: [0x75acaf, 0.73, 0],
    Kidney: [0x963831, 0.29, 1],
    Liver: [0x863630, 0.32, 1],
    Spleen: [0x804053, 0.32, 1],
    Stomach: [0xce7965, 0.34, 1],
    colon: [0xbf7360, 0.38, 1],
    Jejunum: [0xc78670, 0.36, 1],
    bronchi: [0xeabf93, 0.5, 1],
    Trachea: [0xe5bf9f, 0.5, 1],
    cord: [0xe8d1a3, 0.55, 1],
    vein: [0x466184, 0.4, 1],
    artery: [0xc03f35, 0.38, 1],
    adrenal: [0xe6a655, 0.46, 1],
  };
  const colors = {
    "Tĩnh mạch tim": 0x415c78,
    "Động mạch vành": 0xd35134,
    "Tĩnh mạch chủ trên": 0x6d6d8d,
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
  // The same noise volume is sampled in organ coordinates, so it never slides under rotation.
  let noise;
  function texture() {
    if (noise) return noise;
    const n = 48,
      bytes = new Uint8Array(n ** 3);
    let state = 194;
    for (let i = 0; i < bytes.length; i++) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      bytes[i] = state >>> 24;
    }
    noise = new T.Data3DTexture(bytes, n, n, n);
    noise.format = T.RedFormat;
    noise.magFilter = noise.minFilter = T.LinearFilter;
    noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping;
    noise.needsUpdate = true;
    return noise;
  }
  function surface(key) {
    const [base, roughness, kind] = materials[key] || [
      catalog[key][2],
      0.45,
      1,
    ];
    const mat = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness,
      vertexColors: true,
      side: T.DoubleSide,
    });
    const params = (mat.userData = {
      tissue: { value: kind },
      volume: { value: texture() },
      partIndex: { value: -1 },
      mapMode: { value: 0 },
      sectionPlane: { value: new T.Vector4(0, 0, 0, -1) },
    });
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, params);
      const shared = "varying vec3 surfacePoint; varying vec4 areaTint;\n";
      shader.vertexShader =
        shared +
        "attribute vec4 zone;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nsurfacePoint=position;areaTint=zone;",
        );
      shader.fragmentShader =
        shared +
        `
      uniform highp sampler3D volume;
      uniform float tissue,partIndex,mapMode;
      uniform vec4 sectionPlane;
      float grain(vec3 q){return texture(volume,q).r-.5;}
    ` +
        shader.fragmentShader
          .replace(
            "#include <clipping_planes_fragment>",
            `
      #include <clipping_planes_fragment>
      if(dot(vec4(surfacePoint,1.),sectionPlane)>0.) discard;
    `,
          )
          .replace(
            "#include <color_fragment>",
            `
      #include <color_fragment>
      vec3 q=surfacePoint*vec3(1.,1.08,.98);
      float coarse=grain(q*2.35)*.34+grain(q*6.)*.19;
      float fine=grain(q*24.)*.14+grain(q*53.)*.065;
      if(tissue>2.5)fine+=grain(q*vec3(27.,1.8,27.))*.30;
      if(abs(tissue-2.)<.1)coarse+=grain(q*13.)*.28;
      float detail=(tissue>0.5?1.:0.)*(1.-mapMode);
      diffuseColor.rgb=mix(diffuseColor.rgb,areaTint.rgb,mapMode);
      diffuseColor.rgb*=1.+detail*(coarse+fine);
      if(partIndex>=0.){
        bool chosen=abs(areaTint.a*255.-partIndex)<.45;
        diffuseColor.rgb=chosen?mix(diffuseColor.rgb,vec3(.94,.49,.08),.58):diffuseColor.rgb*.27;
      }
    `,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `
      #include <normal_fragment_maps>
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 rx=cross(sy,normal),ry=cross(normal,sx);
      float det=dot(sx,rx);
      float height=detail*(fine*.00040+coarse*.0006);
      vec3 slope=(dFdx(height)*rx+dFdy(height)*ry)*sign(det)/max(abs(det),1.e-12);
      normal=normalize(normal-clamp(slope,vec3(-.22),vec3(.22)));
    `,
          );
    };
    return { mat, base };
  }
  async function decode(key) {
    const [groups, encoded, companionStart] = atlasData[key];
    const raw = atob(encoded),
      bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const buffer = await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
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
    const sections = groups.map(([name, size, count], i) => {
      const pigment = new T.Color(colors[name] ?? base),
        accent = new T.Color(
          groups.length === 1 ? catalog[key][2] : swatches[i % swatches.length],
        );
      const box = new T.Box3(),
        point = new T.Vector3();
      for (let j = first; j < first + size; j++) {
        box.expandByPoint(point.fromBufferAttribute(position, j));
        const shade = ao[j] / 255;
        rgb[3 * j] = Math.round(255 * pigment.r * shade);
        rgb[3 * j + 1] = Math.round(255 * pigment.g * shade);
        rgb[3 * j + 2] = Math.round(255 * pigment.b * shade);
        zone[4 * j] = Math.round(255 * accent.r * shade);
        zone[4 * j + 1] = Math.round(255 * accent.g * shade);
        zone[4 * j + 2] = Math.round(255 * accent.b * shade);
        zone[4 * j + 3] = i;
      }
      const area = { name, box, start, count, index: i };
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
    delete atlasData[key];
    return obj;
  }
  const loaded = new Map();
  async function load(key) {
    if (!atlasData[key]) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "src/geometry/" + key + ".js";
        script.onload = () => {
          script.remove();
          resolve();
        };
        script.onerror = () => {
          script.remove();
          reject(Error("Missing layer " + key));
        };
        document.head.append(script);
      });
    }
    return decode(key);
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
