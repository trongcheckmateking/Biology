import{j as R,V as P,C as ce,e as ue,B as de,l as fe,L as he,Q as me,m as pe}from"./three-DRIfT2UM.js";import{i as H}from"./icons-CZVgWxyy.js";import{c as ge}from"./catalog-CR-5bPX7.js";const be=(()=>{const n=R,h={skin:10,Trachea:11,bronchi:11,heart:2,lung:3,muscle:4,diaphragm:4,brain:5,cord:5,bone:6,Liver:7,Kidney:12,Spleen:7,adrenal:7,Pancreas:7,artery:8,vein:8,Stomach:9,colon:9,Jejunum:9,Duodenum:9,Oesophagus:9,Ureter:9,"Urinary bladder":9};let o;function d(){if(o)return o;const r=48,f=8,g=r/f,u=new Uint8Array(r**3*4),v=new Float32Array(f**3*3);let i=194;function l(){return i=Math.imul(1664525,i)+1013904223>>>0,i/4294967296}for(let t=0;t<v.length;t++)v[t]=.12+.76*l();let e=0;for(let t=0;t<r;t++)for(let p=0;p<r;p++)for(let a=0;a<r;a++){const c=a/g,b=p/g,s=t/g;let y=8,T=8;for(let x=(s|0)-1;x<=(s|0)+1;x++)for(let w=(b|0)-1;w<=(b|0)+1;w++)for(let S=(c|0)-1;S<=(c|0)+1;S++){const k=3*((S&7)+f*((w&7)+f*(x&7))),C=(S+v[k]-c)**2+(w+v[k+1]-b)**2+(x+v[k+2]-s)**2;C<y?(T=y,y=C):C<T&&(T=C)}u[e++]=l()*256,u[e++]=Math.min(255,(Math.sqrt(T)-Math.sqrt(y))*500),u[e++]=Math.min(255,Math.sqrt(y)*256),u[e++]=l()*256}return o=new n.Data3DTexture(u,r,r,r),o.format=n.RGBAFormat,o.magFilter=o.minFilter=n.LinearFilter,o.wrapS=o.wrapT=o.wrapR=n.RepeatWrapping,o.needsUpdate=!0,o}function m(r,f,g=1){const u=r.onBeforeCompile,v=!!r.userData.sectionPlane,i={tissueField:{value:d()},kind:{value:h[f]??1},units:{value:g},mapMode:r.userData.mapMode??{value:0}};return r.customProgramCacheKey=()=>v?"atlas-tissue":"lab-tissue",r.onBeforeCompile=(l,e)=>{u.call(r,l,e),Object.assign(l.uniforms,i);const t=`varying vec3 restPoint;
`;l.vertexShader=t+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 restPoint=position;`),l.fragmentShader=t+`
        uniform highp sampler3D tissueField;
        uniform float kind,units;
        #ifndef ATLAS_SURFACE
          uniform float mapMode;
        #endif
      `+l.fragmentShader.replace("#include <color_fragment>",`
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
              tint=vec3(1.04,1.01,.95);
              value*=.6;
            }else if(kind>9.5){
              value=broad*.35+grain*.09;
              gloss+=.05;
            }else if(kind>8.5){
              value+=.08*(mid.b-.4);
              tint=mix(vec3(1.02,1.,1.),vec3(.91,.64,.60),.57*(1.-smoothstep(.02,.18,mid.g)));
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
          outgoingLight+=amp*diffuseColor.rgb*vec3(.32,.14,.095)*rim;
          #include <opaque_fragment>
        `)},r}return{coat:m}})(),F=ue.smoothstep,j=n=>Math.exp(-n*n),ve=new P(.005,.462,.02),N=new P(.066,-.071,.029).normalize(),q=new P;function ye(n,h){const o=q.copy(n).sub(ve).dot(N),d=1-F(n.y,.46,.502),m=F(o,-.012,.05)*d;if(!h){const f=(1-F(o,-.01,.035))*d;n.x+=(n.x<.003?-.012-n.x:.023-n.x)*.085*f,n.z+=(.01-n.z)*.105*f,n.y-=(n.y-.428)*.13*f;return}q.addScaledVector(N,-o);const r=(F(o,.01,.098)*.19-.047)*d;n.sub(q).addScaledVector(N,.008*d*(1-F(o,.01,.108))),q.applyAxisAngle(N,r).multiplyScalar(1-.13*m),n.add(q)}function xe(n){const h=n.geometry,o=h.attributes.position,d=n.userData.sections,m=new Float32Array(o.count),r=m.slice(),f=m.slice();for(const{index:g,box:u}of d){const v=[],i=u.max.y-u.min.y,l=Array.from({length:44},()=>new de),e=new P;for(let t=0;t<o.count;t++)h.attributes.zone.array[4*t+3]===g&&(e.fromBufferAttribute(o,t),m[t]=(u.max.y-e.y)/i,v.push(t),l[Math.round(m[t]*43)].expandByPoint(e));for(const t of v){const p=Math.round(m[t]*43);l[p].getCenter(e),r[t]=o.getX(t)-e.x,f[t]=o.getZ(t)-e.z,g===1&&(m[t]+=.115)}}return(g,u,v)=>{const i=m[v]-(u/11*1.46-.19),l=-.44*j(i/.099)+.24*j((i-.14)/.102);g.x+=r[v]*l,g.z+=f[v]*l}}const te=new ce([[.058,.36,.025],[.066,.317,.034],[.05,.294,.049],[.032,.278,.063],[.018,.27,.069],[.002,.273,.063]].map(n=>new P(...n)));function we(n){const{index:h,attributes:{position:o,normal:d}}=n.geometry,m=o.count,r=Array.from({length:m},()=>[]),f=new Float32Array(m).fill(1/0),g=new Uint8Array(m),u=new P,v=new P;for(let a=0;a<h.count;a+=3)for(let c=0;c<3;c++){const b=h.array[a+c],s=h.array[a+(c+1)%3];r[b].push(s)}const i=n.name==="Duodenum"?[[-.02,.288,.051]]:n.name==="Jejunum"?[[.018,.23,.043]]:[[-.005,.07,-.039],[-.088,.069,.01],[.095,.239,-.002],[-.074,.234,.049]],l=[];for(const[a,c]of n.userData.sections.entries()){const b=new P(...i[a]);let s,y=1/0;for(let T=c.start;T<c.start+c.count;T++){const x=h.array[T],w=u.fromBufferAttribute(o,x).distanceToSquared(b);w<y&&(y=w,s=x)}f[s]=0,l.push(s),g[s]=1}for(let a=0;a<l.length;a++){const c=l[a];g[c]=0,u.fromBufferAttribute(o,c);for(const b of r[c]){const s=f[c]+u.distanceTo(v.fromBufferAttribute(o,b));s+1e-7>=f[b]||(f[b]=s,g[b]||(g[b]=1,l.push(b)))}}const e=d.clone();for(let a=0;a<m;a++){u.fromBufferAttribute(d,a);for(const c of r[a])u.add(v.fromBufferAttribute(d,c));u.multiplyScalar(-1/(r[a].length+1)),e.setXYZ(a,u.x,u.y,u.z)}const t=n.name==="Duodenum",p=n.name==="colon";return[t?10:2,(a,c,b)=>{const s=f[b];if(!Number.isFinite(s))return;const y=t?j((s-.194*c/9)/.026):(.5+.5*Math.cos(s*2*Math.PI/(p?.088:.096)+c*Math.PI))**2;a.addScaledVector(v.fromBufferAttribute(e,b),y*(p?.0022:.0027))}]}function Te(n){const h=n.name;if(["Duodenum","Jejunum","colon"].includes(h))return we(n);if(h==="Gallbladder"){const o=new P(-.028,.303,.037),d=new P(-.024,-.041,.041).normalize();return[1,m=>{const r=q.copy(m).sub(o).dot(d);q.addScaledVector(d,-r);const f=F(r,.009,.036);m.addScaledVector(q,-.25*f).addScaledVector(d,-.128*f*r)}]}if(h==="heart")return[2,ye];if(h==="Oesophagus"||h==="Ureter")return[12,xe(n)];if(h==="Stomach"){const o=te.getSpacedPoints(9),d=o.map((m,r)=>te.getTangentAt(r/9));return[10,(m,r)=>{const f=q.copy(m).sub(o[r]),g=f.dot(d[r]);f.addScaledVector(d[r],-g),m.addScaledVector(f,-.26*j(g/.017)*j(f.length()/.063))}]}return h==="Urinary bladder"?[1,o=>{const d=F(o.y,-.026,.012)*(1-.85*F(-o.z,.011,.033));o.x*=1+.18*d,o.z*=1+.2*d,o.y+=.025*d}]:[1,o=>{const m=h==="diaphragm"?F(o.y,.247,.397):F(.576-o.y,.012,.205),r=m*F(Math.abs(o.x),.009,.11);o.x*=1+.058*r,o.z*=1+.071*m,o.y-=m*(.021-.006*r)}]}function Ae(n,h,o,d=()=>{},m){h.innerHTML=`
   <div class="cycleTitle"><b></b><span></span></div>
   <div class="transport">
     <button class="run" aria-pressed="false" type="button"></button>
     <input type="range" min="0" max="1000" value="0" aria-label="Vị trí trong chu kỳ">
     <select aria-label="Tốc độ mô phỏng"><option value=".25">0,25×</option><option value=".5">0,5×</option><option value="1">1×</option><option value="2">2×</option></select>
     <button type="button" class="rewind" title="Về đầu chu kỳ" aria-label="Về đầu chu kỳ"></button>
   </div>`;const r=x=>h.querySelector(x),f=r(".run"),g=r("input"),u=r("select"),v=r("span");let i,l,e=0,t=null,p=0;const a=r(".rewind");H(a,"rotate-ccw","");function c(){cancelAnimationFrame(t),t=null,f.setAttribute("aria-pressed","false"),H(f,"play","Phát")}function b(){const x=l.phases.findLast(w=>w[0]<=e)[1];v.textContent!==x&&(v.textContent=x),g.value=Math.round(1e3*e),g.setAttribute("aria-valuetext",x+" · "+Math.round(e*100)+"%")}function s(){i.seek?i.seek(e):n.move(i,e),m?.(e),b(),o()}function y(x){x-p>=1e3/36&&(e=(e+(x-p)*Number(u.value)/l.period)%1,p=x,s()),t=requestAnimationFrame(y)}f.onclick=()=>{if(t!==null)return c();d(),i&&(s(),p=performance.now(),f.setAttribute("aria-pressed","true"),H(f,"pause","Dừng"),t=requestAnimationFrame(y))},g.oninput=()=>{c(),d(),e=Number(g.value)/1e3,s()},a.onclick=()=>{c(),e=0,s()},document.addEventListener("visibilitychange",()=>{document.hidden&&c()});function T(x){x!==i&&(c(),i?.morphTargetInfluences&&i.morphTargetInfluences.fill(0),e=0,l=x?.cycle??n.cycles[x?.name],i=l?x:null,h.hidden=!i,i&&(r("b").textContent=l.title+" · mô phỏng",u.value=i.name==="heart"?".5":"1",b()))}return{show:T,pause:c,get phase(){return e}}}const Me=(()=>{const n=R,h=n.MathUtils.smoothstep,o=(i,l,e,t,p)=>h(i,l,e)*(1-h(i,t,p)),d=i=>i<.4?h(i,0,.4):1-h(i,.4,1),m={title:"Nhịp thở",period:5e3,phases:[[0,"Hít vào"],[.4,"Thở ra"]],weights:(i,l)=>{i[0]=d(l)}},r={title:"Nhu động",period:6700,phases:[[0,"Đoạn trên"],[.36,"Đoạn giữa"],[.64,"Đoạn dưới"],[.92,"Thư giãn"]]},f={title:"Co phân đoạn",period:6e3,phases:[[0,"Nhóm thứ nhất"],[.5,"Nhóm xen kẽ"]],weights(i,l){i[0]=o(l,0,.2,.29,.5),i[1]=o(l,.5,.7,.79,1)}},g={Jejunum:f,colon:{...f,title:"Co túi kết tràng",period:11e3},Duodenum:{...r,title:"Sóng tá tràng",phases:[[0,"Đoạn gần"],[.32,"Đoạn xuống"],[.55,"Đoạn ngang"],[.76,"Đoạn lên"]]},Gallbladder:{title:"Tống mật",period:1e4,phases:[[0,"Co thành"],[.45,"Chứa ít mật"],[.62,"Tái đầy"]],weights(i,l){i[0]=o(l,0,.45,.62,1)}},heart:{title:"Chu kỳ tim",period:800,phases:[[0,"Nhĩ co"],[.14,"Thất co đẳng tích"],[.21,"Tống máu"],[.49,"Thất giãn đẳng tích"],[.58,"Đổ đầy thất"]],weights(i,l){i[0]=o(l,0,.105,.14,.29),i[1]=o(l,.2,.46,.54,.87)}},lung:m,bronchi:m,diaphragm:m,Oesophagus:r,Ureter:{...r,period:7600},Stomach:{...r,period:2e4,title:"Sóng co dạ dày",phases:[[0,"Thân vị"],[.43,"Tiến về hang vị"],[.78,"Co vùng hang vị"],[.94,"Thư giãn"]]},"Urinary bladder":{title:"Bàng quang",period:11e3,phases:[[0,"Tích trữ"],[.67,"Căng đầy"],[.76,"Tống xuất"]],weights(i,l){i[0]=o(l,0,.67,.76,1)}}};function u(i){if(i.morphTargetInfluences?.length)return;const[l,e]=Te(i),t=i.geometry,p=t.attributes.position,a=new n.Vector3;t.dispose(),t.morphTargetsRelative=!0,t.morphAttributes={position:[],normal:[]};for(let c=0;c<l;c++){const b=new n.BufferGeometry,s=p.clone();b.setIndex(t.index),b.setAttribute("position",s);for(let y=0;y<s.count;y++)a.fromBufferAttribute(p,y),e(a,c,y),s.setXYZ(y,a.x,a.y,a.z);b.computeVertexNormals();for(const y of["position","normal"]){const T=b.attributes[y],x=t.attributes[y];for(let w=0;w<T.array.length;w++)T.array[w]-=x.array[w];t.morphAttributes[y].push(T)}}t.computeBoundingBox(),t.computeBoundingSphere(),i.updateMorphTargets(),i.material.needsUpdate=!0}function v(i,l){u(i);const e=i.morphTargetInfluences,t=g[i.name];if(t.weights)t.weights(e,l);else{const p=l*(e.length-1),a=o(l,0,.085,.914,1);for(let c=0;c<e.length;c++)e[c]=a*Math.max(0,1-Math.abs(p-c))}}return{cycles:g,move:v,breath:d,prepare:u}})();function Fe(n,h,o,d){return Ae(Me,n,h,o,d)}function Pe(n=128,h=96){const o=[];for(let d=0;d<=n;d++){const m=Math.PI*d/n,r=Math.sin(m);o.push(new fe(1.94*r,-Math.cos(m)*(.19+1.37*r*r-.64*r**4)))}return new he(o,h)}const{catalog:Z}=ge,qe=(()=>{const n=R,h={diaphragm:[11355963,.49],Pancreas:[15051632,.51],Gallbladder:[7901267,.34],Oesophagus:[12154472,.45],Ureter:[14132107,.39],"Urinary bladder":[13339265,.41],Duodenum:[13075824,.42],pituitary:[13601656,.43],"Thyroid gland":[9651772,.41],heart:[10894133,.44],lung:[13468291,.45],Trachea:[14862772,.57],bronchi:[14728611,.54],brain:[14199964,.49],bone:[15521719,.67],muscle:[10696235,.46],skin:[7711919,.73],Kidney:[9844785,.29],Liver:[7942449,.34],Spleen:[8405075,.32],Stomach:[13531493,.34],colon:[12546912,.38],Jejunum:[13076080,.36],cord:[15258019,.55],vein:[5851230,.4],artery:[12599093,.38],adrenal:[15115861,.46]},o={"Tĩnh mạch tim":5323088,"Động mạch vành":13848884,"Tĩnh mạch chủ trên":6902636,"Động mạch chủ":13071184,"Tĩnh mạch phổi":9918291,"Thân và nhánh động mạch phổi":9536148,"Các lá van có trong mẫu":15653301,"Cơ nhú":9122611,"Tâm nhĩ phải":9453887,"Tâm nhĩ trái":11159865,"Tâm thất trái":10959922,"Tâm thất phải":11554116,"Túi hoạt dịch":14993839,"Gân và mạc":14468789,"Thân não":13874062,"Thể chai":16113608,"Tiểu não":12485495,"Chất trắng đại não":15521721,"Thùy trên phải":14259081,"Thùy trên trái":14257797,"Thùy giữa phải":13665149,"Thùy dưới phải":12547435,"Thùy dưới trái":12547435},d=[15839074,4767665,14645619,9612784,13080793,15061368,7123407,13206373,7779966];function m(e){const[t,p]=h[e]||[Z[e][2],.43],a=new n.MeshStandardMaterial({color:16777215,roughness:p,vertexColors:!0,side:n.DoubleSide}),c=a.userData={hiddenZones:{value:new Float32Array(24)},partIndex:{value:-1},mapMode:{value:0},sectionPlane:{value:new n.Vector4(0,0,0,-1)}};return a.defines={...a.defines,ATLAS_SURFACE:1},a.onBeforeCompile=b=>{Object.assign(b.uniforms,c);const s=`varying vec3 surfacePoint; varying vec4 areaTint;
`;b.vertexShader=s+`attribute vec4 zone;
`+b.vertexShader.replace("#include <morphtarget_vertex>",`#include <morphtarget_vertex>
surfacePoint=transformed;areaTint=zone;`),b.fragmentShader=s+`
      uniform float partIndex,mapMode;
      uniform vec4 sectionPlane;
      uniform float hiddenZones[24];

    `+b.fragmentShader.replace("#include <clipping_planes_fragment>",`
      #include <clipping_planes_fragment>
      if(hiddenZones[int(areaTint.a*255.+.5)]>0.5||dot(vec4(surfacePoint,1.),sectionPlane)>0.) discard;
    `).replace("#include <color_fragment>",`
      #include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,areaTint.rgb,mapMode);
      if(partIndex>=0.){
        bool chosen=abs(areaTint.a*255.-partIndex)<.45;
        diffuseColor.rgb=chosen?mix(diffuseColor.rgb,vec3(.94,.49,.08),.58):diffuseColor.rgb*.27;
      }
    `)},be.coat(a,e),{mat:a,base:t}}function r(e,t){const a=new Uint8Array(884736),c=s=>Math.round(t[s]*500+32)+96*(Math.round((t[s+1]-.37)*500+6)+96*Math.round(t[s+2]*500+23));let b=0;for(const[s,y]of e){if(s==="Động mạch vành"||s==="Tĩnh mạch tim")for(let T=b;T<b+y;T++){const x=c(3*T);for(let w=-2;w<=2;w++)for(let S=-2;S<=2;S++)for(let k=-2;k<=2;k++){const C=x+k+96*(S+96*w),I=145-22*(k*k+S*S+w*w);I>a[C]&&(a[C]=I)}}b+=y}return s=>(a[c(s*3)]||0)/255}function f(e){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(e);const t=atob(e),p=new Uint8Array(t.length);for(let a=0;a<t.length;a++)p[a]=t.charCodeAt(a);return p}async function g(e,[t,p,a]){const c=f(p),b=await new Response(new Response(c).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),s=t.reduce((M,A)=>M+A[1],0),y=t.reduce((M,A)=>M+A[2],0),T=new Int16Array(b,0,s*3),x=new Float32Array(s*3);for(let M=0;M<3;M++){let A=0;for(let z=0;z<s;z++)A=A+T[M*s+z]<<16>>16,x[3*z+M]=A/32e3}const w=new Uint8Array(b,s*6,s),S=new Uint8Array(b,s*7),k=s>=65536?new Uint32Array(y):new Uint16Array(y);let C=0,I=0;for(let M=0;M<y;M++){let A=S[C++];if(A&128&&(A=A&127|S[C++]<<7),A&16384&&(A=A&16383|S[C++]<<14),I+=A>>>1^-(A&1),I<0||I>=s)throw Error("Invalid index in "+e);k[M]=I}if(C!==S.length)throw Error("Invalid stream for "+e);const U=new n.BufferGeometry,X=new n.BufferAttribute(x,3);U.setAttribute("position",X),U.setIndex(new n.BufferAttribute(k,1)),U.computeVertexNormals(),U.computeBoundingBox();const L=new Uint8Array(s*3),V=new Uint8Array(s*4),{mat:ne,base:oe}=m(e);let E=0,Y=0;const W=e==="heart"?r(t,x):null,re=new n.Color(15185005),ie=new n.Color,Q=t.map(([M,A,z],G)=>{const ae=W&&M.startsWith("Tâm "),$=new n.Color(o[M]??oe),K=new n.Color(t.length===1?Z[e][2]:d[G%d.length]),ee=new n.Box3,se=new n.Vector3;for(let B=E;B<E+A;B++){ee.expandByPoint(se.fromBufferAttribute(X,B));const D=w[B]/255,J=ae?ie.copy($).lerp(re,W(B)*D):$;L[3*B]=Math.round(255*J.r*D),L[3*B+1]=Math.round(255*J.g*D),L[3*B+2]=Math.round(255*J.b*D),V[4*B]=Math.round(255*K.r*D),V[4*B+1]=Math.round(255*K.g*D),V[4*B+2]=Math.round(255*K.b*D),V[4*B+3]=G}const le={name:M,box:ee,start:Y,count:z,index:G,first:E,size:A};return Y+=z,E+=A,le});U.setAttribute("color",new n.BufferAttribute(L,3,!0)),U.setAttribute("zone",new n.BufferAttribute(V,4,!0));const O=new n.Mesh(U,ne);return O.name=e,O.userData.sections=Q,O.userData.vesselOffset=Q[a]?.start,O}const u=new Map;async function v(e){if(!Object.hasOwn(Z,e))throw Error("Unknown layer "+e);const t="geometry/"+e.replaceAll(" ","_")+".js";let p;{const c=await fetch(t);if(!c.ok)throw Error("Missing layer "+e);p=await c.text()}const a="atlasData["+JSON.stringify(e)+"]=";if(!p.startsWith(a)||!p.trimEnd().endsWith(";"))throw Error("Invalid layer "+e);return g(e,JSON.parse(p.trimEnd().slice(a.length,-1)))}function i(e){return u.has(e)||u.set(e,v(e).catch(t=>{throw u.delete(e),t})),u.get(e)}function l(e){const t=e.faceIndex*3;return e.object.userData.sections.find(p=>p.start<=t&&t<p.start+p.count)}return{mesh:i,regionAt:l}})();let _=null;function Se(){cancelAnimationFrame(_),_=null}function Ie(n,h,o,d){Se();const m=performance.now(),r=n.quaternion.clone(),f=new me().setFromEuler(new pe(h,o,0));if(matchMedia("(prefers-reduced-motion: reduce)").matches){n.rotation.set(h,o,0),d();return}function g(u){const v=Math.min(1,Math.max(0,(u-m)/360));n.quaternion.slerpQuaternions(r,f,v*v*(3-2*v)),v<1?_=requestAnimationFrame(g):(n.rotation.set(h,o,0),_=null),d()}_=requestAnimationFrame(g)}function Ue(n){const h=R;n.add(new h.HemisphereLight(16774637,11902896,1.07));for(const[o,d,m,r,f]of[[-3,5,4,16773343,2.1],[3,1,-3,14806527,2.42],[4,0,3,16772318,.78],[-3,-3,1,16757909,.24]]){const g=new h.DirectionalLight(r,f);g.position.set(o,d,m),n.add(g)}}function ze(n,{rotate:h,transform:o,tap:d,reset:m}){const r=new Map;let f,g,u;const v=(e,t)=>Math.hypot(e.x-t.x,e.y-t.y),i=e=>({x:e.clientX,y:e.clientY}),l=()=>{const[e,t]=r.values();return{x:(e.x+t.x)/2,y:(e.y+t.y)/2,span:Math.max(4,v(e,t))}};n.onpointerdown=e=>{e.button>1||(n.setPointerCapture(e.pointerId),f=i(e),r.set(e.pointerId,f),g=r.size>1||e.button===1,g&&(u=null))},n.onpointermove=e=>{const t=r.get(e.pointerId);if(!t)return;const p=i(e);if(r.size>1){const b=l();r.set(e.pointerId,p);const s=l();o(s.span/b.span,s.x-b.x,s.y-b.y,b.x,b.y);return}if(!g&&v(f,p)<(e.pointerType==="touch"?7:4))return;g=!0,u=null,r.set(e.pointerId,p);const a=p.x-t.x,c=p.y-t.y;e.shiftKey||e.buttons&4?o(1,a,c,t.x,t.y):h(a,c)},n.onpointerup=e=>{if(!r.delete(e.pointerId)||r.size||g)return;const t=i(e),p=u&&u.type===e.pointerType&&e.timeStamp-u.time<380&&v(t,u)<22;u=p?null:{...t,time:e.timeStamp,type:e.pointerType},d(e,!!p)},n.onpointercancel=n.onlostpointercapture=e=>{r.delete(e.pointerId)&&(g=!0,u=null)},n.onwheel=e=>{e.preventDefault();const t=e.deltaMode===1?16:e.deltaMode===2?n.clientHeight:1;o(Math.exp(-e.deltaY*t*(e.ctrlKey?.009:.0013)),0,0,e.clientX,e.clientY)},n.tabIndex=0,n.onkeydown=e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;const t={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key];if(t)e.shiftKey?o(1,...t):h(...t);else if(["+","=","-"].includes(e.key))o(e.key==="-"?1/1.25:1.25,0,0);else if(e.key==="Home")m();else return;e.preventDefault()}}function De(n,h,o,d,m,r,f,g){const u=n.getBoundingClientRect(),v=f===void 0?0:f-u.left-u.width/2,i=g===void 0?0:g-u.top-u.height/2;h.x+=o*(m+(1-d)*v),h.y-=o*(r+(1-d)*i)}export{qe as a,Ie as b,ze as c,Fe as d,Ue as l,De as o,Me as p,Pe as r,Se as s,be as t};
