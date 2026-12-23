// The 3D runtime: renderer, player movement, camera, interaction, colleagues, adaptive quality.
import * as THREE from "../vendor/three.module.js";
import {ROOMS} from "./content.js";
import {S,TRACK} from "./state.js";
import {ROOMPOS,LBR,LZ,TZ,VOISZ,SPX,SPZ,SPRY,RCX,RCZ,RCRY,CH} from "./world.js";
import {initStage,loadZone,zones,capture,cube} from "./stage.js";
import {tuneChar,waits} from "./mats.js";
import {makePerson,loadModel,loadPack} from "./people.js";
import {SFX} from "./audio.js";
const PI=Math.PI,$=s=>document.querySelector(s);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),adiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const REDUCED=matchMedia("(prefers-reduced-motion:reduce)").matches;

ROOMS.forEach((r,i)=>{const {cx,side}=ROOMPOS[i];r.cx=cx;r.side=side;const dz=side<0?2:8;r.L=(x,z)=>[cx+(side<0?-x:x),dz+(side<0?-z:z)]});

/* ---------- where things are (room-local metres: door at z=0, windows at z=10) ---------- */
const REACH=[{mon:[-1.6,8.3],tray:[.6,3.85],pin:[-4.9,4.6],frame:[4.75,7.2],box:[4.7,1.45]},{cal:[-4.8,4.2],bill:[-2.2,6.6],inv:[-3.6,6.6],reg:[-.2,8.4],box:[4.7,1.45]},{term:[-.2,5.75],vm:[-2.45,5.75],wb:[-4.8,3.6],qp:[4.35,3]},{req:[-.3,5.6],vn:[-1.05,5.6],rec:[.85,5.6],fee:[4.8,4.4],box:[-4.7,1.5]},{tv:[0,8.6],invite:[-.6,2.95],chat:[2.3,5.7],notes:[-2.3,6.9],box:[1.35,8.7]}];
const LOOK=[{tray:"pack",mon:"mon",pin:"famday"},{cal:"cal",bill:"log",inv:"card",reg:"reg"},{term:"portal",wb:"wb",qp:"quote"},{req:"note4",vn:"phone4",rec:"receipt",fee:"fee"},{tv:"tv",invite:"invite",chat:"chat",notes:"notes"}];
const BLOCKS=[[[-1.75,4.25,1.75,7.0],[5.5,6.1,6,8.3],[5.3,.85,6,2.05],[-3.3,9.4,-.1,10],[-5.5,8.8,-4.9,9.5],[-5.5,.55,-5,1.15]],[[-4.25,7.15,-.95,8.95],[3.8,3,5,5.8],[1.85,3.55,3.35,5],[1,2.4,1.7,3.1],[1,5.75,1.7,6.45],[5.3,.85,6,2.05]],[[-4.6,6.25,-2.4,7.3],[-1.1,6.25,1.1,7.3],[2.4,6.25,4.6,7.3],[-3.65,5.7,-3.1,6.25],[.9,5.5,1.4,6],[3.2,5.6,3.8,6.3],[4.95,2.6,5.7,3.4],[2.1,1.1,4.3,1.9],[5.5,6.8,6,8.6]],[[-1.3,6.15,1.3,7.3],[1.5,5.5,2.05,6.05],[-4.9,7.4,-2.9,8.45],[-4.25,6.8,-3.55,7.5],[5.25,6.9,6,8.5],[-6,.9,-5.3,2.1]],[[-1.15,3.55,1.15,7.65],[-1.8,4,1.8,7.2],[-1.7,9.3,1.7,10]]];
const circ=[[0,TZ,2.42],[SPX,SPZ,1.55],[RCX,RCZ,1.85],[-6.75,8.35,1.75],[6.8,9.2,1.7]],hallRect=[[-3.4,3.4,-9,-6.65],[31.6,33.7,1.5,2.55],[15.5,17.5,7.45,8.5],[61,63,1.5,2.55],[63.6,66,2,8]];
let blocks=[];const people=[];
const inHall=(x,z)=>x>=11?(x<=65.4&&z>=2.42&&z<=7.58):(x>9.4&&z>2.7&&z<7.3)||(Math.hypot(x,z-LZ)<LBR-.7);
export function ok(x,z){if(S.inside>=0){const r=ROOMS[S.inside],p=r.side<0?[-(x-r.cx),2-z]:[x-r.cx,z-8];if(p[0]<-5.65||p[0]>5.65||p[1]<.4||p[1]>9.6)return false;for(const [a,b,c,d] of BLOCKS[S.inside])if(p[0]>a-.28&&p[0]<c+.28&&p[1]>b-.28&&p[1]<d+.28)return false}
 else{if(!inHall(x,z))return false;for(const [a,b,r] of circ)if(Math.hypot(x-a,z-b)<r+.26)return false;for(const [a,b,c,d] of hallRect)if(x>a-.28&&x<b+.28&&z>c-.28&&z<d+.28)return false}
 for(const p of people)if(p.solid&&p.zoneOn()&&Math.hypot(x-p.root.position.x,z-p.root.position.z)<.52)return false;return true}

