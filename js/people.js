// Characters: loads the rigged people, blends their animation clips, and adds the small things that make them feel alive
// (blinking, gaze, lip movement). Models: Microsoft Rocketbox (MIT), see assets/CREDITS.md.
import * as THREE from "../vendor/three.module.js";
import {GLTFLoader} from "../vendor/GLTFLoader.js";
import {MeshoptDecoder} from "../vendor/meshopt_decoder.js";
import {clone as cloneSkinned} from "../vendor/SkeletonUtils.js";

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const models={},packs={};
const base="assets/people/";
export const SEX={emp_a:"m",emp_b:"f",emp_c:"f",emp_d:"m",david:"m",sara:"f",omar:"m",recep:"f",col_a:"f",col_b:"m",col_c:"f",col_d:"m"};
export const loadModel=n=>models[n]||(models[n]=loader.loadAsync(base+n+".glb"));
export const loadPack=n=>packs[n]||(packs[n]=loader.loadAsync(base+n+".glb").then(g=>{const o={};g.animations.forEach(a=>{o[a.name]=a});return o}));

/* The four gaits as captured: real speed (m/s) and where in the loop the left foot reaches furthest forward, so blended legs stay in step. */
const GAIT={m:{walk:[1.40,.233],brisk:[2.00,.27],run:[3.07,.251],sprint:[5.84,.722]},f:{walk:[1.29,.252],brisk:[1.92,.293],run:[3.16,.244],sprint:[5.38,.205]}};
const sstep=THREE.MathUtils.smoothstep;
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const _v=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),_m=new THREE.Matrix4();
const Y=new THREE.Vector3(0,1,0),X=new THREE.Vector3(1,0,0);

