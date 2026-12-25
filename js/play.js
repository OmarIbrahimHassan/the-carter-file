// The 3D runtime: renderer, player movement, camera, interaction, colleagues, adaptive quality.
import * as THREE from "../vendor/three.module.js";
import {ROOMS} from "./content.js";
import {S,TRACK} from "./state.js";
import {ROOMPOS,LBR,LZ,TZ,VOISZ,SPX,SPZ,SPRY,RCX,RCZ,RCRY,CH} from "./world.js";
import {initStage,loadZone,zones,capture,cube} from "./stage.js";
import {tuneChar,waits} from "./mats.js";
import {makePerson,loadModel,loadPack} from "./people.js";
import {SFX} from "./audio.js";
import {initFilm,setFilm,renderFilm,filmOn,mood} from "./film.js";
import {tickMood,evening} from "./mood.js";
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
 initStage(renderer,scene,ROOMS.map(r=>r.place));initFilm(renderer);applySize();addEventListener("resize",applySize);cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ui.lost&&ui.lost()});return true}

/* ---------- quality: starts at a sensible level, then follows the real frame rate ---------- */
/* film: 0 plain picture, 1 glow, colour and background blur, 2 contact shadows as well */
const LV=[{pr:.62,sh:0,film:0},{pr:.8,sh:512,film:0},{pr:1,sh:1024,film:1},{pr:1.35,sh:1024,film:2},{pr:2,sh:2048,film:2}];
export const Q={mode:"auto",lv:2,fps:60,_t:0,_n:0,_hold:3,_bad:0,_good:0};try{Q.mode=localStorage.getItem("cc-quality")||"auto"}catch(_){}
export function setQuality(m){Q.mode=m;try{localStorage.setItem("cc-quality",m)}catch(_){}Q.lv={low:0,medium:2,high:4}[m]??2;Q._hold=2;applySize()}
if(Q.mode!=="auto")Q.lv={low:0,medium:2,high:4}[Q.mode]??2;
export function applySize(){if(!renderer)return;const q=LV[Q.lv],w=innerWidth,h=innerHeight;let pr=Math.min(devicePixelRatio||1,2)*Math.min(1,q.pr);if(q.pr>1)pr=Math.min(devicePixelRatio||1,q.pr);const cap=Math.sqrt(3.2e6/(w*h));renderer.setPixelRatio(Math.min(pr,cap));renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();sun.castShadow=q.sh>0;if(q.sh&&sun.shadow.mapSize.x!==q.sh){sun.shadow.mapSize.set(q.sh,q.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}setFilm(q.film);viewShift(shift)}
function govern(dt){Q._t+=dt;Q._n++;if(Q._t<1)return;Q.fps=Q._n/Q._t;Q._t=Q._n=0;if(Q.mode!=="auto"||document.hidden)return;if(Q._hold>0){Q._hold--;return}if(Q.fps<42){if(++Q._bad>=2&&Q.lv>0){Q.lv--;Q._bad=0;Q._good=-20;Q._hold=2;applySize()}}else{Q._bad=0;if(taker)return;if(Q.fps>57&&++Q._good>=8&&Q.lv<4){Q.lv++;Q._good=0;Q._hold=2;applySize()}}}

/* ---------- people ---------- */
const charU=()=>({uAmb:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector3(.5,.5,.5))},uKey:{value:.9}});
const lum=c=>c[0]*.3+c[1]*.6+c[2]*.1;
function lightPerson(p){const Z=p.zone();if(!Z||!Z.probe)return;const c=cube(Z,p.root.position.x,p.root.position.z);const d=Z.u?Z.u.uDim.value:1;for(let k=0;k<6;k++)p.u.uAmb.value[k].set(c[k][0]*d,c[k][1]*d,c[k][2]*d);p.u.uKey.value=clamp(lum(c[2])*1.15*d+.12,.15,1.25)}
const zoneName=()=>S.inside>=0?"r"+(S.inside+1):hero&&hero.root.position.x<10.6?"lobby":"corr";
export async function setHero(model){const u=charU();const p=await makePerson(model,null,tuneChar(u));p.u=u;p.zone=()=>zones[zoneName()];if(hero){p.root.position.copy(hero.root.position);p.root.rotation.y=hero.root.rotation.y;scene.remove(hero.root)}else{p.root.position.set(0,0,1.4);p.root.rotation.y=PI}p.onStep=run=>{if(!S.ov)SFX.step(S.inside<0?"stone":S.inside<2?"wood":"carpet",run>.5)};hero=p;scene.add(p.root);yaw=p.root.rotation.y;return p}
/** Colleagues: zone, model, position, facing, behaviour. */
const CAST={
 lobby:[{m:"recep",x:RCX-Math.sin(RCRY)*.85,z:RCZ-Math.cos(RCRY)*.85,ry:RCRY,acts:["idle","listen","idle2","think"],far:2.35},{m:"david",x:3.05,z:-3.9,ry:-2.0+PI,acts:["talk","present","talk2","talk3"],id:"david",lip:1,face:"col_d"},{m:"col_d",x:4.15,z:-3.3,ry:-2.0,acts:["listen","nod","listen"],id:"col_d",face:"david"},{m:"col_a",x:-6.55,z:7.62,ry:2.36+PI,acts:["sit","sit2","sitThink"],sit:1},{m:"col_c",x:-2.6,z:10.9,ry:1.2,acts:["text","idle","text"]}],
 corr:[{m:"col_b",x:30,z:6.3,ry:PI/2,walk:[[17,6.2],[58,6.2],[58,3.7],[17,3.7]]},{m:"col_a",x:43.5,z:6.9,ry:PI*.85,acts:["text","idle2","text"]}],
 r2:[{m:"recep",x:-2.6,z:8.55,ry:PI,acts:["idle","listen","idle3"],far:2.5}],
 r3:[{m:"col_d",x:3.5,z:5.92,ry:0,acts:["sit","sitThink","sit2"],sit:1,type:1,far:1.5}],
 r4:[{m:"col_c",x:-3.9,z:7.12,ry:0,acts:["sit","sit2","sitThink"],sit:1,type:1}]};