/* ---------- renderer ---------- */
export let renderer,scene,camera,hero=null,sun;export const ui={};
export function initGL(){const cv=document.createElement("canvas");const gl=cv.getContext("webgl2",{antialias:true,powerPreference:"high-performance",alpha:false,stencil:false});if(!gl)return false;
 renderer=new THREE.WebGLRenderer({canvas:cv,context:gl,antialias:true});THREE.ColorManagement.legacyMode=false;renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 cv.id="world";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);scene=new THREE.Scene();scene.background=new THREE.Color(0xdfe6ee);camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.06,140);
 sun=new THREE.DirectionalLight(0xfff4e6,1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:16});scene.add(sun,sun.target);
 initStage(renderer,scene,ROOMS.map(r=>r.place));applySize();addEventListener("resize",applySize);cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ui.lost&&ui.lost()});return true}

/* ---------- quality: starts at a sensible level, then follows the real frame rate ---------- */
const LV=[{pr:.62,sh:0},{pr:.8,sh:512},{pr:1,sh:1024},{pr:1.35,sh:1024},{pr:2,sh:2048}];
export const Q={mode:"auto",lv:2,fps:60,_t:0,_n:0,_hold:3,_bad:0,_good:0};try{Q.mode=localStorage.getItem("cc-quality")||"auto"}catch(_){}
export function setQuality(m){Q.mode=m;try{localStorage.setItem("cc-quality",m)}catch(_){}Q.lv={low:0,medium:2,high:4}[m]??2;Q._hold=2;applySize()}
if(Q.mode!=="auto")Q.lv={low:0,medium:2,high:4}[Q.mode]??2;
export function applySize(){if(!renderer)return;const q=LV[Q.lv],w=innerWidth,h=innerHeight;let pr=Math.min(devicePixelRatio||1,2)*Math.min(1,q.pr);if(q.pr>1)pr=Math.min(devicePixelRatio||1,q.pr);const cap=Math.sqrt(3.2e6/(w*h));renderer.setPixelRatio(Math.min(pr,cap));renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();sun.castShadow=q.sh>0;if(q.sh&&sun.shadow.mapSize.x!==q.sh){sun.shadow.mapSize.set(q.sh,q.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}viewShift(shift)}
function govern(dt){Q._t+=dt;Q._n++;if(Q._t<1)return;Q.fps=Q._n/Q._t;Q._t=Q._n=0;if(Q.mode!=="auto"||document.hidden)return;if(Q._hold>0){Q._hold--;return}if(Q.fps<42){if(++Q._bad>=2&&Q.lv>0){Q.lv--;Q._bad=0;Q._good=-20;Q._hold=2;applySize()}}else{Q._bad=0;if(Q.fps>57&&++Q._good>=8&&Q.lv<4){Q.lv++;Q._good=0;Q._hold=2;applySize()}}}

/* ---------- people ---------- */
const charU=()=>({uAmb:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector3(.5,.5,.5))},uKey:{value:.9}});
const lum=c=>c[0]*.3+c[1]*.6+c[2]*.1;
function lightPerson(p){const Z=p.zone();if(!Z||!Z.probe)return;const c=cube(Z,p.root.position.x,p.root.position.z);for(let k=0;k<6;k++)p.u.uAmb.value[k].set(c[k][0],c[k][1],c[k][2]);p.u.uKey.value=clamp(lum(c[2])*1.15+.12,.15,1.25)}
const zoneName=()=>S.inside>=0?"r"+(S.inside+1):hero&&hero.root.position.x<10.6?"lobby":"corr";
export async function setHero(model){const u=charU();const p=await makePerson(model,null,tuneChar(u));p.u=u;p.zone=()=>zones[zoneName()];if(hero){p.root.position.copy(hero.root.position);p.root.rotation.y=hero.root.rotation.y;scene.remove(hero.root)}else{p.root.position.set(0,0,1.4);p.root.rotation.y=PI}p.onStep=run=>{if(!S.ov)SFX.step(S.inside<0?"stone":S.inside<2?"wood":"carpet",run>.5)};hero=p;scene.add(p.root);yaw=p.root.rotation.y;return p}
/** Colleagues: zone, model, position, facing, behaviour. */
const CAST={
 lobby:[{m:"recep",x:RCX-Math.sin(RCRY)*.85,z:RCZ-Math.cos(RCRY)*.85,ry:RCRY,acts:["idle","listen","idle2","think"]},{m:"david",x:3.05,z:-3.9,ry:-2.0+PI,acts:["talk","present","talk2","talk3"],id:"david",lip:1,face:"col_d"},{m:"col_d",x:4.15,z:-3.3,ry:-2.0,acts:["listen","nod","listen"],id:"col_d",face:"david"},{m:"col_a",x:-6.55,z:7.62,ry:2.36+PI,acts:["sit","sit2","sitThink"],sit:1},{m:"col_c",x:-2.6,z:10.9,ry:1.2,acts:["text","idle","text"]}],
 corr:[{m:"col_b",x:30,z:6.3,ry:PI/2,walk:[[17,6.2],[58,6.2],[58,3.7],[17,3.7]]},{m:"col_a",x:43.5,z:6.9,ry:PI*.85,acts:["text","idle2","text"]}],
 r2:[{m:"recep",x:-2.6,z:8.55,ry:PI,acts:["idle","listen","idle3"]}],
 r3:[{m:"col_d",x:3.5,z:5.92,ry:0,acts:["sit","sitThink","sit2"],sit:1,type:1}],
 r4:[{m:"col_c",x:-3.9,z:7.12,ry:0,acts:["sit","sit2","sitThink"],sit:1,type:1}]};
