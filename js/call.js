// The recorded call on the meeting-room TV: three people in their own video tiles, rendered at video frame rate.
import * as THREE from "../vendor/three.module.js";
import {makePerson,tuneChar} from "./play.js";
import {zones} from "./stage.js";
import {renderer} from "./play.js";
export const call={speaker:null,caption:null};
const W=1280,H=720,TILE=[["omar","Omar","Omar · NileServ","#2b3a42","#51666f"],["sara","Sara","Sara · Carter Solutions","#4a3830","#8a6a55"],["david","David","David Carter","#2e3340","#59617a"]];
let rt=null,scn,cam,ppl,hud2,hc,ht,acc=0,mesh=null,last="?",old=null;
const box=i=>[16+i*422,150,404,506];
async function build(){rt=new THREE.WebGLRenderTarget(W,H,{encoding:THREE.sRGBEncoding,samples:0});scn=new THREE.Scene();cam=new THREE.PerspectiveCamera(24,404/506,.1,20);
 ppl=[];for(let i=0;i<3;i++){const [m,,,a,b]=TILE[i];const u={uAmb:{value:[1.15,.75,1.05,.4,.7,1.35].map(v=>new THREE.Vector3(v,v*.97,v*.93))},uKey:{value:.9}};const p=await makePerson(m,null,tuneChar(u));p.root.position.set(i*10,0,0);p.play(["sitThink","sit","sit"][i],{fade:.01,at:i*2.3});p.next=5+i*3;p.mood=[.5,.7,.6][i];p.root.traverse(o=>{o.castShadow=false});scn.add(p.root);p.look=new THREE.Vector3(i*10,1.3,3);
  const c=document.createElement("canvas");c.width=128;c.height=160;const g=c.getContext("2d");const q=g.createLinearGradient(0,0,128,160);q.addColorStop(0,b);q.addColorStop(1,a);g.fillStyle=q;g.fillRect(0,0,128,160);g.globalAlpha=.35;for(let k=0;k<26;k++){g.fillStyle=k%3?"#fff":"#000";g.globalAlpha=.05+.05*(k%4);const x=(k*53)%128,y=(k*37)%110;g.fillRect(x,y,10+(k*7)%30,14+(k*11)%46)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const bg=new THREE.Mesh(new THREE.PlaneGeometry(3.2,4),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));bg.position.set(i*10,1.2,-1.6);scn.add(bg);ppl.push(p)}
 hc=document.createElement("canvas");hc.width=W;hc.height=H;ht=new THREE.CanvasTexture(hc);ht.encoding=THREE.sRGBEncoding;const sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:ht,transparent:true,toneMapped:false,depthTest:false})));hud2=[sc,oc]}
function label(){const k=(call.speaker||"")+(call.caption?call.caption[0]:"");if(k===last)return;last=k;const g=hc.getContext("2d");g.clearRect(0,0,W,H);const F='"Vodafone Rg","IBM Plex Sans",Arial';g.fillStyle="#fff";g.font="600 30px "+F;g.fillText("Call with Sara and Omar",16,58);g.fillStyle="#e60000";g.fillRect(16,84,14,14);g.fillStyle="#c9cacd";g.font="400 26px "+F;g.fillText("Recording · "+(call.caption&&call.speaker?call.caption[0]:"0:55"),42,100);
 TILE.forEach(([,n,l],i)=>{const [x,y,w,h]=box(i);g.fillStyle="rgba(0,0,0,.62)";g.fillRect(x,y+h-52,w,52);g.fillStyle="#fff";g.font="600 25px "+F;g.fillText(l,x+16,y+h-18);if(call.speaker===n){g.strokeStyle="#fff";g.lineWidth=6;g.strokeRect(x+3,y+3,w-6,h-6)}});ht.needsUpdate=true}
/** Called every frame while the player is in the meeting room. */
export function tickCall(dt){const Z=zones.r5;if(!Z||!Z.screens||!Z.screens.tv||!Z.group.visible)return;if(!ppl){if(!rt)build().catch(e=>console.warn("[call]",e));return}if(!hud2)return;if(!mesh){mesh=Z.screens.tv;mesh.material.map=rt.texture;mesh.material.toneMapped=false;mesh.material.needsUpdate=true}
 acc+=dt;if(acc<1/24)return;const h=acc;acc=0;const talk=call.speaker;ppl.forEach((p,i)=>{const n=TILE[i][1];p.talk=talk===n?1:0;p.next-=h;if(p.next<0){p.next=6+Math.random()*7;p.play(["sit","sitThink","sit","sitThink"][Math.random()*4|0],{fade:.7})}if(talk===n)p.look.set(i*10+.1,1.32,3);else if(talk)p.look.set(i*10+(i===0?.5:i===1?.1:-.5),1.3,3);p.update(h)});label();
 const R=renderer,prev=R.getRenderTarget(),ac=R.autoClear,sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0x0c0e13,1);R.clear();R.autoClear=false;
 for(let i=0;i<3;i++){const [x,y,w,hh]=box(i);rt.viewport.set(x,H-y-hh,w,hh);rt.scissor.set(x,H-y-hh,w,hh);rt.scissorTest=true;R.setRenderTarget(rt);const b=ppl[i].bones.Head;const hp=HP[i]||(HP[i]=b.getWorldPosition(new THREE.Vector3()));cam.position.set(i*10,hp.y+.06,hp.z+1.75);cam.lookAt(i*10+(hp.x-i*10)*.6,hp.y-.08,hp.z);R.render(scn,cam)}
 rt.viewport.set(0,0,W,H);rt.scissorTest=false;R.setRenderTarget(rt);R.render(hud2[0],hud2[1]);R.setRenderTarget(prev);R.autoClear=ac;R.shadowMap.autoUpdate=sh}
const HP=[];