export async function populate(zn){const Z=zones[zn];if(!Z||Z.cast)return Z&&Z.cast;Z.cast=Promise.all((CAST[zn]||[]).map(async d=>{const u=charU();const p=await makePerson(d.m,null,tuneChar(u));p.u=u;p.d=d;let x=d.x,z=d.z,ry=d.ry;if(zn[0]==="r"){const r=ROOMS[+zn[1]-1];[x,z]=r.L(d.x,d.z);if(r.side<0)ry+=PI}p.root.position.set(x,0,z);p.root.rotation.y=ry;p.ry0=ry;p.zone=()=>Z;p.zoneOn=()=>Z.group.visible;p.solid=!d.sit&&!d.walk;p.wp=1;p.tm=0;p.ai=0;p.name=d.id||d.m;p.shadowOn=!d.sit;Z.group.add(p.root);people.push(p);if(d.talk!==0)addTalk(p,zn);if(d.acts)p.play(d.acts[0],{fade:.1,at:Math.random()*4});lightPerson(p);p.update(.05);return p}));return Z.cast}
let typeT=0;
function tickPeople(dt,t){for(const p of people){if(!p.zoneOn())continue;const d=p.d,pos=p.root.position,dh=hero?Math.hypot(pos.x-hero.root.position.x,pos.z-hero.root.position.z):9,dc=pos.distanceTo(camera.position);if(dc>34)continue;
  p.acc=(p.acc||0)+dt;if(dc>14&&(p.odd=!p.odd))continue;const h=p.acc;p.acc=0;
  if(p.hold){p.speed=damp(p.speed,0,8,h);if(p.want!=null)p.root.rotation.y+=adiff(p.want,p.root.rotation.y)*(1-Math.exp(-6*h));p.look=(p._l||(p._l=new THREE.Vector3())).set(camera.position.x*.35+hero.root.position.x*.65,1.6,camera.position.z*.35+hero.root.position.z*.65);lightPerson(p);p.update(h);continue}
  if(p.path){const [tx,tz]=p.path[0],dx=tx-pos.x,dz=tz-pos.z,l=Math.hypot(dx,dz);if(l<.3){p.path.shift();if(!p.path.length){p.path=null;p.speed=0;if(p.gone){p.root.visible=false;p.solid=false}if(p.arrive){const f=p.arrive;p.arrive=null;f()}}}else{p.speed=damp(p.speed,1.45,4,h);p.root.rotation.y+=adiff(Math.atan2(dx,dz),p.root.rotation.y)*(1-Math.exp(-5*h));pos.x+=Math.sin(p.root.rotation.y)*p.speed*h;pos.z+=Math.cos(p.root.rotation.y)*p.speed*h}}
  else if(d.walk){const [tx,tz]=d.walk[p.wp],dx=tx-pos.x,dz=tz-pos.z,l=Math.hypot(dx,dz);if(l<.5)p.wp=(p.wp+1)%d.walk.length;const stop=dh<1.15&&hero&&Math.abs(adiff(Math.atan2(hero.root.position.x-pos.x,hero.root.position.z-pos.z),p.root.rotation.y))<1;p.speed=damp(p.speed,stop?0:1.3,5,h);p.root.rotation.y+=adiff(Math.atan2(dx,dz),p.root.rotation.y)*(1-Math.exp(-3.5*h));pos.x+=Math.sin(p.root.rotation.y)*p.speed*h;pos.z+=Math.cos(p.root.rotation.y)*p.speed*h}
  else{p.tm-=h;if(p.tm<=0&&d.acts){p.ai=(p.ai+1)%d.acts.length;p.play(d.acts[p.ai],{fade:.6});p.tm=6+Math.random()*7}}
  p.talk=d.lip&&!p.path?(Math.sin(t*.7)>-.55?1:0):0;
  // they notice you
  const near=dh<3.1&&hero&&!d.type;if(near&&!p.path)p.look=p._l||(p._l=new THREE.Vector3()),p.look.set(hero.root.position.x,1.62,hero.root.position.z);else if(d.face&&!p.path){const o=people.find(q=>q.name===d.face);if(o&&!o.path){p.look=p._l||(p._l=new THREE.Vector3());p.look.set(o.root.position.x,1.62,o.root.position.z)}else p.look=null}else p.look=null;
  if(d.walk||p.path)lightPerson(p);p.update(h);
  if(d.type&&dh<6){typeT-=h;if(typeT<=0){SFX.type(clamp(1-dh/6,0,1));typeT=.07+Math.random()*.16+(Math.random()<.06?1.2:0)}}}}
export function davidLeaves(){const p=people.find(q=>q.name==="david"),o=people.find(q=>q.name==="col_d");if(p&&!p.gone){p.gone=1;p.solid=false;p.path=[[4.2,.2],[7.5,3.2],[10.4,4.4],[14,4.6],[24,4.6]]}if(o&&!o.gone){o.gone=1;o.solid=false;setTimeout(()=>{o.path=[[5,.6],[8,3.9],[10.6,5.4],[14,5.6],[27,5.6]]},900)}}