export async function populate(zn){const Z=zones[zn];if(!Z||Z.cast)return Z&&Z.cast;Z.cast=Promise.all((CAST[zn]||[]).map(async d=>{const u=charU();const p=await makePerson(d.m,null,tuneChar(u));p.u=u;p.d=d;let x=d.x,z=d.z,ry=d.ry;if(zn[0]==="r"){const r=ROOMS[+zn[1]-1];[x,z]=r.L(d.x,d.z);if(r.side<0)ry+=PI}p.root.position.set(x,0,z);p.root.rotation.y=ry;p.ry0=ry;p.zone=()=>Z;p.zoneOn=()=>Z.group.visible;p.solid=!d.sit&&!d.walk;p.wp=1;p.tm=0;p.ai=0;p.name=d.id||d.m;p.shadowOn=!d.sit;Z.group.add(p.root);people.push(p);if(d.acts)p.play(d.acts[0],{fade:.1,at:Math.random()*4});lightPerson(p);p.update(.05);return p}));return Z.cast}
let typeT=0;
function tickPeople(dt,t){for(const p of people){if(!p.zoneOn())continue;const d=p.d,pos=p.root.position,dh=hero?Math.hypot(pos.x-hero.root.position.x,pos.z-hero.root.position.z):9,dc=pos.distanceTo(camera.position);if(dc>34)continue;
  p.acc=(p.acc||0)+dt;if(dc>14&&(p.odd=!p.odd))continue;const h=p.acc;p.acc=0;
  if(p.path){const [tx,tz]=p.path[0],dx=tx-pos.x,dz=tz-pos.z,l=Math.hypot(dx,dz);if(l<.3){p.path.shift();if(!p.path.length){p.path=null;p.speed=0;p.gone&&(p.root.visible=false,p.solid=false)}}else{p.speed=damp(p.speed,1.45,4,h);p.root.rotation.y+=adiff(Math.atan2(dx,dz),p.root.rotation.y)*(1-Math.exp(-5*h));pos.x+=Math.sin(p.root.rotation.y)*p.speed*h;pos.z+=Math.cos(p.root.rotation.y)*p.speed*h}}
  else if(d.walk){const [tx,tz]=d.walk[p.wp],dx=tx-pos.x,dz=tz-pos.z,l=Math.hypot(dx,dz);if(l<.5)p.wp=(p.wp+1)%d.walk.length;const stop=dh<1.15&&hero&&Math.abs(adiff(Math.atan2(hero.root.position.x-pos.x,hero.root.position.z-pos.z),p.root.rotation.y))<1;p.speed=damp(p.speed,stop?0:1.3,5,h);p.root.rotation.y+=adiff(Math.atan2(dx,dz),p.root.rotation.y)*(1-Math.exp(-3.5*h));pos.x+=Math.sin(p.root.rotation.y)*p.speed*h;pos.z+=Math.cos(p.root.rotation.y)*p.speed*h}
  else{p.tm-=h;if(p.tm<=0&&d.acts){p.ai=(p.ai+1)%d.acts.length;p.play(d.acts[p.ai],{fade:.6});p.tm=6+Math.random()*7}}
  p.talk=d.lip&&!p.path?(Math.sin(t*.7)>-.55?1:0):0;
  // they notice you
  const near=dh<3.1&&hero&&!d.type;if(near&&!p.path)p.look=p._l||(p._l=new THREE.Vector3()),p.look.set(hero.root.position.x,1.62,hero.root.position.z);else if(d.face&&!p.path){const o=people.find(q=>q.name===d.face);if(o&&!o.path){p.look=p._l||(p._l=new THREE.Vector3());p.look.set(o.root.position.x,1.62,o.root.position.z)}else p.look=null}else p.look=null;
  if(d.walk||p.path)lightPerson(p);p.update(h);
  if(d.type&&dh<6){typeT-=h;if(typeT<=0){SFX.type(clamp(1-dh/6,0,1));typeT=.07+Math.random()*.16+(Math.random()<.06?1.2:0)}}}}
