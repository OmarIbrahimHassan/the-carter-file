// Turns the zone data from world.js into lean meshes: one draw per surface type, baked light, reflections, glass, sky, screens.
import * as THREE from "../vendor/three.module.js";
import {buildZones,ROOMPOS,LBR,LZ} from "./world.js";
import {baked,glowMat,zoneUniforms,tex,BAKE_MAX,texBase} from "./mats.js";
import {make} from "./signs.js";
export const zones={};let R,scene,pm,dummy,places=[];
const cityT={t:null};
export function initStage(renderer,sc,pl){R=renderer;scene=sc;places=pl;pm=new THREE.PMREMGenerator(R);const rt=new THREE.WebGLCubeRenderTarget(128,{type:THREE.HalfFloatType});dummy=pm.fromCubemap(rt.texture).texture;cityT.t=tex("city",{rep:false})}
const geo=(b,bake,o)=>{const g=new THREE.BufferGeometry(),nv=b.p.length/3;const n8=new Int8Array(nv*4),c8=new Uint8Array(nv*4),r8=new Uint8Array(nv*2);for(let i=0;i<nv;i++){for(let k=0;k<3;k++){n8[i*4+k]=Math.round(b.n[i*3+k]*127);c8[i*4+k]=Math.round(Math.sqrt(Math.min(1,Math.max(0,b.c[i*3+k])))*255)}c8[i*4+3]=255;r8[i*2]=Math.round(Math.min(1,b.r[i*2])*255);r8[i*2+1]=Math.round(b.r[i*2+1]*255)}
 g.setAttribute("position",new THREE.BufferAttribute(b.p,3));g.setAttribute("normal",new THREE.BufferAttribute(n8,4,true));g.setAttribute("uv",new THREE.BufferAttribute(b.u,2));g.setAttribute("color",new THREE.BufferAttribute(c8,4,true));g.setAttribute("aRm",new THREE.BufferAttribute(r8,2,true));
 const bk=new Uint8Array(nv*4);if(bake)for(let i=0;i<nv;i++){bk[i*4]=bake[o+i*3];bk[i*4+1]=bake[o+i*3+1];bk[i*4+2]=bake[o+i*3+2]}else bk.fill(92);g.setAttribute("aBake",new THREE.BufferAttribute(bk,4,true));g.setIndex(new THREE.BufferAttribute(b.i,1));return g};
export const loadZone=(n)=>zones[n]&&zones[n].ready||(zones[n]={name:n,ready:null},zones[n].ready=build(n));
async function build(n){const Z=zones[n];let bake=null,hdr=null;try{const r=await fetch("assets/bake/"+n+".bin");if(r.ok){const ab=await r.arrayBuffer();hdr=new DataView(ab);bake=new Uint8Array(ab)}}catch(_){}
 const z=buildZones([n])[n];Z.z=z;Z.group=new THREE.Group();Z.group.visible=false;Z.props={};Z.screens={};const zu=Z.u=zoneUniforms();const b3=z.box3;if(b3){zu.uBoxMin.value.fromArray(b3[0]);zu.uBoxMax.value.fromArray(b3[1]);zu.uBoxPos.value.fromArray(b3[2])}
 let total=0;for(const m in z.fin)total+=z.fin[m].p.length/3;for(const p in z.finProps)for(const m in z.finProps[p])total+=z.finProps[p][m].p.length/3;if(hdr&&hdr.getUint32(0,true)!==total){console.warn("[bake] "+n+" is out of date, using flat light. Run tools/bake.mjs");bake=null}
 let o=12;const mats={};const add=(fin,parent,glow)=>{for(const m in fin){const b=fin[m];let mat;if(m==="glow")mat=mats.glow||(mats.glow=glowMat());else if(glow){mat=baked(m,zu,glow)}else mat=mats[m]||(mats[m]=baked(m,zu));const g=m==="glow"?glowGeo(b):geo(b,bake,o);o+=b.p.length;const ms=new THREE.Mesh(g,mat);ms.matrixAutoUpdate=false;ms.name=n+":"+m;if(m!=="glow"){mat.envMap=dummy;mat.envMapIntensity=1}parent.add(ms)}};
 add(z.fin,Z.group,null);for(const p in z.finProps){const g=new THREE.Group();const u={value:0};add(z.finProps[p],g,u);const box=new THREE.Box3().setFromObject(g);Z.props[p]={g,glow:u,center:box.getCenter(new THREE.Vector3()),size:box.getSize(new THREE.Vector3())};Z.group.add(g)}
 // ambient probes for the characters
 if(bake){const nx=hdr.getUint16(4,true),nz=hdr.getUint16(6,true);Z.probe={nx,nz,d:bake.subarray(o),...z.probes}}
 // screens and printed matter
 const pg={};for(const s of z.screens){const {t,alpha}=make(s.key,s.w,s.h,places);const m=new THREE.MeshBasicMaterial({map:t,toneMapped:s.lit,transparent:alpha});const q=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),m);q.applyMatrix4(s.m);q.updateMatrix();q.matrixAutoUpdate=false;q.name="screen:"+s.key;
  if(s.lit&&!alpha||s.lit){const e=s.m.elements;const c=amb(Z,e[12],e[14],[e[8],e[9],e[10]]);m.color.setRGB(c[0],c[1],c[2]).multiplyScalar(1.12);if(/^lab[12]/.test(s.key)){m.color.setScalar(1);m.toneMapped=false;q.position.addScaledVector(new THREE.Vector3(s.m.elements[8],s.m.elements[9],s.m.elements[10]),.045);q.updateMatrix()}}else if(!alpha)m.color.setScalar(.92);Z.group.add(q);Z.screens[s.key]=q}
 // glass
 const gm=new THREE.MeshStandardMaterial({color:0xbfd4e2,transparent:true,opacity:.13,roughness:.04,metalness:0,envMap:dummy,envMapIntensity:.9,depthWrite:false});Z.glassM=gm;for(const g of z.glass){const q=new THREE.Mesh(new THREE.PlaneGeometry(g.w,g.h),gm);q.applyMatrix4(g.m);Z.group.add(q)}
 sky(Z,z);
 // floor plane that only shows characters' shadows
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShadowMaterial({opacity:.42,color:0x0a0806}));sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;sh.renderOrder=1;const bx=b3;sh.scale.set(bx[1][0]-bx[0][0],bx[1][2]-bx[0][2],1);sh.position.set((bx[0][0]+bx[1][0])/2,.0145,(bx[0][2]+bx[1][2])/2);Z.group.add(sh);
 scene.add(Z.group);Z.mats=mats;return Z}
