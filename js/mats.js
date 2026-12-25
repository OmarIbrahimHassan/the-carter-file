// Surfaces. Static geometry uses one lean physically-based shader: baked light per vertex plus box-projected reflections.
// Nothing in the scenery pays for real-time lights, which is what keeps ordinary laptops smooth.
import * as THREE from "../vendor/three.module.js";
import {SURF} from "./kit.js";

const TL=new THREE.TextureLoader();export const texBase="assets/tex/";
export const waits=[];
export function tex(n,{srgb=true,rep=true,aniso=8}={}){let ok;const p=new Promise(r=>ok=r);waits.push(p);const t=TL.load(texBase+n+".webp",ok,undefined,()=>ok());if(srgb)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t}
const cache={};const T=(n,o)=>cache[n]||(cache[n]=tex(n,o));
export const BAKE_MAX=6; // baked radiance range stored in 8 bits (square-root encoded)

const VERT_HEAD=`attribute vec3 aBake;attribute vec2 aRm;varying vec3 vBake;varying vec2 vRm;varying vec3 vWp;varying vec3 vWn;
`;
export const env={}; // zone name -> {tex,min,max,pos}
export function zoneUniforms(){return {uBoxMin:{value:new THREE.Vector3(-1e3,-1e3,-1e3)},uBoxMax:{value:new THREE.Vector3(1e3,1e3,1e3)},uBoxPos:{value:new THREE.Vector3()},uGlow:{value:0},uDim:{value:1}}}

/** Baked material for one surface type. zu: uniforms shared by a zone. glow: per-object highlight uniform. */
export function baked(kind,zu,glow){const S=SURF[kind];
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
 if(kind==="leaf"){m.map=T("leaf",{rep:false});m.alphaTest=.45;m.side=THREE.DoubleSide}
 else if(kind!=="solid"){m.map=T(kind);if(["oak","carpet","fabric","moss"].includes(kind)){m.normalMap=T(kind+"_n",{srgb:false});const k={oak:.5,carpet:.9,fabric:.7,moss:1.3}[kind];m.normalScale.set(k,k)}}
 const gu=glow||zu.uGlow;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uBoxMin:zu.uBoxMin,uBoxMax:zu.uBoxMax,uBoxPos:zu.uBoxPos,uGlow:gu,uDim:zu.uDim});
  sh.vertexShader=VERT_HEAD+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   vBake=aBake*aBake*${BAKE_MAX.toFixed(1)};vRm=aRm;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);`);
  sh.fragmentShader=`varying vec3 vBake;varying vec2 vRm;varying vec3 vWp;varying vec3 vWn;uniform vec3 uBoxMin,uBoxMax,uBoxPos;uniform float uGlow,uDim;
`+sh.fragmentShader
   .replace("#include <color_fragment>",`diffuseColor.rgb*=vColor.rgb*vColor.rgb;${kind==="carpet"||kind==="fabric"?"diffuseColor.rgb*=3.1;":""}`)
   .replace("#include <roughnessmap_fragment>",`float roughnessFactor=vRm.x;${S.uv&&["oak","ash","walnut","marble"].includes(kind)?"roughnessFactor*=1.25-.45*dot(diffuseColor.rgb,vec3(.33));":""}`)
   .replace("#include <metalnessmap_fragment>","float metalnessFactor=vRm.y;")
   .replace("#include <lights_fragment_begin>",`GeometricContext geometry;geometry.position=-vViewPosition;geometry.normal=normal;geometry.viewDir=normalize(vViewPosition);vec3 iblIrradiance=vec3(0.);vec3 irradiance=vec3(0.);vec3 radiance=vec3(0.);vec3 clearcoatRadiance=vec3(0.);`)
   .replace("#include <lights_fragment_maps>",`vec3 bk=vBake*uDim;${kind==="leaf"?"bk*=1.15;":""}