export function davidLeaves(){const p=people.find(q=>q.name==="david"),o=people.find(q=>q.name==="col_d");if(p&&!p.gone){p.gone=1;p.solid=false;p.path=[[4.2,.2],[7.5,3.2],[10.4,4.4],[14,4.6],[24,4.6]]}if(o&&!o.gone){o.gone=1;o.solid=false;setTimeout(()=>{o.path=[[5,.6],[8,3.9],[10.6,5.4],[14,5.6],[27,5.6]]},900)}}

/** After a refresh: David and the colleague have already left the lobby. */
export function davidGone(){for(const n of ["david","col_d"]){const p=people.find(q=>q.name===n);if(p){p.gone=1;p.solid=false;p.root.visible=false}}}

/* ---------- interactables ---------- */
export const inter=[];
export function buildInter(){inter.length=0;ROOMS.forEach((r,i)=>{for(const id in REACH[i]){const [x,z]=r.L(...REACH[i][id]);inter.push({type:id==="box"?"box":id==="term"?"term":"clue",room:i,id,clue:r.clues[id]||{obj:"Team workstation"},x,z,prop:id,rad:1.25})}
  const [ex,ez]=r.L(0,-.8),[ix,iz]=r.L(0,.75);inter.push({type:"enter",room:i,x:ex,z:ez,prop:"door"+(i+1),rad:1.3});inter.push({type:"exit",room:i,x:ix,z:iz,prop:"exit",rad:1.1})});
 inter.push({type:"screen",x:0,z:VOISZ+2.6,prop:"screen",rad:2.6});inter.push({type:"desk",x:SPX+Math.sin(SPRY)*1.75,z:SPZ+Math.cos(SPRY)*1.75,prop:"desk",rad:1.7})}
const Zof=it=>it.type==="enter"?zones.corr:it.type==="screen"||it.type==="desk"?zones.lobby:zones["r"+(it.room+1)];
export const propOf=it=>{const Z=Zof(it);return Z&&Z.props&&Z.props[it.prop]};
export const centerOf=it=>{const Z=Zof(it);if(!Z||!Z.props)return null;const s=it.type==="clue"||it.type==="term"?LOOK[it.room][it.id]:null;if(s&&Z.screens[s]&&it.id!=="pin")return new THREE.Vector3().setFromMatrixPosition(Z.screens[s].matrixWorld);const p=Z.props[it.prop];return p?p.center:null};
export let near=null;
export function vis(it){if(S.done)return it.type==="screen"&&S.inside<0;if(it.type==="enter")return S.inside<0;if(it.type==="exit")return S.inside===it.room;if(it.type==="screen"||it.type==="desk")return S.inside<0;return S.inside===it.room}
function findNear(){if(S.ov||S.trans||!hero||shot){near=null;return}let b=null,bd=1e9;const p=hero.root.position;for(const it of inter){if(!vis(it))continue;const d=Math.hypot(it.x-p.x,it.z-p.z);if(d>it.rad)continue;const c=it.c||(it.c=centerOf(it));let s=d;if(c){const a=Math.atan2(c.x-p.x,c.z-p.z);s+=Math.abs(adiff(a,camYaw+PI))*.55}if(it.type==="exit"||it.type==="enter")s+=.5;if(it.type==="clue"&&S.opened[it.room].has(it.id))s+=.35;if(s<bd){bd=s;b=it}}near=b}