/** David comes along the corridor towards you, stops, and hands over to the conversation. */
export function meetDavid(done){const p=people.find(q=>q.name==="david");if(!p){done&&done(null);return}const h=hero.root.position,x=Math.min(63.2,h.x+4.6);const Z=zones.corr;Z.group.add(p.root);p.zone=()=>Z;p.zoneOn=()=>Z.group.visible;p.gone=0;p.root.visible=true;p.path=null;p.solid=false;p.d={...p.d,x,z:5,face:null,lip:0,far:1.7};p.root.position.set(x,0,5);p.root.rotation.y=-PI/2;p.speed=1.45;p.path=[[h.x+1.7,h.z*.55+5*.45]];p.arrive=()=>done&&done(p);
 // on a very slow computer he is simply there after a few seconds
 setTimeout(()=>{if(!p.arrive)return;const [x,z]=p.path[p.path.length-1];p.root.position.set(x,0,z);p.path=null;p.speed=0;const f=p.arrive;p.arrive=null;f()},4500)}
export function davidWalksOn(){const p=people.find(q=>q.name==="david");if(!p)return;p.gone=1;p.solid=false;p.path=[[p.root.position.x-1.6,p.root.position.z<5?6.3:3.7],[p.root.position.x-14>14?p.root.position.x-14:13,5]]}
/** After a refresh: David and the colleague have already left the lobby. */
export function davidGone(){for(const n of ["david","col_d"]){const p=people.find(q=>q.name===n);if(p){p.gone=1;p.solid=false;p.root.visible=false}}}

/* ---------- interactables ---------- */
export const inter=[];
/** A colleague is something you can walk up to as well; the spot follows them about. */
function addTalk(p,zn){const it={type:"talk",person:p,who:p.d.m,room:zn[0]==="r"?+zn[1]-1:-1,rad:p.d.far||1.55,get x(){return p.root.position.x},get z(){return p.root.position.z}};talks.push(it);inter.push(it)}
const talks=[],headV=new THREE.Vector3();
export const headOf=p=>{const b=p.bones.Head;return b?b.getWorldPosition(new THREE.Vector3()).add(headV.set(0,.06,0)):new THREE.Vector3(p.root.position.x,1.62,p.root.position.z)};
/** Close shot on a colleague while you talk; they turn to you, unless they are sitting. */
let partner=null;
export function talkTo(p){partner=p;p.hold=1;const h=headOf(p),e=hero.root.position,a=Math.atan2(e.x-h.x,e.z-h.z);if(!p.d.sit&&!p.d.fix)p.want=a;const n=V(Math.sin(a+.42),0,Math.cos(a+.42));const dst=smax(h.x,h.y,h.z,n.x,0,n.z,1.6);fPos.copy(h).addScaledVector(n,Math.max(.75,Math.min(1.35,dst-.1)));fPos.y=h.y+.05;fLook.copy(h);fLook.y-=.10;fFov=36;focus={it:null,px:0,flat:false,talk:1};hero.look=h;hero.faceTo=a+PI;p.play(p.d.sit?"sit":"idle",{fade:.4})}
export function say(p,on){p.talk=on;p.mood=on?.7:.5;if(on&&!p.d.sit){const l=["talk","talk2","present"];p.play(l[Math.random()*l.length|0],{fade:.35})}else if(!p.d.sit)p.play("listen",{fade:.5})}
export function talkEnd(){if(!partner)return;const p=partner;partner=null;p.talk=0;p.hold=0;p.want=null;p.tm=1.5;unfocus()}
export const person=n=>people.find(q=>q.name===n);
export function buildInter(){inter.length=0;inter.push(...talks);ROOMS.forEach((r,i)=>{for(const id in REACH[i]){const [x,z]=r.L(...REACH[i][id]);inter.push({type:id==="box"?"box":id==="term"?"term":"clue",room:i,id,clue:r.clues[id]||{obj:"Team workstation"},x,z,prop:id,rad:1.25})}
  const [ex,ez]=r.L(0,-.8),[ix,iz]=r.L(0,.75);inter.push({type:"enter",room:i,x:ex,z:ez,prop:"door"+(i+1),rad:1.3});inter.push({type:"exit",room:i,x:ix,z:iz,prop:"exit",rad:1.1})});
 inter.push({type:"screen",x:0,z:VOISZ+2.6,prop:"screen",rad:3.5});inter.push({type:"desk",x:SPX+Math.sin(SPRY)*1.75,z:SPZ+Math.cos(SPRY)*1.75,prop:"desk",rad:1.7})}
