import{v as _}from"./three-C0uel_pf.js";const A=(()=>{const r=_,u={skin:10,Trachea:11,bronchi:11,heart:2,lung:3,muscle:4,diaphragm:4,brain:5,cord:5,bone:6,Liver:7,Kidney:12,Spleen:7,adrenal:7,Pancreas:7,"Thyroid gland":7,pituitary:7,Gallbladder:9,artery:8,vein:8,Stomach:9,colon:9,Jejunum:9,Duodenum:9,Oesophagus:9,Ureter:9,"Urinary bladder":9};let t;function m(){if(t)return t;const e=48,s=8,d=e/s,o=new Uint8Array(e**3*4),n=new Float32Array(s**3*3);let c=194;function i(){return c=Math.imul(1664525,c)+1013904223>>>0,c/4294967296}for(let a=0;a<n.length;a++)n[a]=.12+.76*i();let l=0;for(let a=0;a<e;a++)for(let k=0;k<e;k++)for(let F=0;F<e;F++){const y=F/d,w=k/d,q=a/d;let f=8,g=8;for(let p=(q|0)-1;p<=(q|0)+1;p++)for(let v=(w|0)-1;v<=(w|0)+1;v++)for(let h=(y|0)-1;h<=(y|0)+1;h++){const M=3*((h&7)+s*((v&7)+s*(p&7))),b=(h+n[M]-y)**2+(v+n[M+1]-w)**2+(p+n[M+2]-q)**2;b<f?(g=f,f=b):b<g&&(g=b)}o[l++]=i()*256,o[l++]=Math.min(255,(Math.sqrt(g)-Math.sqrt(f))*500),o[l++]=Math.min(255,Math.sqrt(f)*256),o[l++]=i()*256}return t=new r.Data3DTexture(o,e,e,e),t.format=r.RGBAFormat,t.magFilter=t.minFilter=r.LinearFilter,t.wrapS=t.wrapT=t.wrapR=r.RepeatWrapping,t.needsUpdate=!0,t}function x(e,s,d=1){const o=e.onBeforeCompile,n=!!e.userData.sectionPlane,c={tissueField:{value:m()},kind:{value:u[s]??1},units:{value:d},mapMode:e.userData.mapMode??{value:0}};return e.customProgramCacheKey=()=>n?"atlas-tissue":"lab-tissue",e.onBeforeCompile=(i,l)=>{o.call(e,i,l),Object.assign(i.uniforms,c);const a=`varying vec3 restPoint;
`;i.vertexShader=a+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 restPoint=position;`),i.fragmentShader=a+`
        uniform highp sampler3D tissueField;
        uniform float kind,units;
        #ifndef ATLAS_SURFACE
          uniform float mapMode;
        #endif
      `+i.fragmentShader.replace("#include <color_fragment>",`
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
              float stria=texture(tissueField,vec3(helix*85.,q.y*1.7,q.z*3.5)).r-.5;
              float fine=1.-smoothstep(.0001,.00055,length(fwidth(p)));
              value+=fade*(fibres.a-.5)*.31+fine*stria*.17;
              gloss-=.026;
              tint=vec3(1.04,1.+broad*.62,.97+broad*.8);
            }else if(kind>2.5&&kind<3.5){
              // Lobular mottling and a delicate pleural network.
              vec4 lobes=texture(tissueField,q*10.);
              float seam=1.-smoothstep(.015,.28,lobes.g);
              // Pigment is concentrated along lobular boundaries. The highlight
              // follows the smoother external pleura rather than each speckle.
              float pigment=seam*(.28+.72*mid.a);
              float speckle=smoothstep(.62,.9,pores.b)*(1.-pores.r)*fade;
              value+=.23*(lobes.b-.45)-.34*pigment-.16*speckle+.10*(mid.r-.5);
              gloss+=.022+.045*pigment;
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
            }else if(kind>11.5){
              value+=.13*(mid.b-.5)+.14*grain;
              tint=vec3(1.08,.97+broad*.65,.93+broad*.58);
              gloss-=.03;
            }else if(kind>10.5){
              // Smooth cartilage with fine connective-tissue variation.
              tint=vec3(1.04,1.01,.95)+vec3(.07,.05,.03)*(mid.b-.5);
              gloss-=.028;
              value*=.6;
            }else if(kind>9.5){
              value=broad*.35+grain*.09;
              gloss+=.05;
            }else if(kind>8.5){
              value+=.08*(mid.b-.4);
              tint=mix(vec3(1.02,1.,1.),vec3(.91,.64,.60),.57*(1.-smoothstep(.02,.18,mid.g)));
            }
            else if(kind>7.5){
              // Adventitial grain on the vessel surface. No extra anatomy.
              float grainVessel=(pores.a-.5)*fade;
              value=.48*broad+.08*grainVessel;
              gloss-=.04-.02*grainVessel;
              tint=vec3(1.025,1.+.45*broad,1.+.23*broad);
            }
            relief=(kind>2.5&&kind<3.5?.00013:.00024)*(value+grain*.12);
            gloss=clamp(gloss+.20*broad+.045*grain,-.075,.09);
            diffuseColor.rgb*=max(.32,1.+value)*tint;
          }
        `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+gloss,.28,.91);`).replace("#include <normal_fragment_maps>",`
          #include <normal_fragment_maps>
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
          vec3 rx=cross(sy,normal),ry=cross(normal,sx);
          float det=dot(sx,rx);
          float metric=length(sx)/max(length(dFdx(p)),1.e-8);
          vec3 slope=(dFdx(relief)*rx+dFdy(relief)*ry)*sign(det)*metric/max(abs(det),1.e-12);
          normal=normalize(normal-clamp(slope,vec3(-.19),vec3(.19)));
        `).replace("#include <opaque_fragment>",`
          // Orthographic cameras have parallel view rays, also while zooming.
          vec3 tissueView=isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
          float rim=pow(1.-clamp(dot(normal,tissueView),0.,1.),3.);
          // Soft grazing light, limited to the natural tissue palette.
          float soft=1.-smoothstep(.0,.68,dot(normal,tissueView));
          outgoingLight+=amp*diffuseColor.rgb*(vec3(.30,.14,.09)*rim+vec3(.08,.045,.032)*soft);
          #ifdef ATLAS_SURFACE
            if(!gl_FrontFacing && length(sectionPlane.xyz)>.5)
              outgoingLight*=vec3(.87,.84,.82);
          #endif
          #include <opaque_fragment>
        `)},e}return{coat:x}})();function P(r,u,t){const m=Math.max(1,r*u),x=Math.max(m<42e4?1.4:1,t||1);return Math.min(x,2.75,Math.sqrt(28e5/m),4096/Math.max(1,r,u))}export{P as d,A as t};