/* ---------- input ---------- */
/* Letter keys by physical position (e.code), so WASD/E/C work on Arabic, French or any layout */
export const keyOf=e=>/^Key[A-Z]$/.test(e.code||"")?e.code.slice(3).toLowerCase():(e.key||"").toLowerCase();
export const keys={};export const clearKeys=()=>{for(const k in keys)keys[k]=0;joy.x=joy.y=0};export const joy={x:0,y:0,run:0};let drag=null,pinch=0;export let used={move:0,look:0};
export let camYaw=0;let camPitch=.2,camDist=2.9,camYawT=0,camPitchT=.17,camDistT=2.9,colD=2.9,yaw=PI,recenter=0,camPause=0,nudge=null,nudgeT=0,snap=1,sens=1;try{sens=+(localStorage.getItem("cc-sens")||1)}catch(_){}
export const setSens=v=>{sens=v;try{localStorage.setItem("cc-sens",v)}catch(_){}};export const getSens=()=>sens;
export function bindInput(cb){addEventListener("keydown",e=>{const k=keyOf(e);if(cb.key(k,e))return;if(S.ov||S.trans)return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;keys[k]=1;keys.shift=e.shiftKey?1:0;if(k==="c"&&!e.repeat){recenter=1;camPause=0}if(["e","enter"," "].includes(k)&&!(e.target&&e.target.tagName==="BUTTON"&&k!=="e")){e.preventDefault();if(!e.repeat)cb.use()}if(k.startsWith("arrow"))e.preventDefault()});
 addEventListener("keyup",e=>{keys[keyOf(e)]=0;keys.shift=e.shiftKey?1:0});addEventListener("blur",clearKeys);
 const el=renderer.domElement;el.style.touchAction="none";const pts=new Map();el.addEventListener("pointerdown",e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(S.ov&&!S.ov.look)return;if(shot&&shot.skip)endShot();drag={x:e.clientX,y:e.clientY,m:0,t:performance.now(),id:e.pointerId};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener("pointermove",e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)camDistT=clamp(camDistT*pinch/d,1.5,5);pinch=d;return}if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(focus)return;const k=(e.pointerType==="touch"?.0068:.0052)*sens;camYawT-=dx*k;camPitchT=clamp(camPitchT+dy*k*.72,-.32,.95);if(drag.m>6){camPause=2;recenter=0;nudgeT=-9;used.look=1}});
 const up=e=>{pts.delete(e.pointerId);pinch=0;if(drag&&drag.id===e.pointerId){if(drag.m<7&&performance.now()-drag.t<400&&!S.ov)cb.tap(e);drag=null}};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 el.addEventListener("wheel",e=>{if(!S.ov)camDistT=clamp(camDistT+e.deltaY*.0028,1.5,5)},{passive:true});
 const J=$("#joy"),K=$("#knob");const jm=e=>{const t=e.touches[0],r=J.getBoundingClientRect();let dx=t.clientX-r.left-r.width/2,dy=t.clientY-r.top-r.height/2;const l=Math.hypot(dx,dy),R=r.width*.36;joy.run=l>R*1.45?1:0;if(l>R){dx*=R/l;dy*=R/l}joy.x=dx/R;joy.y=dy/R;K.style.transform=`translate(${dx}px,${dy}px)`;J.classList.toggle("run",!!joy.run)};J.addEventListener("touchstart",e=>{e.preventDefault();if(shot&&shot.skip)endShot();jm(e)},{passive:false});J.addEventListener("touchmove",e=>{e.preventDefault();jm(e)},{passive:false});const je=()=>{joy.x=joy.y=joy.run=0;K.style.transform="";J.classList.remove("run")};J.addEventListener("touchend",je);J.addEventListener("touchcancel",je)}