const Zof=it=>it.type==="talk"?null:it.type==="enter"?zones.corr:it.type==="screen"||it.type==="desk"?zones.lobby:zones["r"+(it.room+1)];
export const propOf=it=>{const Z=Zof(it);return Z&&Z.props&&Z.props[it.prop]};
export const centerOf=it=>{if(it.type==="talk")return null;const Z=Zof(it);if(!Z||!Z.props)return null;const s=it.type==="clue"||it.type==="term"?LOOK[it.room][it.id]:null;if(s&&Z.screens[s]&&it.id!=="pin")return new THREE.Vector3().setFromMatrixPosition(Z.screens[s].matrixWorld);const p=Z.props[it.prop];return p?p.center:null};
export let near=null;
export function vis(it){if(S.done)return it.type==="screen"&&S.inside<0;if(it.type==="enter")return S.inside<0;if(it.type==="exit")return S.inside===it.room;if(it.type==="talk")return it.person.root.visible&&!it.person.path&&(it.room<0?S.inside<0:S.inside===it.room);if(it.type==="screen"||it.type==="desk")return S.inside<0;return S.inside===it.room}
function findNear(){if(S.ov||S.trans||!hero||shot){near=null;return}let b=null,bd=1e9;const p=hero.root.position;for(const it of inter){if(!vis(it))continue;const d=Math.hypot(it.x-p.x,it.z-p.z);if(d>it.rad)continue;const c=it.type==="talk"?it.person.root.position:it.c||(it.c=centerOf(it));let s=it.type==="talk"?d*.8+.25:d;if(it.type==="talk"&&!S.read)s+=.5;if(c){const a=Math.atan2(c.x-p.x,c.z-p.z);s+=Math.abs(adiff(a,camYaw+PI))*.55}if(it.type==="exit"||it.type==="enter")s+=.5;if(it.type==="clue"&&S.opened[it.room].has(it.id))s+=.35;if(s<bd){bd=s;b=it}}near=b}

/* ---------- input ---------- */
/* Letter keys by physical position (e.code), so WASD/E/C work on Arabic, French or any layout */
export const keyOf=e=>/^Key[A-Z]$/.test(e.code||"")?e.code.slice(3).toLowerCase():(e.key||"").toLowerCase();
export const keys={};export const clearKeys=()=>{for(const k in keys)keys[k]=0;joy.x=joy.y=0};export const joy={x:0,y:0,run:0};let drag=null,pinch=0;export let used={move:0,look:0,run:0};
export let camYaw=0;let camPitch=.2,camDist=3,camYawT=0,camPitchT=.17,camDistT=3,colD=3,side=.5,turnV=0,yaw=PI,recenter=0,camPause=0,nudge=null,nudgeT=0,snap=1,sens=1;try{sens=+(localStorage.getItem("cc-sens")||1)}catch(_){}
/** Camera help: the view follows on turns and leans towards a clue at the edge of the picture. Can be switched off in the menu. */
let assist=1;try{assist=localStorage.getItem("cc-assist")==="0"?0:1}catch(_){}export const getAssist=()=>assist,setAssist=v=>{assist=v;try{localStorage.setItem("cc-assist",v)}catch(_){}};
export const setSens=v=>{sens=v;try{localStorage.setItem("cc-sens",v)}catch(_){}};export const getSens=()=>sens;
export function bindInput(cb){addEventListener("keydown",e=>{const k=keyOf(e);if(cb.key(k,e))return;if(S.ov||S.trans)return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;keys[k]=1;keys.shift=e.shiftKey?1:0;if(k==="c"&&!e.repeat){recenter=1;camPause=0}if(["e","enter"," "].includes(k)&&!(e.target&&e.target.tagName==="BUTTON"&&k!=="e")){e.preventDefault();if(!e.repeat)cb.use()}if(k.startsWith("arrow"))e.preventDefault()});
 addEventListener("keyup",e=>{keys[keyOf(e)]=0;keys.shift=e.shiftKey?1:0});addEventListener("blur",clearKeys);
 const el=renderer.domElement;el.style.touchAction="none";const pts=new Map();el.addEventListener("pointerdown",e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(S.ov&&!S.ov.look)return;if(shot&&shot.skip)endShot();drag={x:e.clientX,y:e.clientY,m:0,t:performance.now(),id:e.pointerId};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener("pointermove",e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)camDistT=clamp(camDistT*pinch/d,1.5,5);pinch=d;return}if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(focus)return;const k=(e.pointerType==="touch"?.006:.0045)*sens;camYawT-=dx*k;camPitchT=clamp(camPitchT+dy*k*.72,-.32,.95);if(drag.m>6){camPause=2;recenter=0;nudgeT=-9;used.look=1}});
 const up=e=>{pts.delete(e.pointerId);pinch=0;if(drag&&drag.id===e.pointerId){if(drag.m<7&&performance.now()-drag.t<400&&!S.ov)cb.tap(e);drag=null}};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 el.addEventListener("wheel",e=>{if(!S.ov)camDistT=clamp(camDistT+clamp(e.deltaY*(e.deltaMode?30:1),-120,120)*.0028,1.5,5)},{passive:true});
 const J=$("#joy"),K=$("#knob");const jm=e=>{const t=e.touches[0],r=J.getBoundingClientRect();let dx=t.clientX-r.left-r.width/2,dy=t.clientY-r.top-r.height/2;const l=Math.hypot(dx,dy),R=r.width*.36;joy.run=l>R*1.45?1:0;if(l>R){dx*=R/l;dy*=R/l}joy.x=dx/R;joy.y=dy/R;K.style.transform=`translate(${dx}px,${dy}px)`;J.classList.toggle("run",!!joy.run)};J.addEventListener("touchstart",e=>{e.preventDefault();if(shot&&shot.skip)endShot();jm(e)},{passive:false});J.addEventListener("touchmove",e=>{e.preventDefault();jm(e)},{passive:false});const je=()=>{joy.x=joy.y=joy.run=0;K.style.transform="";J.classList.remove("run")};J.addEventListener("touchend",je);J.addEventListener("touchcancel",je)}