export class Person{
 constructor(gltf,clips,sex,tune){
  this.sex=sex;this.root=new THREE.Group();const s=cloneSkinned(gltf.scene);this.root.add(s);this.bones={};
  s.traverse(o=>{if(o.isBone||/^Bip01/.test(o.name))this.bones[o.name.replace(/^Bip01_?/,"")||"Hip"]=o;
   if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;this.mesh=this.mesh||o;if(tune)tune(o)}});
  this.mixer=new THREE.AnimationMixer(s);this.act={};this.clips={};this.addClips(clips);
  this.speed=0;this.pose="idle";this.poseW=1;this.phase=0;this.blinkT=1+Math.random()*3;this.talk=0;this.jaw=0;this.look=null;this.lookY=0;this.lookP=0;this.lookW=0;this.idleT=4+Math.random()*6;this.mood=.4;this._m=-1;
  const b=this.bones;this.rest={};for(const k of ["MJaw","LEyeBlinkTop","REyeBlinkTop","LEyeBlinkBottom","REyeBlinkBottom","LEye","REye","LMouthCorner","RMouthCorner","LInnerEyebrow","RInnerEyebrow","MUpperLip","MBottomLip","LCheek","RCheek"])if(b[k])this.rest[k]={q:b[k].quaternion.clone(),p:b[k].position.clone()};
  this.loco("idle",1)}
 addClips(clips){for(const n in clips){if(this.act[n])continue;const a=this.mixer.clipAction(clips[n]);a.play();a.enabled=false;a.setEffectiveWeight(0);this.act[n]=a;a._w=0;a._t=0}}
 loco(n,w){const a=this.act[n];if(a){a._w=a._t=w;a.enabled=true;a.setEffectiveWeight(w)}}
 /** Hold a pose clip while standing still. fade in seconds. once: go back to idle when it ends. */
 play(n,{fade=.35,once=false,at=null,rate=1}={}){if(!this.act[n])n="idle";if(this.pose===n&&!once)return;this.pose=n;this.fade=fade;const a=this.act[n];if(at!=null)a.time=at;else if(once)a.time=0;a.timeScale=rate;this.once=once?a.getClip().duration/rate-fade:0;return this}
 update(dt){const act=this.act,sp=this.speed,G=GAIT[this.sex];
  if(this.once){this.once-=dt;if(this.once<=0){this.once=0;this.pose=this.after||"idle"}}
  // locomotion blend: idle -> walk -> brisk walk -> jog -> run. Each gait is used near the speed it was captured at, so the legs never race
  const mv=Math.min(1,sp/.5),fast=sstep(sp,G.walk[0],G.brisk[0]),run=sstep(sp,2.4,3),spr=sstep(sp,3.1,5.6);
  const W={walk:(1-fast)*(1-run),brisk:fast*(1-run),run:run*(1-spr),sprint:run*spr};
  for(const n in act){const g=W[n];let t=0;if(g!==undefined)t=mv*g;else if(n===this.pose)t=1-mv;const a=act[n];const k=g!==undefined?12:3.2/(this.fade||.35);a._t=t;a._w=damp(a._w,t,k,dt);if(a._w<.002&&t===0)a._w=0;a.enabled=a._w>0;a.setEffectiveWeight(a._w)}
  if(act.walk&&act.run){let stride=0;for(const n in W)stride+=W[n]*G[n][0]*act[n].getClip().duration;const pv=this.phase;this.phase+=dt*Math.max(sp,.35*mv)/stride*(sp>.05?1:0);
   for(const n in W){const d=act[n].getClip().duration;act[n].timeScale=0;act[n].time=((this.phase+G[n][1]-.25+1)%1)*d}
   if(this.onStep&&sp>.4&&Math.floor(this.phase*2)!==Math.floor(pv*2))this.onStep(run)}
  this.mixer.update(dt);this.face(dt)}
 face(dt){const b=this.bones,r=this.rest;if(!r.MJaw)return;
  this.blinkT-=dt;let bl=0;if(this.blinkT<.13){const x=this.blinkT/.13;bl=Math.sin(Math.max(0,x)*Math.PI);if(this.blinkT<=0)this.blinkT=Math.random()<.18?.3:1.8+Math.random()*3.6}
  for(const s of ["L","R"]){const t=b[s+"EyeBlinkTop"];if(t&&r[s+"EyeBlinkTop"]){t.quaternion.copy(r[s+"EyeBlinkTop"].q).multiply(_q.setFromAxisAngle(ZL,-.52*bl))}const u=b[s+"EyeBlinkBottom"];if(u&&r[s+"EyeBlinkBottom"])u.quaternion.copy(r[s+"EyeBlinkBottom"].q).multiply(_q.setFromAxisAngle(ZL,.08*bl))}
  // speech: syllable-like jaw movement
  const tt=performance.now()/1000;const want=this.talk?Math.max(0,.45+.55*Math.sin(tt*17+this.phaseS())*Math.sin(tt*6.3+1)+.25*Math.sin(tt*29))*.17*this.talk:0;this.jaw=damp(this.jaw,want,this.talk?22:12,dt);
  b.MJaw.quaternion.copy(r.MJaw.q).multiply(_q.setFromAxisAngle(ZL,-this.jaw));
  // expression: mood 0 is neutral, 1 a full smile
  if(Math.abs(this.mood-this._m)>.004){this._m=this._m<0?this.mood:damp(this._m,this.mood,3,dt);const k=this._m;for(const [n,x,y,z] of SMILE){const c=b[n],o=r[n];if(c&&o)c.position.set(o.p.x+x*k,o.p.y+y*k,o.p.z+z*k)}}
  // gaze: neck and head turn towards a point, within a natural range
  let ty=0,tp=0,w=0;if(this.look){this.root.updateWorldMatrix(true,false);_v.copy(this.look);this.root.worldToLocal(_v);const y=Math.atan2(_v.x,_v.z),d=Math.hypot(_v.x,_v.z);if(Math.abs(y)<1.9&&d>.25){ty=THREE.MathUtils.clamp(y,-1.05,1.05);tp=THREE.MathUtils.clamp(Math.atan2(_v.y-1.62,d),-.5,.4);w=1}}
  this.lookY=damp(this.lookY,ty,5,dt);this.lookP=damp(this.lookP,tp,5,dt);this.lookW=damp(this.lookW,w,4,dt);
  if(this.lookW>.01&&b.Neck&&b.Head){this.turn(b.Neck,this.lookY*.4*this.lookW,this.lookP*.3*this.lookW);this.turn(b.Head,this.lookY*.55*this.lookW,this.lookP*.6*this.lookW)}}
 phaseS(){return this._ps||(this._ps=Math.random()*6)}
 turn(bone,yaw,pitch){ // rotate a bone in the character's own space, on top of the clip
  bone.parent.updateWorldMatrix(true,false);bone.parent.getWorldQuaternion(_q);this.root.getWorldQuaternion(_q2);const inv=_q.clone().invert().multiply(_q2); // root->parent
  const d=new THREE.Quaternion().setFromEuler(_e.set(-pitch,yaw,0,"YXZ"));const local=inv.clone().multiply(d).multiply(inv.clone().invert());bone.quaternion.premultiply(local)}
}
const SMILE=[["LMouthCorner",.75,-.35,.55],["RMouthCorner",.75,-.35,-.55],["LCheek",.55,.15,.1],["RCheek",.55,.15,-.1],["MUpperLip",.12,-.05,0]];
const ZL=new THREE.Vector3(0,0,1);

export async function makePerson(model,pack,tune){const sex=SEX[model];const [g,c]=await Promise.all([loadModel(model),loadPack(pack||"anim_"+sex)]);return new Person(g,c,sex,tune)}