#ifdef USE_NORMALMAP
 bk*=clamp(1.+1.1*(dot(normal,normalize((viewMatrix*vec4(.35,1.,.25,0.)).xyz))-dot(normalize(vNormal),normalize((viewMatrix*vec4(.35,1.,.25,0.)).xyz))),.45,1.6);
#endif
#ifdef USE_ENVMAP
 { vec3 rv=reflect(-geometry.viewDir,normal);rv=normalize(mix(rv,normal,material.roughness*material.roughness));rv=inverseTransformDirection(rv,viewMatrix);
   vec3 a=(uBoxMax-vWp)/rv,b=(uBoxMin-vWp)/rv,c=max(a,b);float d=min(min(c.x,c.y),c.z);vec3 dir=vWp+rv*max(d,0.)-uBoxPos;
   radiance+=textureCubeUV(envMap,dir,material.roughness).rgb*envMapIntensity; }
#endif
 float lum=dot(bk,vec3(.3,.6,.1));float occ=clamp(lum*1.6,0.,1.);radiance*=mix(occ,1.,.25);`)
   .replace("#include <lights_fragment_end>",`reflectedLight.indirectDiffuse+=bk*material.diffuseColor;
   {vec3 fab=EnvironmentBRDF(geometry.normal,geometry.viewDir,material.specularColor,material.specularF90,material.roughness);reflectedLight.indirectSpecular+=radiance*fab*uDim;}
   totalEmissiveRadiance+=vec3(1.,.62,.18)*uGlow*(.25+.75*pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),2.));`)
   .replace("#include <aomap_fragment>","")};
 m.customProgramCacheKey=()=>"bk-"+kind;return m}
/** A copy of a material whose surface can break into pieces. code and u come from js/dream.js. */
export function breakable(src,u,code){const m=src.clone(),o=src.onBeforeCompile,k=src.customProgramCacheKey();m.side=THREE.DoubleSide;m.onBeforeCompile=(sh,r)=>{o&&o.call(src,sh,r);Object.assign(sh.uniforms,u);sh.vertexShader=code+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n transformed=brk(transformed);")};m.customProgramCacheKey=()=>"brk-"+k;return m}
export const glowMat=()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:true});return m};

/** Skinned characters: baked ambient sampled around the person (six directions) plus one soft key light that casts the floor shadow. */
export function tuneChar(u){return mesh=>{const src=mesh.material;const m=src.clone();const head=src.name==="head";const hair=src.name==="opacity";m.envMapIntensity=hair?0:head?.18:.35;if(m.normalMap)m.normalScale.set(.9,.9);m.roughness=head?.6:hair?.9:.82;m.metalness=0;
 if(src.name==="opacity"){m.alphaTest=.35;m.transparent=false;m.side=THREE.DoubleSide}
 m.onBeforeCompile=sh=>{sh.uniforms.uAmb=u.uAmb;sh.uniforms.uKey=u.uKey;sh.fragmentShader="uniform vec3 uAmb[6];uniform float uKey;\n"+sh.fragmentShader
  .replace("#include <lights_fragment_begin>",`#include <lights_fragment_begin>
reflectedLight.directDiffuse*=uKey;reflectedLight.directSpecular*=uKey*${hair?".12":head?".45":"1."};`)
  .replace("#include <lights_fragment_maps>",`#include <lights_fragment_maps>
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec3 q=wn*wn;vec3 am=(wn.x>0.?uAmb[0]:uAmb[1])*q.x+(wn.y>0.?uAmb[2]:uAmb[3])*q.y+(wn.z>0.?uAmb[4]:uAmb[5])*q.z;
   iblIrradiance=vec3(0.);irradiance=am*PI;${head?"irradiance+=vec3(.10,.028,.012)*PI*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5)*dot(am,vec3(.4));":""}
   radiance*=clamp(dot(am,vec3(.8)),0.,1.);
   float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);irradiance+=uAmb[2]*rim*.55*PI;}`)};
 m.customProgramCacheKey=()=>"ch-"+src.name;mesh.material=m}}