/* ---------- player and camera ---------- */
const WALK=2,STRIDE=2.3,RUN=6,RUN_IN=4.6;let gs=0,slide=1; // metres a second: walking in rooms, walking in the lobby and corridor, running there, running in rooms
const vel=new THREE.Vector3(),camPos=new THREE.Vector3(0,1.9,5),lookT=new THREE.Vector3(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
let focus=null,focusW=0,shot=null,shift=0;const fPos=new THREE.Vector3(),fLook=new THREE.Vector3();let fFov=38;
const smax=(ox,oy,oz,dx,dy,dz,far)=>{let t=far;const Zs=S.inside>=0?[zones["r"+(S.inside+1)]]:[zones.lobby,zones.corr];for(const Z of Zs){if(!Z||!Z.z)continue;for(const b of Z.z.cols){let a=0,c=t,hit=true;for(const [o,d,mn,mx] of [[ox,dx,b.min.x-.16,b.max.x+.16],[oy,dy,b.min.y-.1,b.max.y+.1],[oz,dz,b.min.z-.16,b.max.z+.16]]){if(Math.abs(d)<1e-6){if(o<mn||o>mx){hit=false;break}continue}let t0=(mn-o)/d,t1=(mx-o)/d;if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);c=Math.min(c,t1);if(a>c){hit=false;break}}if(hit&&a>.001&&a<t)t=a}}const top=S.inside>=0||ox>11?2.86:4.95;if(dy>1e-4)t=Math.min(t,(top-oy)/dy);if(dy<-1e-4)t=Math.min(t,(.22-oy)/dy);return Math.max(.35,t)};
export function place(x,z,ry,pitch=.17){hero.root.position.set(x,0,z);vel.set(0,0,0);gs=0;path=null;hero.speed=0;yaw=ry;hero.root.rotation.y=ry;camYawT=ry+PI;camPitchT=pitch;snap=1;recenter=0;camPause=0;nudge=null}
/** Just inside a room, facing in; and back in the corridor, facing away from the door or on towards the next one. */
export function spawnIn(i){const r=ROOMS[i];let q=r.L(0,1.7);for(const a of [[0,2.6],[0,1.9],[0,1.5],[1.1,1.7],[-1.1,1.7],[1.8,1.7],[-1.8,1.7]]){const b=r.L(...a);if(ok(b[0],b[1])){q=b;break}}place(q[0],q[1],r.side<0?PI:0)}
export function spawnOut(i,on){const r=ROOMS[i],[x,z]=r.L(on?-.0:0,-1.7);place(x,z,on?PI/2:r.side<0?0:PI)}
export const heroPos=()=>hero.root.position;

/* ---------- click where you want to go ---------- */
let path=null,ring=null,ringT=0,bcn=null;
/** A steady pulsing circle on the floor, used by the practice. Null takes it away. */
export function beacon(p){if(!p){if(bcn)bcn.visible=false;return}if(!bcn){bcn=new THREE.Mesh(new THREE.RingGeometry(.42,.54,48).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xe60000,transparent:true,depthWrite:false,toneMapped:false}));bcn.renderOrder=3;const d=new THREE.Mesh(new THREE.CircleGeometry(.42,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xe60000,transparent:true,opacity:.22,depthWrite:false,toneMapped:false}));d.renderOrder=3;bcn.add(d);scene.add(bcn)}bcn.position.set(p.x,.022,p.z);bcn.visible=true}
const clear=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.12);for(let i=1;i<=n;i++)if(!ok(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true};
/** Shortest way round the furniture on a 25 cm grid, then straightened. Null when there is no way. */
export function route(ax,az,bx,bz){if(!ok(bx,bz)){let b=null,bd=1.3;for(let r=.2;r<1.3&&!b;r+=.2)for(let k=0;k<16;k++){const x=bx+Math.cos(k*PI/8)*r,z=bz+Math.sin(k*PI/8)*r,d=r+Math.hypot(x-ax,z-az)*.01;if(ok(x,z)&&d<bd){bd=d;b=[x,z]}}if(!b)return null;[bx,bz]=b}
 if(clear(ax,az,bx,bz))return [[bx,bz]];const G=.25,key=(i,j)=>i*4096+j,I=Math.round((bx-ax)/G),J=Math.round((bz-az)/G),open=[[0,0,0,0]],best=new Map([[key(2048,2048),0]]),from=new Map();let end=null,guard=0;
 while(open.length&&guard++<6000){let m=0;for(let q=1;q<open.length;q++)if(open[q][3]<open[m][3])m=q;const [i,j,c]=open.splice(m,1)[0];if(Math.abs(i-I)<=1&&Math.abs(j-J)<=1&&clear(ax+i*G,az+j*G,bx,bz)){end=[i,j];break}if(c>best.get(key(i+2048,j+2048)))continue;
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+di,y=j+dj;if(!ok(ax+x*G,az+y*G)||di&&dj&&(!ok(ax+x*G,az+j*G)||!ok(ax+i*G,az+y*G)))continue;const k=key(x+2048,y+2048),n=c+(di&&dj?1.414:1);if(n<(best.get(k)??1e9)){best.set(k,n);from.set(k,[i,j]);open.push([x,y,n,n+Math.hypot(x-I,y-J)])}}}
 if(!end)return null;const pts=[[bx,bz]];for(let e=end;e&&(e[0]||e[1]);e=from.get(key(e[0]+2048,e[1]+2048)))pts.unshift([ax+e[0]*G,az+e[1]*G]);
 const out=[];let cx=ax,cz=az,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!clear(cx,cz,...pts[j]))j--;out.push(pts[j]);[cx,cz]=pts[j];i=j+1}return out}