/* ---------- player and camera ---------- */
const WALK=2.35,RUN=4.7;const vel=new THREE.Vector3(),camPos=new THREE.Vector3(0,1.9,5),lookT=new THREE.Vector3(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
let focus=null,focusW=0,shot=null,shift=0;const fPos=new THREE.Vector3(),fLook=new THREE.Vector3();let fFov=38;
const smax=(ox,oy,oz,dx,dy,dz,far)=>{let t=far;const Zs=S.inside>=0?[zones["r"+(S.inside+1)]]:[zones.lobby,zones.corr];for(const Z of Zs){if(!Z||!Z.z)continue;for(const b of Z.z.cols){let a=0,c=t,hit=true;for(const [o,d,mn,mx] of [[ox,dx,b.min.x-.16,b.max.x+.16],[oy,dy,b.min.y-.1,b.max.y+.1],[oz,dz,b.min.z-.16,b.max.z+.16]]){if(Math.abs(d)<1e-6){if(o<mn||o>mx){hit=false;break}continue}let t0=(mn-o)/d,t1=(mx-o)/d;if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);c=Math.min(c,t1);if(a>c){hit=false;break}}if(hit&&a>.001&&a<t)t=a}}const top=S.inside>=0||ox>11?2.86:4.95;if(dy>1e-4)t=Math.min(t,(top-oy)/dy);if(dy<-1e-4)t=Math.min(t,(.22-oy)/dy);return Math.max(.35,t)};
export function place(x,z,ry,pitch=.17){hero.root.position.set(x,0,z);vel.set(0,0,0);hero.speed=0;yaw=ry;hero.root.rotation.y=ry;camYawT=ry+PI;camPitchT=pitch;snap=1;recenter=0;camPause=0;nudge=null}
/** Just inside a room, facing in; and back in the corridor, facing away from the door or on towards the next one. */
export function spawnIn(i){const r=ROOMS[i];let q=r.L(0,1.7);for(const a of [[0,1.9],[0,1.5],[1.1,1.7],[-1.1,1.7],[1.8,1.7],[-1.8,1.7]]){const b=r.L(...a);if(ok(b[0],b[1])){q=b;break}}place(q[0],q[1],r.side<0?PI:0)}
export function spawnOut(i,on){const r=ROOMS[i],[x,z]=r.L(on?-.0:0,-1.7);place(x,z,on?PI/2:r.side<0?0:PI)}
export const heroPos=()=>hero.root.position;
/** Shift the picture sideways so a panel never covers what you are looking at. */
function viewShift(px){shift=px;if(Math.abs(px)<1)camera.clearViewOffset();else camera.setViewOffset(innerWidth,innerHeight,px,0,innerWidth,innerHeight)}
/** Move the camera in on an object while its panel is open. */
export function focusOn(it,panelW=0){const Z=Zof(it);if(!Z||!Z.props)return;let c,n,w=1,h=1;const sk=it.room!=null&&LOOK[it.room][it.id],s=sk&&Z.screens[sk];const P=Z.props[it.prop];
 if(s&&it.id!=="pin"){c=new THREE.Vector3().setFromMatrixPosition(s.matrixWorld);n=new THREE.Vector3().setFromMatrixColumn(s.matrixWorld,2).normalize();w=s.geometry.parameters.width;h=s.geometry.parameters.height}else if(P){c=P.center.clone();n=V(it.x-c.x,0,it.z-c.z).normalize();w=Math.max(P.size.x,P.size.z);h=P.size.y}else return;
 if(it.type==="desk"){const z=Z.screens.speakup;c=c.clone();c.y=1.55;w=3.4;h=2.4}
 const flat=n.y>.7,narrow=innerWidth<760;fFov=flat?34:36;const vis=narrow?1:Math.max(.35,1-panelW/innerWidth),asp=innerWidth/innerHeight*vis;const th=Math.tan(fFov*PI/360);let d=Math.max(h/(2*th),w/(2*th*asp))*(flat?1.75:1.32)+.05;d=clamp(d,flat?.62:.5,it.type==="screen"?10:7);if(it.type==="box")d=1.5;if(it.id==="frame")d=1.05;if(it.id==="tv")d*=.82;if(it.id==="pin")d=Math.max(d,1.9);
 const low=!s&&c.y<1.15;if(low&&it.type!=="box")d=Math.max(d,.95);const rd=flat?new THREE.Vector3().setFromMatrixColumn(s.matrixWorld,1).multiplyScalar(-1).setY(0).normalize():null;const dir=flat?rd.multiplyScalar(.72).add(V(0,1,0)).normalize():n.clone().add(V(0,low?.6:it.id==="tv"?-.06:.03,0)).normalize();fPos.copy(c).addScaledVector(dir,d);if(narrow)fPos.y-=0;fLook.copy(c);if(narrow){fLook.addScaledVector(camera.up,-d*th*.55)}focus={it,px:narrow?0:panelW/2,flat};hero.look=c.clone();const a=Math.atan2(c.x-hero.root.position.x,c.z-hero.root.position.z);hero.faceTo=a;if(flat)hero.play("think",{fade:.4})}
export function unfocus(){if(!focus)return;focus=null;if(hero){hero.look=null;hero.faceTo=null;hero.play("idle",{fade:.5})}}
export const focused=()=>focus&&focus.it;
/** Scripted shots: [[pos,look,fov],[pos,look,fov]], seconds. */
export function playShot(list,{skip=true,done,loop=false}={}){if(REDUCED&&!loop){done&&done();return}shot={list,i:0,t:0,skip,done,loop};snap=0}
export function endShot(){if(!shot)return;const d=shot.done;shot=null;snap=1;d&&d()}
export const inShot=()=>!!shot;
export function roomShot(i,done){const r=ROOMS[i],p=(x,y,z)=>{const [a,b]=r.L(x,z);return V(a,y,b)};const A=[[p(-4.9,2.35,1.3),p(1,1.0,7.5),p(-3.4,1.75,1.6),p(1.2,1.1,7.5)],[p(4.6,2.3,8.9),p(-3,.9,4),p(3.2,1.7,8.4),p(-3,1.2,5)],[p(-4.9,2.2,1.4),p(1.5,1,7),p(-3.0,1.7,2.0),p(1.0,1.1,7)],[p(4.7,2.3,1.4),p(-1,.9,7),p(3,1.7,2.2),p(-.8,1,7)],[p(-4.4,2.1,1.2),p(.6,1.2,8.5),p(-2.6,1.6,1.7),p(.2,1.4,9)]][i];playShot([[A[0],A[1],A[2],A[3],3.0,48]],{done})}