const glowGeo=b=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(b.p,3));g.setAttribute("color",new THREE.BufferAttribute(b.c,3));g.setIndex(new THREE.BufferAttribute(b.i,1));return g};
function sky(Z,z){const cm=(k,o={})=>new THREE.MeshBasicMaterial({map:cityT.t,toneMapped:false,fog:false,...o,color:new THREE.Color(k)});const n=Z.name;
 if(n==="lobby"){const g=new THREE.CylinderGeometry(LBR+9,LBR+9,11,40,1,true,268*Math.PI/180-.45,.52+.9);const m=new THREE.Mesh(g,cm(0xffffff,{side:THREE.BackSide}));m.position.set(0,1.7,LZ);Z.group.add(m);const d=new THREE.Mesh(new THREE.CircleGeometry(z.skyDisc.r,48),new THREE.MeshBasicMaterial({color:0xdfeeff,toneMapped:false,side:THREE.DoubleSide}));d.rotation.x=Math.PI/2;d.position.set(0,z.skyDisc.y,LZ);Z.group.add(d)}
 else if(n==="corr"){const m=new THREE.Mesh(new THREE.PlaneGeometry(26,8.2),cm(0xffffff));m.position.set(76,1.7,5);m.rotation.y=-Math.PI/2;Z.group.add(m)}
 else{const i=+n[1]-1,{cx,side}=ROOMPOS[i];const m=new THREE.Mesh(new THREE.PlaneGeometry(34,10.6),cm(z.sky?z.sky.c:0xffffff));if(z.sky)m.material.color.multiplyScalar(z.sky.e);m.position.set(cx,1.7,side<0?-16.5:26.5);m.rotation.y=side<0?0:Math.PI;Z.group.add(m)}}
/** Ambient light at a point for a surface facing n (from the baked probes). */
const tmpA=[0,0,0];export function amb(Z,x,z,n){const c=cube(Z,x,z);if(!c)return [.7,.7,.7];const q=[n[0]*n[0],n[1]*n[1],n[2]*n[2]],a=n[0]>0?0:1,b=n[1]>0?2:3,d=n[2]>0?4:5;return [0,1,2].map(k=>c[a][k]*q[0]+c[b][k]*q[1]+c[d][k]*q[2])}
const C6=[0,1,2,3,4,5].map(()=>[0,0,0]);const inv=new THREE.Matrix4(),vv=new THREE.Vector3();
export function cube(Z,x,z){const p=Z.probe;if(!p)return null;if(p.local){vv.set(x,0,z).applyMatrix4(Z.inv||(Z.inv=Z.z.M0.clone().invert()));x=vv.x;z=vv.z}const fx=Math.max(0,Math.min(p.nx-1.001,(x-p.min[0])/p.step)),fz=Math.max(0,Math.min(p.nz-1.001,(z-p.min[1])/p.step)),i=fx|0,j=fz|0,u=fx-i,v=fz-j;
 for(let f=0;f<6;f++)for(let k=0;k<3;k++){const g=(a,b)=>{const q=p.d[((j+b)*p.nx+i+a)*18+f*3+k]/255;return q*q*BAKE_MAX};C6[f][k]=(g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v}return C6}
/** Capture the finished zone once into a blurred reflection map. */
export function capture(Z,hide=[]){if(Z.env)return;const vis=[];scene.children.forEach(c=>{vis.push([c,c.visible]);c.visible=c===Z.group||c.isLight});const rt=new THREE.WebGLCubeRenderTarget(128,{type:THREE.HalfFloatType});const cc=new THREE.CubeCamera(.05,60,rt);cc.position.copy(Z.u.uBoxPos.value);const gv=Z.group.visible;Z.group.visible=true;Z.group.updateMatrixWorld(true);cc.update(R,scene);Z.env=pm.fromCubemap(rt.texture);rt.dispose();vis.forEach(([c,v])=>c.visible=v);Z.group.visible=gv;
 Z.group.traverse(o=>{if(o.material&&o.material.envMap===dummy)o.material.envMap=Z.env.texture})}