/** Walk there round the furniture, then call done. Any key or stick movement takes over again. */
export function walkTo(x,z,done){const p=hero.root.position,r=route(p.x,p.z,x,z);if(!r)return false;let l=0,a=p.x,b=p.z;for(const [c,d] of r){l+=Math.hypot(c-a,d-b);a=c;b=d}path={pts:r,done,run:l>5,far:l>4.5,stall:0,tries:0,last:1e9};used.move=1;
 if(!ring){ring=new THREE.Mesh(new THREE.RingGeometry(.2,.26,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xe60000,transparent:true,depthWrite:false,toneMapped:false}));ring.renderOrder=3;scene.add(ring)}ring.position.set(a,.02,b);ringT=1.1;return true}
export const walking=()=>!!path;export const stopWalk=()=>{path=null};
function steer(dt,mv){const p=hero.root.position;let [x,z]=path.pts[0],d=Math.hypot(x-p.x,z-p.z);const last=path.pts.length===1;if(d<(last?.1:.3)){if(!last){path.pts.shift();[x,z]=path.pts[0];d=Math.hypot(x-p.x,z-p.z)}else{const f=path.done;path=null;f&&f();return [0,0,0]}}
 if(d<path.last-.01){path.last=d;path.stall=0}else if((path.stall+=dt)>.35){const f=path.done,[ex,ez]=path.pts[path.pts.length-1],r=path.tries<4&&route(p.x,p.z,ex,ez);if(r){path.pts=r;path.tries++;path.stall=0;path.last=1e9;path.wp=r.length;return [r[0][0]-p.x,r[0][1]-p.z,mv*.6]}path=null;f&&Math.hypot(ex-p.x,ez-p.z)<.8&&f();return [0,0,0]}if(path&&path.wp!==path.pts.length){path.wp=path.pts.length;path.last=1e9}
 return [x-p.x,z-p.z,last?Math.min(mv,.35+d*3.2):mv]}
const ray=new THREE.Raycaster(),floor=new THREE.Plane(new THREE.Vector3(0,1,0),0);
/** The floor point under the pointer, if it is somewhere the player can stand. */
export function floorAt(cx,cy){ray.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},camera);const v=ray.ray.intersectPlane(floor,new THREE.Vector3());return v&&v.distanceTo(hero.root.position)<16?v:null}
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

/** One slow shot per room for the closing film. */
export function filmShot(i,done){const r=ROOMS[i],p=(x,y,z)=>{const [a,b]=r.L(x,z);return V(a,y,b)},s=i%2?1:-1;playShot([[p(4.4*s,1.95,1.5),p(-1.4*s,1.0,7.6),p(2.9*s,1.6,2.2),p(-1.1*s,1.05,7.6),5.4,44]],{done})}
/* the office gets later as the case goes on: morning when you arrive, evening when you report */
const DIM=[1,1,.98,.94,.86,.66];let day=-1,dayT=0;
export function setDay(n,at=0){dayT=n;if(at)day=n}
function air(dt,t){tickMood(t);const was=day;if(day<0)day=dayT;else if(S.inside>=0||!S.started)day=dayT;const i=Math.floor(day),u=day-i,d=DIM[i]+((DIM[i+1]??DIM[i])-DIM[i])*u;if(was!==day){evening(Math.pow(clamp(day/5,0,1),1.6));for(const n of ["lobby","corr"]){const Z=zones[n];if(Z&&Z.u){Z.u.uDim.value=d;if(Z.disc)Z.disc.material.color.setRGB(.87*d,.93*d,1).multiplyScalar(d*d)}}}
 const Z=zones[zoneName()];if(Z&&Z.disc&&!Z.disc.set&&Z.u){Z.disc.set=1;Z.u.uDim.value=d}if(Z&&Z.shM)Z.shM.opacity=filmOn()?.66:.42;mood(S.started?zoneName():"lobby",Math.pow(clamp(day/5,0,1),1.6))}