export let time=0;const clock={l:0};const tmp=new THREE.Vector3();
let rafOn=0;export function startLoop(cb){if(rafOn)return;rafOn=1;const f=now=>{requestAnimationFrame(f);const dt=Math.min(.05,Math.max(0,(now-clock.l)/1000));clock.l=now;if(document.hidden)return;frame(dt,cb);govern(dt||.016)};clock.l=performance.now();requestAnimationFrame(f)}
function frame(dt,cb){time+=dt;const t=time;
 if(hero){const free=!S.ov&&!S.trans&&!shot;const kx=(keys.d?1:0)-(keys.a?1:0),kf=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if(shot&&shot.skip&&shot.t>.4&&(kx||kf||Math.hypot(joy.x,joy.y)>.3))endShot();const turn=free?(keys.arrowleft?1:0)-(keys.arrowright?1:0):0;let sx=free?kx+joy.x:0,fz=free?kf-joy.y:0;const il=Math.hypot(sx,fz);if(il>1){sx/=il;fz/=il}if(il>.2)used.move=1;
  const run=(keys.shift&&(kx||kf))||joy.run,mv=run?RUN:WALK;const fx=-Math.sin(camYaw),fzz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);const tx=(fx*fz+rx*sx)*mv,tz=(fzz*fz+rz*sx)*mv,ka=1-Math.exp(-(il>.05?6.5:10)*dt);vel.x+=(tx-vel.x)*ka;vel.z+=(tz-vel.z)*ka;const P=hero.root.position,x0=P.x,z0=P.z;
  const sp=Math.hypot(vel.x,vel.z);if(sp>.01){const n=Math.max(1,Math.ceil(sp*dt/.08)),h=dt/n;for(let i=0;i<n;i++){const stuck=!ok(P.x,P.z),nx=P.x+vel.x*h,nz=P.z+vel.z*h;if(stuck||ok(nx,P.z))P.x=nx;else vel.x*=.2;if(stuck||ok(P.x,nz))P.z=nz;else vel.z*=.2}}
  const real=dt>0?Math.hypot(P.x-x0,P.z-z0)/dt:0;hero.speed=damp(hero.speed,real<.12?0:real,14,dt);
  if(sp>.25&&il>.05){const ty=Math.atan2(vel.x,vel.z),d=adiff(ty,yaw);yaw+=d*(1-Math.exp(-9*dt));hero.lean=damp(hero.lean||0,clamp(-d*.12*sp/RUN,-.09,.09),6,dt)}else{hero.lean=damp(hero.lean||0,0,6,dt);if(hero.faceTo!=null)yaw+=adiff(hero.faceTo,yaw)*(1-Math.exp(-5*dt))}
  hero.root.rotation.set(0,yaw,hero.lean||0,"YXZ");
  if(!focus){const c=near&&near.type!=="enter"&&near.type!=="exit"&&(near.c||(near.c=centerOf(near)));hero.look=c?(hero._lk||(hero._lk=new THREE.Vector3())).copy(c):null}
  if(!S.ov&&!focus&&hero.speed<.1){hero.idleT-=dt;if(hero.idleT<=0){hero.idleT=9+Math.random()*8;if(hero.pose==="idle")hero.play("idle2",{once:true,fade:.5})}}
  lightPerson(hero);hero.update(dt);
  // camera intent
  if(free){if(camPause>0)camPause-=dt;if(turn){camYawT+=turn*1.9*dt;camPause=1.5;recenter=0}
   if(recenter){camYawT+=adiff(yaw+PI,camYawT)*(1-Math.exp(-8*dt));camPitchT=damp(camPitchT,.17,8,dt);if(Math.abs(adiff(yaw+PI,camYawT))<.01)recenter=0}
   else if(fz>.05&&sp>.3&&camPause<=0&&!turn)camYawT+=adiff(yaw+PI,camYawT)*(1-Math.exp(-(1.5+sp*.35)*dt));
   const can=near&&near.type!=="enter"&&near.type!=="exit";if(!can||il>.05){nudge=null;if(nudgeT>-5||il>.05)nudgeT=0}else if(camPause<=0&&!turn){nudgeT+=dt;if(nudgeT>.35){const c=near.c;if(c){if(nudge==null)nudge=camYawT;const raw=adiff(Math.atan2(c.x-P.x,c.z-P.z)+PI,nudge);const g=nudge+clamp(raw,-PI/6,PI/6);camYawT+=adiff(g,camYawT)*(1-Math.exp(-2.6*dt))}}}}
  const ke=snap?1:1-Math.exp(-11*dt);camYaw+=(camYawT-camYaw)*ke;camPitch+=(camPitchT-camPitch)*ke;camDist+=(camDistT-camDist)*(snap?1:1-Math.exp(-7*dt));
  const cp=Math.cos(camPitch),ox=Math.sin(camYaw)*cp,oy=Math.sin(camPitch),oz=Math.cos(camYaw)*cp,sh=.42*clamp(camDist/2.9,.5,1.1);const px=P.x,py=1.56,pz=P.z;const sD=smax(px,py,pz,Math.cos(camYaw),0,-Math.sin(camYaw),sh+.2);const s2=Math.min(sh,Math.max(0,sD-.2));const hx=px+Math.cos(camYaw)*s2,hz=pz-Math.sin(camYaw)*s2;const want=Math.min(camDist,smax(hx,py,hz,ox,oy,oz,camDist+.3)-.18);if(snap)colD=want;else colD+=(want-colD)*(1-Math.exp(-(want<colD?26:3.2)*dt));colD=Math.max(.3,colD);
  tmp.set(hx+ox*colD,py+oy*colD,hz+oz*colD);if(snap){camPos.copy(tmp);lookT.set(hx,py,hz)}else{camPos.lerp(tmp,1-Math.exp(-24*dt));lookT.lerp(tmp.set(hx,py,hz),1-Math.exp(-24*dt))}snap=0}
 // compose: scripted shot > focus on a clue > follow camera
 let fov=48+(hero?clamp((hero.speed-WALK)/(RUN-WALK),0,1)*5:0);
 if(shot){const L=shot.list[shot.i],d=L[4]||4;shot.t+=dt;const k=shot.loop?shot.t/d:ease(clamp(shot.t/d,0,1));camera.position.lerpVectors(L[0],L[2],k);tmp.lerpVectors(L[1],L[3],k);camera.lookAt(tmp);fov=L[5]||45;if(shot.t>=d){shot.t=0;shot.i++;if(shot.i>=shot.list.length){if(shot.loop)shot.i=0;else endShot()}else if(ui.cut)ui.cut()}camera.fov=fov;camera.updateProjectionMatrix();if(shift)viewShift(0)}
 else{focusW=REDUCED?(focus?1:0):damp(focusW,focus?1:0,focus?5.2:6.5,dt);if(focusW<.002)focusW=0;const e=focusW*focusW*(3-2*focusW);camera.position.lerpVectors(camPos,fPos,e);tmp.lerpVectors(lookT,fLook,e);camera.lookAt(tmp);const f2=fov+(fFov-fov)*e;if(Math.abs(f2-camera.fov)>.02){camera.fov=focusW?f2:damp(camera.fov,f2,4,dt);camera.updateProjectionMatrix()}const wantS=(focus?focus.px:0);if(focus)viewPx=wantS;const s=viewPx*e;if(Math.abs(s-shift)>.5||(!e&&shift))viewShift(e?s:0)}
 if(hero)hero.root.visible=shot?!shot.loop||S.started:camera.position.distanceTo(tmp.set(hero.root.position.x,1.5,hero.root.position.z))>.62&&!(focus&&focusW>.55&&(focus.flat||tooClose()));
 // which parts of the building are drawn
 for(const k in zones)if(zones[k].group){const on=S.inside>=0?k==="r"+(S.inside+1):k==="lobby"||k==="corr";zones[k].group.visible=on}
 if(hero){const P=shot&&!S.started?tmp.set(0,0,-2):hero.root.position;sun.position.set(P.x+1.6,8,P.z+(S.inside>=0&&ROOMS[S.inside].side<0?-1.9:1.9));sun.target.position.set(P.x,0,P.z);sun.target.updateMatrixWorld()}
 tickPeople(dt,t);findNear();
 // highlight what can be used
 for(const it of inter){const p=it.pp||(it.pp=propOf(it));if(!p)continue;let g=0;if(it===near&&!S.ov)g=.55+.25*Math.sin(t*5);else if(scan>0&&vis(it)&&(it.type==="clue"||it.type==="term"||it.type==="box"))g=.9*Math.min(1,scan);it.g=damp(it.g||0,g,9,dt);p.glow.value=it.g}
 if(scan>0)scan-=dt;if(cb)cb(dt,t);if(live)live(dt,t);renderer.render(scene,camera)}
let viewPx=0;const tooClose=()=>{const h=hero.root.position,c=camera.position,l=fLook;const ax=l.x-c.x,az=l.z-c.z,L2=ax*ax+az*az||1;const k=clamp(((h.x-c.x)*ax+(h.z-c.z)*az)/L2,0,1);return Math.hypot(c.x+ax*k-h.x,c.z+az*k-h.z)<.75};
export let scan=0;export const startScan=()=>{scan=3.2};
let live=null;export const setLive=f=>{live=f};
const pv=new THREE.Vector3();export function project(x,y,z){pv.set(x,y,z).project(camera);const s=pv.z>1;return {x:(pv.x*.5+.5)*innerWidth,y:(-pv.y*.5+.5)*innerHeight,back:s}}
/** Load a zone, its people and its reflections ahead of need. */
export async function ready(n){const Z=await loadZone(n);await Promise.all(waits);await populate(n);if(!Z.env){const kids=(await Z.cast)||[];kids.forEach(p=>p.root.visible=false);capture(Z);kids.forEach(p=>p.root.visible=true)}return Z}
export {zones,THREE,makePerson,charU,tuneChar,lightPerson,people,loadModel,loadPack};
