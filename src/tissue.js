import * as THREE from "three";
// All material detail is synthetic. Sample in undeformed object space, not screen space.
const tissue = (() => {
  const T = THREE;
  const profiles = {
    skin: 0,
    heart: 2,
    lung: 3,
    muscle: 4,
    diaphragm: 4,
    brain: 5,
    cord: 5,
    bone: 6,
    Liver: 7,
    Kidney: 7,
    Spleen: 7,
    adrenal: 7,
    Pancreas: 7,
    artery: 8,
    vein: 8,
    Stomach: 9,
    colon: 9,
    Jejunum: 9,
    Duodenum: 9,
    Oesophagus: 9,
    Ureter: 9,
    "Urinary bladder": 9,
  };
  let volume;
  function texture() {
    if (volume) return volume;
    // Tileable cellular field. Precompute ridge distance once, outside the render loop.
    const n = 48,
      grid = 8,
      cell = n / grid;
    const voxels = new Uint8Array(n ** 3 * 4),
      sites = new Float32Array(grid ** 3 * 3);
    let seed = 194;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < sites.length; i++) sites[i] = 0.12 + 0.76 * random();
    let offset = 0;
    for (let z = 0; z < n; z++)
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const a = x / cell,
            b = y / cell,
            c = z / cell;
          let near = 8,
            next = 8;
          for (let k = (c | 0) - 1; k <= (c | 0) + 1; k++)
            for (let j = (b | 0) - 1; j <= (b | 0) + 1; j++)
              for (let i = (a | 0) - 1; i <= (a | 0) + 1; i++) {
                const idx = 3 * ((i & 7) + grid * ((j & 7) + grid * (k & 7)));
                const d =
                  (i + sites[idx] - a) ** 2 +
                  (j + sites[idx + 1] - b) ** 2 +
                  (k + sites[idx + 2] - c) ** 2;
                if (d < near) {
                  next = near;
                  near = d;
                } else if (d < next) next = d;
              }
          voxels[offset++] = random() * 256;
          voxels[offset++] = Math.min(
            255,
            (Math.sqrt(next) - Math.sqrt(near)) * 500,
          );
          voxels[offset++] = Math.min(255, Math.sqrt(near) * 256);
          voxels[offset++] = random() * 256;
        }
    volume = new T.Data3DTexture(voxels, n, n, n);
    volume.format = T.RGBAFormat;
    volume.magFilter = volume.minFilter = T.LinearFilter;
    volume.wrapS = volume.wrapT = volume.wrapR = T.RepeatWrapping;
    volume.needsUpdate = true;
    return volume;
  }
  function coat(mat, key, scale = 1) {
    const previous = mat.onBeforeCompile;
    const isAtlas = !!mat.userData.sectionPlane;
    // Material.userData stores independent uniforms even when WebGL programs are shared.
    const params = {
      tissueField: { value: texture() },
      kind: { value: profiles[key] ?? 1 },
      units: { value: scale },
      mapMode: mat.userData.mapMode ?? { value: 0 },
    };
    mat.customProgramCacheKey = () => (isAtlas ? "atlas-tissue" : "lab-tissue");
    mat.onBeforeCompile = (shader, renderer) => {
      previous.call(mat, shader, renderer);
      Object.assign(shader.uniforms, params);
      const shared = "varying vec3 restPoint;\n";
      shader.vertexShader =
        shared +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n restPoint=position;",
        );
      shader.fragmentShader =
        shared +
        `
        uniform highp sampler3D tissueField;
        uniform float kind,units;
        #ifndef ATLAS_SURFACE
          uniform float mapMode;
        #endif
      ` +
        shader.fragmentShader
          .replace(
            "#include <color_fragment>",
            `
          #include <color_fragment>
          vec3 p=restPoint*units;
          float amp=kind<.5 ? 0. : 1.-mapMode;
          float relief=0.,gloss=0.;
          if(amp>0.){
            vec4 coarse=texture(tissueField,p*1.63);
            vec3 q=p+.002*(coarse.rba-.5);
            vec4 mid=texture(tissueField,q*5.6);
            vec4 pores=texture(tissueField,q*23.);
            float fade=1.-smoothstep(.00042,.002,length(fwidth(p)));
            float broad=(coarse.r-.5)*.32+(mid.a-.5)*.18;
            float grain=(pores.r-.5)*fade;
            float value=broad+grain*.12;
            vec3 tint=vec3(1.);
            if(kind>1.5&&kind<2.5){
              // Curved, oblique fibres on myocardium.
              vec3 radial=q-vec3(.033,.43,.032);
              float helix=dot(radial,vec3(.57,-.69,.44))+dot(radial,radial)*3.;
              vec4 fibres=texture(tissueField,vec3(helix*39.,q.x*2.,q.z*2.8));
              value+=fade*(fibres.a-.5)*.25;
              tint=vec3(1.04,1.+broad*.62,.97+broad*.8);
            }else if(kind>2.5&&kind<3.5){
              // Lobular mottling and a delicate pleural network.
              vec4 lobes=texture(tissueField,q*10.);
              float seam=1.-smoothstep(.015,.28,lobes.g);
              value+=.22*(lobes.b-.45)-.18*seam+.10*(mid.r-.5);
              tint=mix(vec3(1.08,.98,.94),vec3(.73,.82,.98),smoothstep(.54,.96,mid.b)*.68);
            }else if(kind>3.5&&kind<4.5){
              float fibre=texture(tissueField,q*vec3(22.,1.25,28.)).a-.5;
              value+=fibre*.52*fade;
              tint=vec3(1.02,1.+fibre*.3,1.+fibre*.24);
            }else if(kind>4.5&&kind<5.5){
              float line=1.-smoothstep(.01,.16,mid.g);
              tint=mix(vec3(1.04,1.015,.98),vec3(.94,.68,.64),line*.53);
              value*=.61;
            }else if(kind>5.5&&kind<6.5){
              value=.45*broad-.32*smoothstep(.71,.95,pores.b)*fade;
              tint=vec3(1.04,1.,.94);
            }else if(kind>6.5&&kind<7.5){
              value+=.17*(pores.b-.5)*fade+.13*(mid.b-.5);
              tint=vec3(1.08,1.+broad*.73,.98-broad*.57);
            }else if(kind>8.5){
              value+=.08*(mid.b-.4);
              tint=mix(vec3(1.02,1.,1.),vec3(.91,.64,.60),.57*(1.-smoothstep(.02,.18,mid.g)));
            }
            relief=.00029*(value+grain*.12);
            gloss=clamp(.23*broad+.045*grain,-.075,.09);
            diffuseColor.rgb*=max(.32,1.+value)*tint;
          }
        `,
          )
          .replace(
            "#include <roughnessmap_fragment>",
            "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gloss,.28,.91);",
          )
          .replace(
            "#include <normal_fragment_maps>",
            `
          #include <normal_fragment_maps>
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
          vec3 rx=cross(sy,normal),ry=cross(normal,sx);
          float det=dot(sx,rx);
          float metric=length(sx)/max(length(dFdx(p)),1.e-8);
          vec3 slope=(dFdx(relief)*rx+dFdy(relief)*ry)*sign(det)*metric/max(abs(det),1.e-12);
          normal=normalize(normal-clamp(slope,vec3(-.19),vec3(.19)));
        `,
          )
          .replace(
            "#include <opaque_fragment>",
            `
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          outgoingLight+=amp*diffuseColor.rgb*vec3(.32,.14,.095)*rim;
          #include <opaque_fragment>
        `,
          );
    };
    return mat;
  }
  return { coat };
})();

export { tissue };