export let time=0;const clock={l:0};const tmp=new THREE.Vector3();
let rafOn=0;export function startLoop(cb){if(rafOn)return;rafOn=1;const f=now=>{requestAnimationFrame(f);const dt=Math.min(.05,Math.max(0,(now-clock.l)/1000));clock.l=now;if(document.hidden)return;frame(dt,cb);govern(dt||.016)};clock.l=performance.now();requestAnimationFrame(f)}
/** Hand the whole picture to another scene (js/dream.js) and take it back with null. */
let taker=null;export const take=f=>{taker=f;snap=1;if(shift)viewShift(0)},taken=()=>!!taker;
function frame(dt,cb){time+=dt;const t=time;if(taker){taker(dt,t);return}
 if(hero){const free=!S.ov&&!S.trans&&!shot;const kx=(keys.d?1:0)-(keys.a?1:0),kf=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if(shot&&shot.skip&&shot.t>.4&&(kx||kf||Math.hypot(joy.x,joy.y)>.3))endShot();const turn=free?(keys.arrowleft?1:0)-(keys.arrowright?1:0):0;let sx=free?kx+joy.x:0,fz=free?kf-joy.y:0;const il=Math.hypot(sx,fz);if(il>1){sx/=il;fz/=il}if(il>.2)used.move=1;
  const hand=il>.05;if(hand||!free)path=null;const run=hand?(keys.shift&&(kx||kf))||joy.run:path&&(path.run||keys.shift),mv=run?(S.inside>=0?RUN_IN:RUN):S.inside>=0?WALK:STRIDE;if(run&&hero.speed>3)used.run+=dt;
  // where to: from the keys or stick relative to the view, or along a clicked route
  let wx=0,wz=0,pace=0;const P=hero.root.position,x0=P.x,z0=P.z;
  if(hand){wx=-Math.sin(camYaw)*fz+Math.cos(camYaw)*sx;wz=-Math.cos(camYaw)*fz-Math.sin(camYaw)*sx;pace=Math.min(1,il)*mv}else if(path)[wx,wz,pace]=steer(dt,mv);
  // the body turns quickly and always walks the way it faces, so the feet never skate sideways
  const go=pace>.05;let off=0;if(go){off=adiff(Math.atan2(wx,wz),yaw);yaw+=clamp(off*(1-Math.exp(-14*dt)),-12*dt,12*dt);pace*=Math.max(.12,Math.cos(clamp(off*.9,-PI/2,PI/2)))}
  gs+=((go?pace:0)-gs)*(1-Math.exp(-(pace>gs?run?8:12:15)*dt));if(gs<.02)gs=0;vel.set(Math.sin(yaw)*gs,0,Math.cos(yaw)*gs);
  if(gs>.01){const n=Math.max(1,Math.ceil(gs*dt/.08)),h=dt/n;for(let i=0;i<n;i++){const ax=vel.x*h,az=vel.z*h;if(!ok(P.x,P.z)||ok(P.x+ax,P.z+az)){P.x+=ax;P.z+=az;continue}
    // blocked: slip along the wall or round the corner instead of stopping
    let moved=0;for(const a of [.35,-.35,.75,-.75,1.15,-1.15,1.45,-1.45]){const c=Math.cos(a),q=Math.sin(a)*slide,k=c*c+.12*(1-c),bx=(ax*c+az*q)*k,bz=(az*c-ax*q)*k;if(ok(P.x+bx,P.z+bz)){P.x+=bx;P.z+=bz;if(a<0)slide=-slide;moved=1;break}}if(!moved){gs*=.5;break}}}
  const sp=gs,real=dt>0?Math.hypot(P.x-x0,P.z-z0)/dt:0;hero.speed=damp(hero.speed,real<.12?0:real,18,dt);
  hero.lean=damp(hero.lean||0,go?clamp(-off*.1*gs/RUN,-.07,.07):0,7,dt);if(!go&&hero.faceTo!=null)yaw+=adiff(hero.faceTo,yaw)*(1-Math.exp(-7*dt));
  hero.root.rotation.set(0,yaw,hero.lean||0,"YXZ");
  if(!focus){const c=near&&near.type!=="enter"&&near.type!=="exit"&&(near.type==="talk"?headOf(near.person):near.c||(near.c=centerOf(near)));hero.look=c?(hero._lk||(hero._lk=new THREE.Vector3())).copy(c):null}
  if(!S.ov&&!focus&&hero.speed<.1){hero.idleT-=dt;if(hero.idleT<=0){hero.idleT=9+Math.random()*8;if(hero.pose==="idle")hero.play("idle2",{once:true,fade:.5})}}
  lightPerson(hero);hero.update(dt);
  // camera intent
  turnV=damp(turnV,turn*2.1,turn?9:16,dt);
  if(free){if(drag)camPause=Math.max(camPause,.6);else if(camPause>0)camPause-=dt;if(Math.abs(turnV)>.01){camYawT+=turnV*dt;camYaw+=turnV*dt;if(turn){camPause=1.5;recenter=0;used.look=1}}
   if(recenter){camYawT+=adiff(yaw+PI,camYawT)*(1-Math.exp(-8*dt));camPitchT=damp(camPitchT,.17,8,dt);if(Math.abs(adiff(yaw+PI,camYawT))<.01)recenter=0}
   // forward and sideways together bends the path gently; it no longer swings the whole view round
   else if(assist&&(fz>.05||path&&path.far)&&sp>.3&&camPause<=0&&!turn)camYawT+=adiff(yaw+PI,camYawT)*(1-Math.exp(-(path?1.7:.75)*dt));
   // a clue at the edge of the picture is brought just inside it; one already in view leaves the camera alone
   const can=assist&&near&&near.type!=="enter"&&near.type!=="exit"&&near.type!=="talk";if(!can||go){nudge=null;if(nudgeT>-5||go)nudgeT=0}else if(camPause<=0&&!turn){nudgeT+=dt;if(nudgeT>.45){const c=near.c;if(c){if(nudge==null){const raw=adiff(Math.atan2(c.x-P.x,c.z-P.z)+PI,camYawT),m=Math.max(0,Math.abs(raw)-.44);nudge=camYawT+Math.sign(raw)*Math.min(m,PI/6)}camYawT+=adiff(nudge,camYawT)*(1-Math.exp(-2.2*dt))}}}}
  // the hand moves the picture at once; only the camera's own moves are eased
  const kc=drag?48:11,ke=snap?1:1-Math.exp(-kc*dt);camYaw+=(camYawT-camYaw)*ke;camPitch+=(camPitchT-camPitch)*ke;camDist+=(camDistT-camDist)*(snap?1:1-Math.exp(-9*dt));
  const cp=Math.cos(camPitch),ox=Math.sin(camYaw)*cp,oy=Math.sin(camPitch),oz=Math.cos(camYaw)*cp,sh=(innerWidth>innerHeight?.82:.3)*clamp(camDist/3,.5,1.1);const px=P.x,py=1.6,pz=P.z;const sD=smax(px,py,pz,Math.cos(camYaw),0,-Math.sin(camYaw),sh+.2);const sw=Math.min(sh,Math.max(0,sD-.2));side=snap?sw:damp(side,sw,sw<side?22:4,dt);const s2=side;const hx=px+Math.cos(camYaw)*s2,hz=pz-Math.sin(camYaw)*s2;const want=Math.min(camDist,smax(hx,py,hz,ox,oy,oz,camDist+.3)-.18);if(snap)colD=want;else colD+=(want-colD)*(1-Math.exp(-(want<colD?26:3.2)*dt));colD=Math.max(.3,colD);
  tmp.set(hx,py,hz);if(snap)lookT.copy(tmp);else lookT.lerp(tmp,1-Math.exp(-28*dt));camPos.set(lookT.x+ox*colD,py+oy*colD,lookT.z+oz*colD);snap=0}
 // compose: scripted shot > focus on a clue > follow camera
 let fov=54+(hero?clamp((hero.speed-STRIDE)/(RUN-STRIDE),0,1)*(REDUCED?3:10):0);
 if(shot){const L=shot.list[shot.i],d=L[4]||4;shot.t+=dt;const k=shot.loop?shot.t/d:ease(clamp(shot.t/d,0,1));camera.position.lerpVectors(L[0],L[2],k);tmp.lerpVectors(L[1],L[3],k);camera.lookAt(tmp);fov=L[5]||45;if(shot.t>=d){shot.t=0;shot.i++;if(shot.i>=shot.list.length){if(shot.loop)shot.i=0;else endShot()}else if(ui.cut)ui.cut()}camera.fov=fov;camera.updateProjectionMatrix();if(shift)viewShift(0)}
 else{focusW=REDUCED?(focus?1:0):damp(focusW,focus?1:0,focus?5.2:6.5,dt);if(focusW<.002)focusW=0;const e=focusW*focusW*(3-2*focusW);camera.position.lerpVectors(camPos,fPos,e);tmp.lerpVectors(lookT,fLook,e);camera.lookAt(tmp);const f2=fov+(fFov-fov)*e;if(Math.abs(f2-camera.fov)>.02){camera.fov=focusW?f2:damp(camera.fov,f2,4,dt);camera.updateProjectionMatrix()}const wantS=(focus?focus.px:0);if(focus)viewPx=wantS;const s=viewPx*e;if(Math.abs(s-shift)>.5||(!e&&shift))viewShift(e?s:0)}
 if(hero)hero.root.visible=shot?!shot.loop||S.started:camera.position.distanceTo(tmp.set(hero.root.position.x,1.5,hero.root.position.z))>.62&&!(focus&&focusW>.55&&(focus.flat||tooClose()));
 // which parts of the building are drawn
 for(const k in zones)if(zones[k].group){const on=S.inside>=0?k==="r"+(S.inside+1):k==="lobby"||k==="corr";zones[k].group.visible=on}
 if(hero){const P=shot&&!S.started?tmp.set(0,0,-2):hero.root.position;sun.position.set(P.x+1.6,8,P.z+(S.inside>=0&&ROOMS[S.inside].side<0?-1.9:1.9));sun.target.position.set(P.x,0,P.z);sun.target.updateMatrixWorld()}
 tickPeople(dt,t);findNear();
 if(bcn&&bcn.visible){const k=1+.09*Math.sin(t*4);bcn.scale.set(k,1,k)}
 if(ring){ringT-=dt;ring.visible=ringT>0;ring.material.opacity=Math.min(1,ringT*1.6)*.9;ring.scale.setScalar(1+Math.max(0,ringT-.8)*1.4)}
 // highlight what can be used
 for(const it of inter){if(it.type==="talk")continue;const p=it.pp||(it.pp=propOf(it));if(!p)continue;let g=0;if(it===near&&!S.ov)g=.55+.25*Math.sin(t*5);else if(scan>0&&vis(it)&&(it.type==="clue"||it.type==="term"||it.type==="box"))g=.9*Math.min(1,scan);it.g=damp(it.g||0,g,9,dt);p.glow.value=it.g}
 if(scan>0)scan-=dt;if(cb)cb(dt,t);if(live)live(dt,t);air(dt,t);const bl=shot?.35:focusW,fd=shot?tmp.distanceTo(camera.position):camera.position.distanceTo(fLook);renderFilm(scene,camera,dt,t,REDUCED?0:bl,fd)}
let viewPx=0;const tooClose=()=>{const h=hero.root.position,c=camera.position,l=fLook;const ax=l.x-c.x,az=l.z-c.z,L2=ax*ax+az*az||1;const k=clamp(((h.x-c.x)*ax+(h.z-c.z)*az)/L2,0,1);return Math.hypot(c.x+ax*k-h.x,c.z+az*k-h.z)<.75};
export let scan=0;export const startScan=()=>{scan=3.2};
let live=null;export const setLive=f=>{live=f};
const pv=new THREE.Vector3();export function project(x,y,z){pv.set(x,y,z).project(camera);const s=pv.z>1;return {x:(pv.x*.5+.5)*innerWidth,y:(-pv.y*.5+.5)*innerHeight,back:s}}
/** Load a zone, its people and its reflections ahead of need. */
export async function ready(n){const Z=await loadZone(n);await Promise.all(waits);await populate(n);if(!Z.env){const kids=(await Z.cast)||[];kids.forEach(p=>p.root.visible=false);capture(Z);kids.forEach(p=>p.root.visible=true)}return Z}
export {zones,THREE,makePerson,charU,tuneChar,lightPerson,people,loadModel,loadPack};
