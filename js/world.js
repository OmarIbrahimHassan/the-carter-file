// The building: lobby, corridor and five rooms. Same floor plan and clue positions as version 0.5, so the game rules still fit.
// Pure geometry: this file also runs offline in tools/bake.mjs to pre-compute the lighting.
import * as THREE from "../vendor/three.module.js";
import {Kit,rnd,reseed} from "./kit.js";
import * as F from "./furniture.js";
const PI=Math.PI,C=F.COL;

export class Zone extends Kit{
 constructor(name){super();this.name=name;this.lights=[];this.screens=[];this.props={};this.cols=[];this.glass=[];this.sun=null;this.sky=null}
 _w(x,y,z,rx=0,ry=0,rz=0){return this.M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,"YXZ")),new THREE.Vector3(1,1,1)))}
 /** Area light. Default faces down. e is radiance. */
 light(x,y,z,w,h,c,e,ry=0,rx=PI/2){const k=new THREE.Color().setHex(c,THREE.LinearSRGBColorSpace);this.lights.push({m:this._w(x,y,z,rx,ry),w,h,c:[k.r**2.2*e,k.g**2.2*e,k.b**2.2*e]})}
 screen(key,w,h,x,y,z,ry=0,o={}){this.screens.push({key,w,h,m:this._w(x,y,z,o.rx||0,ry,0),lit:!!o.lit,prop:this._prop||null});if(!o.lit)this.lights.push({m:this._w(x,y,z+0,o.rx||0,ry),w,h,c:[.34,.36,.40],soft:1})}
 prop(key,fn){const s=this.batches;const had=this.props[key];this.batches=had||{};this._prop=key;fn(this);this.props[key]=this.batches;this._prop=null;this.batches=s;return this}
 col(w,h,d,x,y,z){const b=new THREE.Box3();const m=this._w(x,y,z);for(const a of [-1,1])for(const c of [-1,1])for(const e of [-1,1])b.expandByPoint(new THREE.Vector3(a*w/2,c*h/2,e*d/2).applyMatrix4(m));this.cols.push(b)}
 pane(w,h,x,y,z,ry=0,o={}){this.glass.push({w,h,m:this._w(x,y,z,0,ry),...o})}
}

export const LBR=11.6,LZ=4,CH=5.2,WH=4.4,TZ=5.2,VOISZ=LZ-LBR;
export const SPA=223,RCA=137;const atR=(a,r)=>[Math.sin(a*PI/180)*r,LZ+Math.cos(a*PI/180)*r];
export const [SPX,SPZ]=atR(SPA,LBR-3.9),SPRY=Math.atan2(-SPX,LZ-SPZ),[RCX,RCZ]=atR(RCA,LBR-4.1),RCRY=Math.atan2(-RCX,LZ-RCZ);
export const ROOMPOS=[{cx:20,side:-1},{cx:29,side:1},{cx:38,side:-1},{cx:47,side:1},{cx:56,side:-1}];
const wall={m:"plaster",r:0,step:.24};

function lobby(){const k=new Zone("lobby");reseed(11);
 // polished stone floor
 {const R=LBR+.15,n=46,g={p:[],n:[],u:[],i:[]};const S=150;for(let r=0;r<=n;r++)for(let s=0;s<=S;s++){const a=s/S*2*PI,q=R*r/n;g.p.push(q*Math.sin(a),0,q*Math.cos(a));g.n.push(0,1,0);g.u.push(q*Math.sin(a)/4.8,q*Math.cos(a)/4.8)}for(let r=0;r<n;r++)for(let s=0;s<S;s++){const a=r*(S+1)+s,b=a+S+1;g.i.push(a,b,b+1,a,b+1,a+1)}k.put(g,0,.0,LZ,{m:"marble"})}
 // walls by section: [from°, to°, finish]
 const SEC=[[0,24,"slat"],[24,28,"moss"],[28,52,"stone"],[52,68,"slat"],[68,70.5,"stone"],[99.5,102,"stone"],[102,118,"red"],[118,122,"moss"],[122,148,"slat"],[148,151,"moss"],[151,209,"vois"],[209,212,"moss"],[212,238,"red"],[238,242,"moss"],[242,268,"slat"],[268,298,"glass"],[298,302,"moss"],[302,330,"red"],[330,360,"stone"]];
 const arc=(a0,a1,r,y0,y1,o,st=.3)=>{const da=(a1-a0)*PI/180,nx=Math.max(1,Math.round(da*r/st)),ny=Math.max(1,Math.round((y1-y0)/st)),g={p:[],n:[],u:[],i:[]};for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const a=a1*PI/180-da*x/nx,yy=y0+(y1-y0)*y/ny;g.p.push(Math.sin(a)*r,yy,Math.cos(a)*r);g.n.push(-Math.sin(a),0,-Math.cos(a));g.u.push(x/nx*da*r/(o.us||4.8),yy/(o.us||4.8))}for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x;g.i.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}k.put(g,0,0,LZ,o)};
 for(const [a0,a1,t] of SEC){const mid=(a0+a1)/2,am=mid*PI/180;
  if(t==="slat"){arc(a0,a1,LBR,.1,WH,{c:0x1b120c,ro:.9});const n=Math.round((a1-a0)*PI/180*LBR/.105);for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,[x,z]=atR(a,LBR-.035);k.box(.058,WH-.1,.06,x,(WH+.1)/2,z,{m:"walnut",ry:a*PI/180+PI,r:.006,step:.8,uo:rnd(),vo:rnd(),c:[0xffffff,0xf3e6da,0xe9d8c8][(rnd()*3)|0]})}}
  else if(t==="stone")arc(a0,a1,LBR,.1,WH,{m:"marble"});
  else if(t==="moss")arc(a0,a1,LBR-.04,.1,WH,{m:"moss",us:1.4},.2);
  else if(t==="red"||t==="vois"){const w=2*LBR*Math.sin((a1-a0)*PI/360),da=(a1-a0)*PI/180,nx=44,ny=14,g={p:[],n:[],u:[],i:[]};const pg={};
   // back-lit fabric: brighter towards the lower middle, falling to deep wine at the edges
   for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const a=a1*PI/180-da*x/nx,yy=.1+(WH-.1)*y/ny;g.p.push(Math.sin(a)*LBR,yy,Math.cos(a)*LBR)}
   const b=k.b("glow"),base=b.P.length/3;for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const v=(y*(nx+1)+x)*3;b.P.push(g.p[v],g.p[v+1],g.p[v+2]+LZ);const a=a1*PI/180-da*x/nx;b.N.push(-Math.sin(a),0,-Math.cos(a));b.U.push(0,0);const u=x/nx*2-1,w2=(y/ny-.42)*2;const d=Math.min(1,Math.hypot(u*(t==="vois"?.95:.9),w2*.8)),q=Math.pow(1-d,1.2);b.C.push(.10+q*.95,.0015+q*q*.05,.006+q*.035);b.R.push(1,0)}
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=base+y*(nx+1)+x;b.I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}
   for(let i=0;i<3;i++){const a=a0+(a1-a0)*(i+.5)/3,[x,z]=atR(a,LBR-.03);k.light(x,1.9,z,w/3.2,2.4,0xff2a3c,.95,a*PI/180+PI,0)}}
  else if(t==="glass"){ // tall glazing to the city
   arc(a0,a1,LBR,3.75,WH,{m:"plaster"});arc(a0,a1,LBR,.0,.18,{c:0x2a2c30,ro:.5});const n=5;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,[x,z]=atR(a,LBR-.03);k.box(.07,3.6,.12,x,1.95,z,{c:0x24262a,ro:.4,me:.5,ry:a*PI/180})}for(const y of [.2,2.7,3.74])for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,[x,z]=atR(a,LBR-.06);k.box(2*LBR*Math.sin((a1-a0)*PI/360/n)+.02,.06,.1,x,y,z,{c:0x24262a,ro:.4,me:.5,ry:a*PI/180})}
   for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,[x,z]=atR(a,LBR-.02);k.light(x,1.95,z,1.18,3.4,0xe3efff,2.4,a*PI/180+PI,0);k.pane(1.2,3.5,x,1.95,z,a*PI/180+PI)}}
  arc(a0,a1,LBR-.02,WH+.09,CH,{m:"plaster"});arc(a0,a1,LBR-.05,0,.1,{c:0x232529,ro:.5})}
 // light cove between wall panels and ceiling band
 {const ring=(r,y,t,e)=>{const g=new THREE.TorusGeometry(r,t,5,120);k.put({p:g.attributes.position.array,n:g.attributes.normal.array,u:null,i:g.index.array},0,y,LZ,{m:"glow",c:0xfff4e6,e,rx:PI/2})};ring(LBR-.07,WH+.045,.035,2.2);ring(4.62,CH-.52,.03,2.4);ring(LBR-.4,CH-.02,.02,1.8)}
 for(let i=0;i<20;i++){const [x,z]=atR(i*18,LBR-.35);if(i*18>66&&i*18<104)continue;k.light(x,WH+.1,z,2.6,.28,0xfff1e0,2.2,i*18*PI/180)}
 // ceiling ring with recessed downlights, and the skylight drum
 {const g={p:[],n:[],u:[],i:[]},n=14,S=120;for(let r=0;r<=n;r++)for(let s=0;s<=S;s++){const a=s/S*2*PI,q=4.6+(LBR+.1-4.6)*r/n;g.p.push(q*Math.sin(a),0,q*Math.cos(a));g.n.push(0,-1,0);g.u.push(0,0)}for(let r=0;r<n;r++)for(let s=0;s<S;s++){const a=r*(S+1)+s,b=a+S+1;g.i.push(a,b+1,b,a,a+1,b+1)}k.put(g,0,CH,LZ,{m:"plaster"});
  const drum=(r,y0,y1,inn)=>{const h={p:[],n:[],u:[],i:[]};const ny=5;for(let y=0;y<=ny;y++)for(let s=0;s<=S;s++){const a=s/S*2*PI;h.p.push(r*Math.sin(a),y0+(y1-y0)*y/ny,r*Math.cos(a));h.n.push(-inn*Math.sin(a),0,-inn*Math.cos(a));h.u.push(0,0)}for(let y=0;y<ny;y++)for(let s=0;s<S;s++){const a=y*(S+1)+s,b=a+S+1;inn>0?h.i.push(a,b,a+1,a+1,b,b+1):h.i.push(a,a+1,b,a+1,b+1,b)}k.put(h,0,0,LZ,{m:"plaster"})};drum(4.6,CH-.5,CH+1.6,1);drum(4.72,CH-.5,CH,-1);
  const lip={p:[],n:[],u:[],i:[]};for(let s=0;s<=S;s++){const a=s/S*2*PI;for(const q of [4.6,4.72]){lip.p.push(q*Math.sin(a),CH-.5,q*Math.cos(a));lip.n.push(0,-1,0);lip.u.push(0,0)}}for(let s=0;s<S;s++){const a=s*2;lip.i.push(a,a+3,a+1,a,a+2,a+3)}k.put(lip,0,0,LZ,{m:"plaster"})}
 for(const [r,n] of [[9.9,30],[7.9,24],[6.1,18]])for(let i=0;i<n;i++){const [x,z]=atR((i+.5)*360/n,r);k.cyl(.07,.07,.012,x,CH-.006,z,{c:0xdedcd8,ro:.5,seg:14,r:0});k.cyl(.05,.05,.008,x,CH-.013,z,{m:"glow",c:0xfff0d8,e:3,seg:12,r:0})}
 for(let i=0;i<12;i++){const [x,z]=atR(i*30+15,9);k.light(x,CH-.03,z,1.4,1.4,0xfff0dc,1.25)}for(let i=0;i<8;i++){const [x,z]=atR(i*45,6.4);k.light(x,CH-.03,z,1.2,1.2,0xfff0dc,1.0)}
 k.at(0,CH+1.6,LZ,0,k=>{const n=28;for(let i=-4;i<=4;i++){const L=2*Math.sqrt(4.6*4.6-(i*1.02)**2);k.box(.05,.09,L,i*1.02,-.05,0,{c:0xe9e9e7,ro:.4});k.box(L,.09,.05,0,-.05,i*1.02,{c:0xe9e9e7,ro:.4})}});
 k.light(0,CH+1.58,LZ,6.8,6.8,0xdcebff,3.1);k.sun={d:[.36,1,.20],c:[7.5,6.7,5.4]};k.skyDisc={y:CH+1.72,r:4.7};
 // planter bench and tree
 k.at(0,0,TZ,0,k=>{k.lathe([[1.62,.62],[1.62,.40],[2.02,.40]].reverse().concat([]),0,0,0,{m:"solid",c:0xffffff,seg:1}); // spacer (kept tiny)
  k.lathe([[2.38,0],[2.38,.08],[2.30,.08],[2.30,.36,1],[2.46,.38,1],[2.48,.41,1],[2.48,.45,1],[2.44,.47,1],[1.98,.47],[1.98,.70,1],[1.95,.73,1],[1.78,.73,1],[1.76,.70],[1.76,.60]],0,0,0,{c:0xf1efeb,ro:.3,seg:72});
  k.lathe([[2.42,.472],[2.42,.50,1],[2.40,.515,1],[2.04,.515,1],[2.02,.50,1],[2.02,.472]],0,0,0,{m:"walnut",seg:72});k.lathe([[2.31,.10],[2.31,.13]],0,0,0,{m:"glow",c:0xffe0b0,e:2.2,seg:72});
  k.lathe([[1.77,.62],[1.2,.66,1],[.5,.70,1],[0,.70]],0,0,0,{m:"moss",seg:48,pu:1.4});
  reseed(5);const br=(p,d,r,l,dep)=>{const pts=[p.toArray()];let q=p.clone(),v=d.clone();for(let i=0;i<4;i++){v.add(new THREE.Vector3((rnd()-.5)*.30,rnd()*.10,(rnd()-.5)*.30)).normalize();q=q.clone().addScaledVector(v,l/4);pts.push(q.toArray())}k.tube(pts,[r,r*.55],{c:0x6a5846,ro:.95,seg:dep?7:12,sub:3});if(dep<3){const n=dep===0?5:3;for(let i=0;i<n;i++){const a=i/n*6.28+rnd()*1.2;const nd=v.clone().multiplyScalar(.75).add(new THREE.Vector3(Math.cos(a)*.85,.25+rnd()*.25,Math.sin(a)*.85)).normalize();br(q.clone().addScaledVector(v,-l*.12*i/n),nd,r*.52,l*(.62+rnd()*.16),dep+1)}}
   if(dep>=2){for(let i=0;i<(dep===2?7:9);i++){const t=rnd(),c=new THREE.Vector3(...pts[Math.min(4,1+(t*4|0))]);const o=c.clone().setY(c.y-2.4).normalize();F.card(k,i%3===0?3:0,.62+rnd()*.25,.66+rnd()*.3,c.x+(rnd()-.5)*.25,c.y+(rnd()-.5)*.2,c.z+(rnd()-.5)*.25,{ry:rnd()*6.28,rx:.4+rnd()*1.3,nn:[0,.75,.5],c:[0xffffff,0xeef5e0,0xdbe9cc,0xc6dab6][(rnd()*4)|0]})}}};
  br(new THREE.Vector3(0,.6,0),new THREE.Vector3(.04,1,.03),.20,2.15,0)});k.col(.6,4,.6,0,2,TZ);
 // media wall portal
 k.at(0,0,VOISZ,0,k=>{k.box(6.7,3.62,.62,0,1.81,.55,{c:0xf4f3f0,ro:.35,r:.02,step:.3});k.prop("screen",k=>k.box(6.02,3.44,.05,0,1.86,.88,{c:0x0a0a0c,ro:.3,r:.012}));k.screen("lobby",5.9,3.32,0,1.86,.907,0);k.box(6.72,.03,.64,0,3.64,.55,{m:"glow",c:0xfff2e4,e:2});k.light(0,1.86,.93,5.9,3.3,0xffb0a8,.35,0,0)});k.col(6.7,3.7,.8,0,1.85,VOISZ+.55);
 // desks
 const deskR=(x,z,ry,w,key)=>k.at(x,0,z,ry,k=>{k.prop(key,k=>{k.box(w,1.02,.62,0,.53,.10,{c:0xf4f3f0,ro:.28,r:.03,step:.22});k.box(w+.02,.035,.64,0,.16,.10,{m:"glow",c:0xff2436,e:1.5,r:0})});k.box(w+.12,.05,.74,0,1.065,.10,{m:"marble",r:.012,step:.2});k.box(w-.1,.04,.62,0,.74,-.45,{m:"walnut",r:.01,step:.25});for(const s of [-1,1])k.box(.06,1.0,.9,s*(w/2-.03),.5,-.32,{c:0xf4f3f0,ro:.3,step:.3});k.light(0,.16,.45,w,.1,0xff2436,1.2,0,0)});
 deskR(SPX,SPZ,SPRY,3,"desk");deskR(RCX,RCZ,RCRY,3.6,"rec");
 k.at(SPX,0,SPZ,SPRY,k=>{F.laptop(k,"su",-.75,.76,-.42,PI);F.smallPlant(k,1.18,1.09,.1,1.2);k.box(.24,.006,.32,.35,1.094,.08,{c:0xf6f4ef,ro:.9,r:0,ry:.2});k.cyl(.006,.006,.14,.52,1.1,.1,{c:0x1a1a1c,rx:PI/2,ry:.5,seg:8});k.screen("sulabel",1.5,.30,0,.62,.4115,0,{lit:1})});
 k.at(RCX,0,RCZ,RCRY,k=>{F.monitor(k,"visitor",-.7,.76,-.42,PI);F.keyboard(k,-.7,.76,-.66,PI);F.monitor(k,"visitor2",.5,.76,-.42,PI);F.smallPlant(k,-1.5,1.09,.1,1.3);k.box(.3,.02,.22,.9,1.10,.08,{c:0x26282c,ro:.5});F.mug(k,1.35,.76,-.5)});
 {const [x,z]=atR(SPA,LBR-.12);k.screen("speakup",3.2,1,x,2.9,z,SPA*PI/180+PI);}{k.screen("vois",3.9,.95,0,4.12,VOISZ+.28,0)}
 // lounge clusters: curved seating instead of cubes
 const lounge=(x,z,ry,c,ck)=>k.at(x,0,z,ry,k=>{F.sofa(k,0,.75,0,c,2.3);F.armchair(k,-1.55,-.55,1.15,ck);F.roundTable(k,.0,-.55,.42,.36);F.roundTable(k,.62,-.85,.26,.44,{m:"marble"});F.books(k,-.1,.375,-.52,1.6,3,.2);F.mug(k,.6,.455,-.82);F.cushion(k,-.8,.50,.52,.15,ck);F.cushion(k,.82,.50,.52,-.2,0xd9d2c5)});
 lounge(-6.7,8.3,-2.36,0x555a62,0x9b1c26);lounge(6.75,9.25,2.5,0x6b655c,0x9b1c26);
 {const [x,z]=atR(312,LBR-3.1);k.quad(3.6,3.2,x,.008,z,{m:"carpet",c:0x8f8a86,rx:-PI/2,ry:.78,step:.18})}{const [x,z]=atR(52,LBR-3);k.quad(3.6,3.2,x,.008,z,{m:"carpet",c:0x8f8a86,rx:-PI/2,ry:-.72,step:.18})}
 for(const [a,t] of [[26,1],[69,0],[101,0],[120,1],[149.5,0],[210.5,0],[240,1],[300,0]]){const [x,z]=atR(a,LBR-.85);t?F.monstera(k,x,z,1.25):F.ficus(k,x,z,1.35,0x2a2b2e)}
 for(const [a,r] of [[14,LBR-1.2],[346,LBR-1.2]]){const [x,z]=atR(a,r);F.armchair(k,x,z,a*PI/180,0x5b6068)}
 // way through to the offices
 {const px=Math.sqrt(LBR*LBR-9);for(const s of [-1,1]){k.box(.42,CH,1.0,px+.02,CH/2,5+s*3.5,{c:0xf4f3f0,ro:.35,step:.3});}k.box(.5,CH-3.0,6.4,px,3.0+(CH-3.0)/2,5,{c:0xf4f3f0,ro:.35,step:.3});k.screen("offices",3.2,.55,px-.262,3.95,5,-PI/2,{lit:1})}
 for(let i=0;i<48;i++){const a=i*7.5;if(a>72&&a<98)continue;const [x,z]=atR(a,LBR+.1);k.col(1.6,CH,.3,0,-50,0);k.at(x,CH/2,z,a*PI/180,k=>k.col(.6,CH,.3,0,0,0))}
 k.probes={min:[-12,-8],max:[12,16],step:1.5};k.box3=[[-LBR,0,LZ-LBR],[LBR,CH,LZ+LBR],[0,1.9,LZ]];return k}

function corridor(){const k=new Zone("corr");reseed(23);const x0=Math.sqrt(LBR*LBR-9)-.2,x1=66,H=3;
 k.quad(x1-x0,6,(x0+x1)/2,.0,5,{m:"marble",rx:-PI/2,step:.22});
 k.quad(x1-x0,6,(x0+x1)/2,H,5,{m:"plaster",rx:PI/2,step:.35});
 const doorsN=[20,38,56],doorsS=[29,47];const side=(z,ds,sg)=>{let s=x0;for(const d of [...ds,null]){const e=d==null?x1:d-1.3;const w=e-s;k.box(w,H,.24,(s+e)/2,H/2,z-sg*.12,{...wall});k.box(w,.10,.02,(s+e)/2,.05,z+sg*.012,{c:0x26282c,ro:.5,r:.002,step:.6});k.box(w,.016,.02,(s+e)/2,.115,z+sg*.012,{m:"glow",c:0xffe6c4,e:1.6,r:0,step:3});k.light((s+e)/2,.12,z+sg*.05,w,.05,0xffe2bc,1.3,sg>0?0:PI,0);if(d!=null){k.box(2.6,H-2.42,.24,d,2.42+(H-2.42)/2,z-sg*.12,wall);s=d+1.3}}};side(2,doorsN,1);side(8,doorsS,-1);
 k.col(x1-x0,H,.3,(x0+x1)/2,H/2,1.85);k.col(x1-x0,H,.3,(x0+x1)/2,H/2,8.15);
 // door sets
 const door=(i,x,z,sg)=>k.at(x,0,z,sg>0?0:PI,k=>{k.box(.07,2.46,.30,-1.265,1.23,-.10,{c:0x1f2124,ro:.45,me:.4});k.box(.07,2.46,.30,1.265,1.23,-.10,{c:0x1f2124,ro:.45,me:.4});k.box(2.6,.07,.30,0,2.425,-.10,{c:0x1f2124,ro:.45,me:.4});
  k.prop("door"+i,k=>{k.box(1.62,2.36,.05,-.40,1.19,-.12,{m:"walnut",r:.004,step:.3,uv:1.7,uo:.13*i});k.box(.022,1.1,.05,.28,1.15,-.055,{c:0xc4c7cb,ro:.25,me:1,r:.008});for(const y of [.75,1.55])k.box(.022,.022,.06,.28,y,-.085,{c:0xc4c7cb,ro:.25,me:1})});
  k.box(.05,2.36,.10,.445,1.19,-.12,{c:0x1f2124,ro:.45,me:.4});k.box(.75,2.36,.012,.845,1.19,-.12,{m:"glow",c:0xffe9cf,e:.62,r:0,step:.6});for(const y of [.5,.95,1.4,1.85])k.box(.75,.05,.02,.845,y,-.11,{c:0xf4efe6,ro:.8,r:0});k.light(.845,1.19,-.08,.75,2.3,0xffe0bd,.75,0,0);
  k.at(-1.95,1.72,.0,0,k=>{k.box(.86,.60,.025,0,0,.014,{c:0x17181b,ro:.4,r:.006});k.screen("sign"+i,.84,.58,0,0,.0275,0,{lit:1})});k.box(.05,.09,.02,-1.40,1.15,.012,{c:0x17181b,ro:.4});k.prop("lock"+i,k=>k.box(.03,.012,.006,-1.40,1.175,.024,{c:0xffffff,ro:.5,r:0}))});
 door(1,20,2,1);door(2,29,8,-1);door(3,38,2,1);door(4,47,8,-1);door(5,56,2,1);
 // ceiling: continuous light slots and downlights over the doors
 for(let x=13.5;x<65;x+=4.4){for(const z of [5]){k.box(3.6,.02,.16,x,H-.002,z,{c:0xdcdad6,ro:.5,r:.002});F.panel(k,x,z,3.5,.09,7,H)}}
 for(const [x,z] of [[20,2.9],[29,7.1],[38,2.9],[47,7.1],[56,2.9]]){for(const s of [-.6,.6]){k.cyl(.07,.07,.012,x+s,H-.006,z,{c:0x26282c,ro:.5,seg:14,r:0});k.cyl(.045,.045,.008,x+s,H-.013,z,{m:"glow",c:0xffe6c0,e:3,seg:12,r:0})}k.light(x,H-.03,z,1.4,.3,0xffdcb0,3.6)}
 // wall features: slat bays, back-lit red panels, art and benches
 const bay=(x,z,sg,t)=>k.at(x,0,z,sg>0?0:PI,k=>{if(t==="slat"){k.box(3.2,2.7,.02,0,1.4,.012,{c:0x1b120c,ro:.9,r:0});for(let i=0;i<31;i++)k.box(.055,2.7,.045,-1.54+i*.1027,1.4,.04,{m:"walnut",r:.005,step:.9,uo:rnd(),vo:rnd()})}
  else if(t==="red"){k.box(3.1,2.56,.05,0,1.42,.02,{c:0x17181b,ro:.4});const b=k.b("glow");k.quad(3.0,2.46,0,1.42,.048,{m:"glow",lin:[.52,.008,.018],step:.3});k.light(0,1.42,.06,3,2.4,0xff2a3c,.55,0,0);k.screen("redtxt"+(x|0),2.6,1.3,0,1.45,.056,0)}
  else if(t==="art"){F.frame(k,-.95,1.6,0,0,1.25,.95,"art"+(x|0)+"a");F.frame(k,.95,1.6,0,0,1.25,.95,"art"+(x|0)+"b");k.box(1.9,.06,.42,0,.44,.30,{m:"walnut",r:.012,step:.2});for(const s of [-.75,.75])k.box(.05,.41,.34,s,.205,.30,{c:0x1f2124,ro:.45,me:.5});for(const s of [-.95,.95])k.light(s,2.7,.45,.5,.15,0xffe3bd,3.5)}
  else if(t==="moss"){k.box(3.1,2.5,.06,0,1.42,.02,{c:0x17181b,ro:.5});k.quad(3.0,2.4,0,1.42,.055,{m:"moss",step:.2});k.light(0,2.75,.3,2.6,.12,0xfff0d8,4)}});
 bay(25,2,1,"slat");bay(32.6,2,1,"art");bay(43.5,2,1,"red");bay(50,2,1,"slat");bay(62,2,1,"art");bay(16.5,8,-1,"art");bay(22,8,-1,"red");bay(38,8,-1,"moss");bay(55,8,-1,"slat");bay(61.5,8,-1,"red");
 for(const [x,z,t] of [[14.4,2.7,0],[33.6,7.4,1],[42.6,7.4,0],[52.4,7.3,1],[59.2,2.7,0]])t?F.monstera(k,x,z,1.1):F.ficus(k,x,z,1.15);
 // glazed end wall
 k.box(.2,.5,6,66,.25,5,wall);k.box(.2,.4,6,66,2.8,5,wall);for(const z of [2,3.5,5,6.5,8])k.box(.1,2.2,.07,65.95,1.55,z,{c:0x24262a,ro:.4,me:.5});for(const y of [.52,2.6])k.box(.1,.05,6,65.95,y,5,{c:0x24262a,ro:.4,me:.5});for(let i=0;i<4;i++){k.light(65.9,1.55,2.75+i*1.5,1.4,2.0,0xdfeeff,3.4,-PI/2,0)}k.pane(6,2.1,65.98,1.55,5,-PI/2);k.sun={d:[.80,.42,.30],c:[7,5.6,3.8]};
 F.ficus(k,64.9,2.8,1.25,0x2a2b2e);F.ficus(k,64.9,7.2,1.25,0x2a2b2e);F.armchair(k,64.1,4.2,-1.9,0x9b1c26);F.armchair(k,64.1,5.8,-1.25,0x5b6068);F.roundTable(k,64.7,5,.28,.45);k.col(.2,3,6,66,1.5,5);
 k.probes={min:[11,2.7],max:[65.6,7.3],step:1.15};k.box3=[[x0,0,2],[66,3,8],[38,1.5,5]];return k}

/* ---------------- rooms: local space, door wall at z=0, window wall at z=10, x from -6 to 6 ---------------- */
function shell(k,o){const H=3,W=12,D=10;
 k.quad(W,D,0,0,D/2,{m:o.floor,c:o.floorC,rx:-PI/2,step:.105,uo:o.uo||0});
 k.quad(W,D,0,H,D/2,{m:"ceil",rx:PI/2,step:.3});
 const wc=(o.wallC)||0xffffff,wl=(w,h,x,y,z,ry,c)=>k.box(w,h,.12,x,y,z,{...wall,c:c||wc,ry});
 // side walls
 for(const s of [-1,1]){const c=o.accent&&o.accent.side===s?o.accent.c:wc;wl(D,H,s*(W/2+.06),H/2,D/2,PI/2,c);k.box(D,.09,.018,s*(W/2-.009),.045,D/2,{c:0xe9e7e2,ro:.5,ry:PI/2,r:.003,step:.6})}
 k.col(.3,H,D,-W/2-.1,H/2,D/2);k.col(.3,H,D,W/2+.1,H/2,D/2);k.col(W,H,.3,0,H/2,-.1);k.col(W,H,.3,0,H/2,D+.12);
 // door wall with door and glazed side panel
 wl(W/2-1.3,H,-(W/4+.65),H/2,-.06,0);wl(W/2-1.3,H,W/4+.65,H/2,-.06,0);wl(2.6,H-2.42,0,2.42+(H-2.42)/2,-.06,0);for(const s of [-1,1])k.box(W/2-1.3,.09,.018,s*(W/4+.65),.045,.009,{c:0xe9e7e2,ro:.5,r:.003,step:.6});
 for(const s of [-1,1])k.box(.07,2.46,.2,s*1.265,1.23,-.02,{c:0x1f2124,ro:.45,me:.4});k.box(2.6,.07,.2,0,2.425,-.02,{c:0x1f2124,ro:.45,me:.4});
 k.prop("exit",k=>{k.box(1.62,2.36,.05,.40,1.19,-.02,{m:"walnut",r:.004,step:.3,uv:1.7});k.box(.022,1.1,.05,-.28,1.15,.045,{c:0xc4c7cb,ro:.25,me:1,r:.008});for(const y of [.75,1.55])k.box(.022,.022,.06,-.28,y,.015,{c:0xc4c7cb,ro:.25,me:1})});k.box(.05,2.36,.10,-.445,1.19,-.02,{c:0x1f2124,ro:.45,me:.4});k.box(.75,2.36,.012,-.845,1.19,-.03,{m:"glow",c:0xfff2e2,e:.8,r:0,step:.6});k.light(-.845,1.19,.0,.75,2.3,0xffeedd,.7,0,0);
 k.box(.10,.13,.012,1.5,1.2,.006,{c:0xf4f3f0,ro:.5,r:.003});k.box(.3,.12,.03,0,2.62,.02,{m:"glow",lin:[.02,.55,.20],r:0});
 // window wall: [x0,x1,sill,head]
 let s=-W/2;for(const [a,b,sl,hd] of [...o.win,[W/2,W/2,0,0]]){if(a>s)k.box(a-s,H,.2,(a+s)/2,H/2,D+.1,{...wall,c:o.backC||wc});if(b>a){const w=b-a,x=(a+b)/2;if(sl>0)k.box(w,sl,.2,x,sl/2,D+.1,{...wall,c:wc});k.box(w,H-hd,.2,x,(H+hd)/2,D+.1,{...wall,c:wc});k.box(w+.02,.035,.30,x,sl+.01,D+.0,{c:0xf4f3f0,ro:.35});const n=Math.max(1,Math.round(w/1.35));for(let i=0;i<=n;i++)k.box(.055,hd-sl,.08,a+w*i/n,(sl+hd)/2,D+.12,{c:0x24262a,ro:.4,me:.5});for(const y of [sl+.03,hd-.03])k.box(w,.055,.08,x,y,D+.12,{c:0x24262a,ro:.4,me:.5});
   k.light(x,(sl+hd)/2,D+.08,w,hd-sl,o.skyC||0xd9e9ff,o.skyE||3,PI,0);k.pane(w,hd-sl,x,(sl+hd)/2,D+.13,PI);if(o.blind){const h=(hd-sl)*o.blind;for(let i=0;i<n;i++)k.box(w/n-.07,h,.006,a+w*(i+.5)/n,hd-h/2,D+.03,{m:"plaster",c:0xefe9df,r:0,step:.3})}}s=b}
 if(!o.noBase)k.box(W,.09,.018,0,.045,D-.009,{c:0xe9e7e2,ro:.5,r:.003,step:.6});
 k.sun=o.sun?{d:o.sun,c:o.sunC||[7,6,4.6]}:null;k.sky={e:o.skyDim||1,c:o.skyT||0xffffff};k.probes={min:[-6,0],max:[6,10],step:1,local:1};
 for(const [x,z] of o.vents||[[-4.5,5],[4.5,5]])k.box(.58,.012,.58,x,H-.004,z,{c:0xd8d7d3,ro:.6,r:.003})}
const inRoom=(i,o,fn)=>{const k=new Zone("r"+(i+1));reseed(100+i*7);const {cx,side}=ROOMPOS[i];k.at(cx,0,side<0?2:8,side<0?PI:0,k=>{shell(k,o);fn(k)});if(k.sun&&side<0)k.sun={d:[-k.sun.d[0],k.sun.d[1],-k.sun.d[2]],c:k.sun.c};const z0=side<0?-8:8;k.box3=[[cx-6,0,z0],[cx+6,3,z0+10],[cx,1.5,z0+5]];k.M0=new THREE.Matrix4().compose(new THREE.Vector3(cx,0,side<0?2:8),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,side<0?PI:0,0)),new THREE.Vector3(1,1,1));return k};
const slatWall=(k,x0,x1,z,h=3)=>{k.box(x1-x0,h,.015,(x0+x1)/2,h/2,z,{c:0x1b120c,ro:.9,r:0});const n=Math.round((x1-x0)/.1);for(let i=0;i<n;i++)k.box(.054,h,.04,x0+(i+.5)*(x1-x0)/n,h/2,z-.025,{m:"walnut",r:.005,step:.9,uo:rnd(),vo:rnd()})};
const label=(k,key,x,y,z,ry,w=1.9,h=.24)=>k.screen(key,w,h,x,y,z,ry,{lit:1});

function room1(){return inRoom(0,{floor:"oak",win:[[.35,5.6,.35,2.75]],blind:.16,sun:[-.42,.62,.66],sunC:[9,7.4,5.2],skyE:3.2,wallC:0xf6f3ee,accent:{side:1,c:0xe4ddd2}},k=>{
 slatWall(k,-3.6,.2,9.97);F.tvWall(k,"mon",-1.6,1.58,9.92,PI,2.2,1.24);k.box(3.0,.42,.40,-1.7,.32,9.72,{m:"walnut",r:.006,step:.25});F.books(k,-2.9,.535,9.72,PI,7,.2);F.snake(k,-.55,.55,9.72,.8);k.box(.18,.10,.18,-.55,.56,9.72,{c:0xefeeea,ro:.4});label(k,"lab1",-1.6,2.62,9.915,PI);
 k.quad(5.2,3.8,0,.007,5.6,{m:"carpet",c:0x7d8790,rx:-PI/2,step:.105});k.quad(5.34,3.94,0,.0045,5.6,{c:0x3b4148,ro:1,rx:-PI/2,step:.2});
 F.table(k,0,5.6,0,3.4,1.5);for(const x of [-1.15,0,1.15]){F.chair(k,x+(rnd()-.5)*.08,4.42,PI+(rnd()-.5)*.3,0x44525f);F.chair(k,x+(rnd()-.5)*.08,6.78,(rnd()-.5)*.35,0x44525f)}
 for(const x of [-.95,.95])F.pendant(k,x,5.6,1.95);for(const [x,z] of [[-3,2.4],[3,2.4],[-3.4,7.6],[3.4,7.6]])F.panel(k,x,z,1.2,.3,4.2);
 k.prop("tray",k=>{k.box(.235,.012,.32,.6,.768,5.42,{c:0x1f3350,ro:.5,r:.003,ry:.12});F.paperStack(k,.6,.775,5.42,.12,3)});k.screen("pack",.2,.283,.6,.7875,5.42,PI+.12,{lit:1,rx:-PI/2});
 F.laptop(k,"lap1",-.95,.76,5.95,PI+.15);F.bottle(k,.05,.76,5.7);F.bottle(k,.16,.76,5.78);F.mug(k,-.45,.76,5.25);F.mug(k,1.2,.76,5.95,0x9b1c26);F.paperStack(k,-1.15,.76,5.25,.2,2);F.paperStack(k,1.05,.76,5.6,-.1,2);
 // Family Day noticeboard on the left wall
 k.at(-5.985,1.62,4.6,PI/2,k=>{k.prop("pin",k=>{k.box(2.1,1.3,.03,0,0,.018,{m:"walnut",r:.006,step:.25});k.box(2.0,1.2,.01,0,0,.036,{m:"fabric",c:0xc3a579,r:0,step:.2})});const ph=[[-.62,.24,.05],[.05,.30,-.04],[-.58,-.32,-.05],[.08,-.27,.04]];ph.forEach(([x,y,r],i)=>{k.box(.44,.34,.004,x,y,.044,{c:0xfdfcf8,ro:.6,r:0,rz:r});k.screens.push({key:"ph"+i,w:.40,h:.27,m:k._w(x,y+.015,.0475,0,0,r),lit:true,prop:null});k.sph(.011,x,y+.15,.05,{c:C.red,ro:.4,seg:8})});k.screen("famday",.5,.62,.68,.02,.0425,0,{lit:1})});k.light(-5.4,2.92,4.6,.3,1.6,0xffe3bd,3.4);
 k.prop("frame",k=>k.at(5.80,0,7.2,-PI/2,k=>{}));F.shelf(k,5.80,7.2,PI/2,2.0,2.15,.36,5);k.at(5.80,0,7.2,PI/2,k=>{F.binders(k,-.88,.09,0,0,8,[0xefeeea,0x24272d,0x9b1c26]);F.binders(k,.2,.09,0,0,9,[0x3d4a5a,0xefeeea]);F.books(k,-.9,.505,0,0,16);F.binders(k,.35,.505,0,0,7,[0x9b1c26,0xefeeea,0x24272d]);F.books(k,.05,.92,0,0,11);F.smallPlant(k,-.72,.92,0,1.2);F.books(k,-.9,1.33,0,0,8);F.binders(k,.42,1.33,0,0,6,[0x24272d,0xefeeea]);F.books(k,-.3,1.75,0,0,14,.24);F.smallPlant(k,.74,1.75,0,1.3);
  k.prop("frame",k=>{k.box(.075,.33,.28,.17,1.50,-.03,{c:C.red,ro:.5,r:.005});k.box(.05,.12,.003,.17,1.54,-.172,{c:0xf8f7f3,ro:.9,r:0});k.screen("report",.062,.25,.17,1.50,-.1738,Math.PI,{lit:1})})});k.col(.5,2.2,2.1,5.8,1.1,7.2);
 F.evidence(k,5.62,1.45,PI/2);F.ficus(k,-5.2,9.1,1.35);F.monstera(k,-5.25,.85,1.15);F.snake(k,2.2,.40,9.86,.75);k.box(.5,.09,.14,2.2,.41,9.88,{c:0xefeeea,ro:.4});
 k.at(-5.62,0,2.35,PI/2,k=>{k.box(.34,1.0,.34,0,.5,0,{c:0xf4f3f0,ro:.4,r:.02});k.cyl(.13,.13,.36,0,1.2,0,{c:0x9cc4d8,ro:.08,seg:20});k.box(.2,.08,.03,0,.82,-.175,{...{c:0x26282c,ro:.5}})})})}

function room2(){return inRoom(1,{floor:"oak",uo:.3,win:[[1.2,5.7,.0,2.75]],sun:[-.25,.36,.90],sunC:[10,6.6,3.4],skyC:0xffe2bf,skyE:2.5,skyT:0xffdcb0,wallC:0xf4eee4,accent:{side:-1,c:0xd9cbb8},noBase:1},k=>{
 slatWall(k,-5.99,-1.5,9.97);label(k,"lab2",-3.7,2.5,9.915,PI,2.2,.28);
 k.at(-2.6,0,7.6,PI,k=>{k.box(3.1,1.0,.52,0,.52,.10,{c:0xf4f3f0,ro:.3,r:.03,step:.2});for(let i=0;i<30;i++)k.box(.05,.86,.03,-1.45+i*.1,.52,.37,{m:"walnut",r:.005,step:.9,uo:rnd()});k.box(3.2,.045,.66,0,1.045,.10,{m:"marble",r:.012,step:.16});k.box(3.0,.035,.55,0,.74,-.42,{m:"walnut",r:.008,step:.25});k.box(3.12,.02,.02,0,.09,.37,{m:"glow",c:0xffd9a8,e:2,r:0});k.light(0,.09,.42,3,.05,0xffd9a8,2,0,0);F.monitor(k,"visitor",.55,.76,-.35,PI);F.keyboard(k,.55,.76,-.6,PI)});
 k.prop("bill",k=>{k.box(.245,.014,.34,-2.2,1.078,7.48,{c:0x2b2d31,ro:.5,r:.004,ry:-.08});k.box(.07,.02,.02,-2.2,1.09,7.62,{c:0xc4c7cb,me:1,ro:.3})});k.screen("log",.215,.30,-2.2,1.0865,7.47,PI-.08,{lit:1,rx:-PI/2});
 k.prop("inv",k=>{k.box(.36,.012,.28,-3.6,1.076,7.5,{m:"walnut",r:.004});for(const [w,d,x,z] of [[.36,.012,0,.134],[.36,.012,0,-.134],[.012,.28,.174,0],[.012,.28,-.174,0]])k.box(w,.05,d,-3.6+x,1.095,7.5+z,{m:"walnut",r:.003})});k.screen("card",.23,.155,-3.6,1.0855,7.5,PI+.2,{lit:1,rx:-PI/2});for(let i=0;i<3;i++)k.box(.22,.002,.11,-3.62+i*.012,1.083,7.53,{c:0xf6f3ea,ro:.9,r:0,ry:-.15*i});
 F.smallPlant(k,-1.35,1.07,7.5,1.4);k.sph(.028,-2.95,1.085,7.42,{c:0xc9a24a,me:1,ro:.25,seg:14});k.cyl(.035,.038,.012,-2.95,1.072,7.42,{c:0x1d1e21,ro:.4});
 F.tvWall(k,"reg",-.2,1.68,9.98,PI,1.72,.97);
 F.whiteboard(k,"cal",-5.985,1.62,4.2,PI/2,2.1,1.18);k.light(-5.4,2.92,4.2,.3,1.8,0xffe6c4,3);
 k.quad(4.6,4.4,2.7,.007,4.4,{m:"carpet",c:0x9b958c,rx:-PI/2,step:.105});F.sofa(k,4.35,4.4,PI/2,0x3f6660,2.7);F.cushion(k,4.05,.52,3.6,-PI/2+.15,0xb9853c);F.cushion(k,4.08,.52,5.3,-PI/2-.2,0xd9d2c5);F.armchair(k,1.35,2.75,PI-.75,0x8c4a2f);F.armchair(k,1.35,6.1,.55,0x8c4a2f);F.roundTable(k,2.45,4.4,.55,.36);F.roundTable(k,3.05,3.75,.3,.46,{m:"marble"});F.books(k,2.3,.375,4.45,1.2,4,.2);F.mug(k,2.65,.375,4.6);F.mug(k,3.05,.475,3.72,0x2b2d31);F.lamp(k,3.12,.474,3.92);
 // coffee bar on the right wall by the door
 k.at(5.66,0,2.9,PI/2,k=>{});for(const [x,z] of [[2.0,4.4],[3.0,4.4]])F.pendant(k,x,z,2.0,0xb98a4e,7,3,.17);for(const x of [-3.5,-2.6,-1.7])F.pendant(k,x,7.45,2.1,0x1d1e21,6.5,3,.12);for(const [x,z] of [[-3.4,3],[-.2,2.2],[2.6,1.6],[-.4,6.2]])F.panel(k,x,z,1.2,.3,3.4);
 F.evidence(k,5.62,1.45,PI/2);F.ficus(k,5.2,9.1,1.5);F.monstera(k,-5.25,1.05,1.15,0xefeeea);F.ficus(k,-5.35,9.1,1.3);F.frame(k,5.985,1.65,4.4,-PI/2,1.5,1.0,"artR2")})}

function room3(){return inRoom(2,{floor:"carpet",floorC:0x8794a3,win:[[-5.4,-.35,.75,2.7],[.35,5.4,.75,2.7]],blind:.32,sun:[.55,.75,.42],sunC:[8,7.4,6.4],skyE:3.3,wallC:0xf5f5f3,accent:{side:-1,c:0xffffff}},k=>{
 for(const [x,key] of [[-3.5,"desk1"],[0,"portal"],[3.5,"inbox"]]){F.desk(k,x,6.75,0,2.1,.9,{top:"oak",screenC:0x77808b});
  if(key==="portal"){k.prop("term",k=>k.at(x,.76,6.98,0,k=>{k.box(.30,.014,.20,0,.007,.05,{c:0x1c1d20,ro:.42,me:.6});k.box(.045,.30,.025,0,.16,.085,{c:0x1c1d20,ro:.42,me:.6});k.box(1.0,.58,.024,0,.44,.05,{c:0x101113,ro:.4,r:.006})}));k.screen("portal",.98,.56,x,.76+.44,6.98+.0365,PI)}else F.monitor(k,key,x,.76,6.95,0,.66,.38);
  F.keyboard(k,x-.05,.76,6.55)}
 F.chair(k,-3.35,5.95,PI+.2,0x44525f);F.chair(k,1.15,5.75,PI-.95,0x44525f);F.chair(k,3.5,6.02,PI,0x44525f);
 k.prop("vm",k=>k.at(-2.85,.76,6.62,-.35+PI,k=>{k.box(.20,.03,.22,0,.022,0,{c:0x232529,ro:.45,r:.01,rx:.12});k.box(.055,.032,.215,-.062,.06,0,{c:0x17181b,ro:.4,r:.014,rx:.12});k.box(.085,.004,.05,.045,.048,.055,{c:0x5f7c86,ro:.2,rx:.12,r:0});for(let i=0;i<3;i++)for(let j=0;j<4;j++)k.box(.017,.005,.014,.018+i*.026,.042,.012-j*.022,{c:0x4a4d53,ro:.6,rx:.12,r:.002});k.box(.02,.008,.012,.075,.052,.088,{m:"glow",lin:[2.2,.05,.06],r:0})}));
 F.lamp(k,-4.3,.76,7.0,.6);F.mug(k,-4.1,.76,6.6);F.books(k,3.98,.76,7.0,PI+.1,6,.24);F.mug(k,2.85,.76,6.7,0x9b1c26);F.paperStack(k,.72,.76,6.62,.15,4);F.smallPlant(k,-.75,.76,7.0,1.2);k.box(.076,.002,.076,.36,1.36,7.008,{c:0xffe27a,ro:.9,r:0,rx:PI/2,rz:.08});F.paperStack(k,-3.95,.76,6.5,-.1,3);
 F.whiteboard(k,"wb",-5.985,1.6,3.6,PI/2,2.3,1.25);F.printer(k,5.3,3,PI/2);k.prop("qp",k=>{k.at(5.3,0,3,PI/2,k=>{k.box(.40,.012,.34,0,1.062,.02,{c:0xdadad7,ro:.55,r:.003});k.box(.214,.004,.30,0,1.073,-.02,{c:0xfbfaf6,ro:.9,r:0})})});k.at(5.3,0,3,PI/2,k=>k.screen("quote",.21,.297,0,1.0762,-.02,PI,{lit:1,rx:-PI/2}));k.col(.7,1.1,.7,5.3,.55,3);
 F.shelf(k,5.80,7.7,PI/2,1.7,1.65,.36,4,"oak");k.at(5.8,0,7.7,PI/2,k=>{F.binders(k,-.78,.09,0,0,9,[0xefeeea,0x3d4a5a]);F.binders(k,.0,.09,0,0,8,[0x24272d,0xefeeea,0x9b1c26]);F.binders(k,-.76,.48,0,0,7,[0x9b1c26,0xefeeea]);F.books(k,.05,.48,0,0,12);F.books(k,-.76,.87,0,0,10);F.binders(k,.15,.87,0,0,7,[0x3d4a5a,0xefeeea]);F.books(k,-.7,1.27,0,0,9);F.smallPlant(k,.55,1.27,0,1.4)});
 for(const [x,z] of [[-3.5,3],[0,3],[3.5,3],[-3.5,6.4],[0,6.4],[3.5,6.4]])F.panel(k,x,z,1.5,.3,4);F.monstera(k,-5.3,9.0,1.2,0xefeeea);F.ficus(k,5.3,9.35,1.05);F.ficus(k,-5.3,.85,1.2);F.clockW(k,2.6,2.3,.0,0);k.quad(3.0,2.2,0,.0055,3,{m:"carpet",c:0x5d6875,rx:-PI/2,step:.15});F.roundTable(k,3.2,1.5,.42,.72,{m:"oak"});F.meetChair(k,2.45,1.5,-PI/2,0x9b1c26);F.meetChair(k,3.95,1.5,PI/2,0x9b1c26)})}

function room4(){return inRoom(3,{floor:"carpet",floorC:0x8d8f8c,win:[[.6,5.5,.75,2.7]],blind:.5,sun:[-.5,.28,.82],sunC:[8.5,4.6,1.9],skyC:0xffc890,skyE:1.6,skyT:0xffb877,skyDim:.8,wallC:0xeeeae3,accent:{side:1,c:0x39424c}},k=>{
 label(k,"lab4",-3,2.5,9.985,PI);F.desk(k,0,6.7,0,2.5,1.0,{top:"walnut",screenC:0x55606b});F.monitor(k,"mydesk",.0,.76,7.0,0,.66,.38);F.keyboard(k,-.02,.76,6.86);F.chair(k,1.75,5.75,PI-1.1,0x2f3a44);F.lamp(k,-1.08,.76,7.0,.9);F.mug(k,.62,.76,7.0,0x9b1c26);F.books(k,.78,.76,7.02,PI,5,.22);F.smallPlant(k,-.62,.76,7.05,1.1);
 k.prop("req",k=>{k.box(.26,.014,.13,-.2,.769,6.42,{c:0xb98f5a,ro:.9,r:.003,ry:.12});k.box(.255,.006,.05,-.2,.778,6.455,{c:0xa87f4b,ro:.9,r:.002,ry:.12})});k.screen("note4",.10,.10,-.21,.7825,6.40,PI+.0,{lit:1,rx:-PI/2});
 k.prop("vn",k=>{k.box(.078,.010,.158,-1.0,.766,6.40,{c:0x111214,ro:.25,r:.004,ry:.2})});k.screen("phone4",.070,.150,-1.0,.7718,6.40,PI+.2,{rx:-PI/2});
 k.prop("rec",k=>{k.box(.24,.006,.32,.95,.764,6.42,{c:0x2b2d31,ro:.5,r:.002,ry:-.1});k.box(.05,.012,.03,.935,.771,6.56,{c:0xc4c7cb,me:1,ro:.3,ry:-.1})});k.screen("receipt",.20,.28,.95,.7685,6.41,PI-.1,{lit:1,rx:-PI/2});
 F.desk(k,-3.9,7.9,0,1.9,.9,{top:"walnut",screenC:0x55606b});F.monitor(k,"inbox",-3.9,.76,8.1,0,.62,.36);F.keyboard(k,-3.92,.76,7.72);F.chair(k,-3.9,7.12,PI,0x2f3a44);F.mug(k,-3.25,.76,7.8);F.paperStack(k,-4.5,.76,7.85,.1,5);
 k.at(5.985,1.62,4.4,-PI/2,k=>{k.prop("fee",k=>{k.box(1.9,1.12,.03,0,0,.018,{c:0x1c1d20,ro:.4,r:.006,step:.25})});k.screen("fee",1.84,1.06,0,0,.0345,0,{lit:1})});k.light(5.45,2.92,4.4,.3,1.6,0xffdcae,3.2);
 for(let i=0;i<3;i++)k.at(5.62,0,7.2+i*.5,PI/2,k=>{k.box(.48,1.32,.60,0,.67,0,{c:0xd9d8d4,ro:.5,r:.008,step:.25});for(let j=0;j<4;j++){k.box(.44,.30,.012,0,.19+j*.318,-.302,{c:0xe6e5e1,ro:.5,r:.004});k.box(.13,.014,.02,0,.27+j*.318,-.315,{c:0x8d9196,me:.9,ro:.3})}});F.snake(k,5.62,1.42,7.7,.9);k.box(.2,.12,.2,5.62,1.39,7.7,{c:0x2b2d31,ro:.4});k.col(.7,1.4,1.6,5.62,.7,7.7);
 F.evidence(k,-5.62,1.5,-PI/2);F.monstera(k,-5.3,9.25,1.15);F.ficus(k,5.25,.9,1.3,0x2a2b2e);F.clockW(k,-1.2,2.35,9.985,PI);F.frame(k,-5.985,1.65,4.9,PI/2,1.5,1.0,"artR4");for(const [x,z] of [[-3,3],[2.6,2.8],[-3.4,6.8],[2.4,6.6]])F.panel(k,x,z,1.2,.3,3.1,3,0xffe9cc)})}

function room5(){const k=inRoom(4,{floor:"carpet",floorC:0x6a6872,win:[],wallC:0xdcdad8,backC:0x2c2e33,accent:{side:1,c:0x3a3d43},noBase:1},k=>{
 slatWall(k,-3.4,3.4,9.99);F.tvWall(k,"tv",0,1.80,9.93,PI,3.2,1.8);k.light(0,1.8,9.8,3.2,1.8,0xbcd0ff,1.15,PI,0);
 k.at(0,0,9.6,0,k=>{k.box(3.4,.62,.44,0,.38,0,{m:"walnut",r:.006,step:.2});for(let i=0;i<4;i++){k.box(.83,.56,.014,-1.26+i*.84,.38,-.226,{m:"walnut",c:0xf4e8dc,r:.004,step:.25});k.box(.10,.010,.012,-1.26+i*.84,.61,-.238,{c:0xc4c7cb,me:1,ro:.3})}F.books(k,-1.55,.695,.02,PI,6,.2);F.smallPlant(k,-1.05,.69,.02,1.4)});
 // boat-shaped table
 {const W=2.2,D=4,g={p:[],n:[],u:[],i:[]};const nz=30,nx=14;const hw=t=>W/2*(1-.16*Math.pow(t*2-1,2));for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){const t=i/nz,z=-D/2+D*t,x=(j/nx*2-1)*hw(t);g.p.push(x,0,z);g.n.push(0,1,0);g.u.push(x/1.6,z/1.6)}for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const a=i*(nx+1)+j;g.i.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}k.put(g,0,.775,5.6,{m:"walnut",ro:.36});const e={p:[],n:[],u:[],i:[]};const ring=[];for(let i=0;i<=nz;i++)ring.push([hw(i/nz),-D/2+D*i/nz]);for(let i=nz;i>=0;i--)ring.push([-hw(i/nz),-D/2+D*i/nz]);ring.push(ring[0]);for(let i=0;i<ring.length-1;i++){const [ax,az]=ring[i],[bx,bz]=ring[i+1],l=Math.hypot(bx-ax,bz-az)||1,nx2=(bz-az)/l,nz2=-(bx-ax)/l,b=e.p.length/3;for(const [x,z] of [[ax,az],[bx,bz]])for(const y of [0,-.045]){e.p.push(x,y,z);e.n.push(nx2,0,nz2);e.u.push(x+z,y)}e.i.push(b,b+2,b+1,b+1,b+2,b+3)}k.put(e,0,.775,5.6,{c:0x17181b,ro:.4});for(const z of [-1.1,1.1]){k.box(.9,.70,.10,0,.37,5.6+z,{c:0x17181b,ro:.4,step:.3});k.box(1.2,.03,.4,0,.02,5.6+z,{c:0x17181b,ro:.4})}k.box(.14,.012,.5,0,.779,5.6,{c:0x1c1d20,ro:.4})}
 for(const z of [4.35,5.6,6.85]){F.chair(k,-1.5+(rnd()-.5)*.1,z,-PI/2+(rnd()-.5)*.35,0x2f3238);F.chair(k,1.5+(rnd()-.5)*.1+(z===5.6?.18:0),z+(z===5.6?.35:0),PI/2+(rnd()-.5)*.35+(z===5.6?.5:0),0x2f3238)}
 k.prop("invite",k=>k.box(.216,.004,.303,-.6,.779,4.2,{c:0xfbfaf6,ro:.9,r:0,ry:.15}));k.screen("invite",.21,.297,-.6,.7822,4.2,PI+.15,{lit:1,rx:-PI/2});
 k.prop("chat",k=>k.at(.62,.777,5.7,PI/2,k=>{k.box(.36,.016,.25,0,.009,0,{c:0x9ea2a8,ro:.35,me:.9,r:.005});k.box(.30,.002,.11,0,.018,.03,{c:0x232427,ro:.7,r:0});k.at(0,.016,.125,0,k=>k.box(.36,.235,.008,0,.118,.004,{c:0x9ea2a8,ro:.35,me:.9,r:.003}),.30)}));k.at(.62,.777,5.7,PI/2,k=>k.at(0,.016,.125,0,k=>k.screen("chat",.342,.215,0,.120,-.0008,PI),.30));
 k.prop("notes",k=>{k.box(.16,.016,.225,-.52,.785,6.9,{c:0x24272d,ro:.7,r:.004,ry:-.15});k.box(.15,.004,.215,-.52,.7945,6.9,{c:0xfff3b8,ro:.9,r:0,ry:-.15})});k.screen("notes",.145,.205,-.52,.7972,6.9,PI-.15,{lit:1,rx:-PI/2});k.cyl(.005,.005,.14,-.40,.79,6.92,{c:0x9b1c26,rx:PI/2,ry:.5,seg:8});
 F.bottle(k,.1,.777,4.6);F.bottle(k,.2,.777,4.72);F.mug(k,.55,.777,4.5);F.mug(k,-.7,.777,5.9,0x2b2d31);k.at(0,.78,6.3,0,k=>{k.cyl(.07,.08,.03,0,.015,0,{c:0x17181b,ro:.4});for(let i=0;i<3;i++)k.box(.03,.012,.10,Math.sin(i*2.09)*.08,.01,Math.cos(i*2.09)*.08,{c:0x17181b,ro:.5,ry:i*2.09})});
 F.evidence(k,1.2,9.55,0,0,.69);
 k.at(5.985,1.62,4,-PI/2,k=>{k.box(2.1,1.2,.02,0,0,.012,{c:0xc9ccd0,me:.7,ro:.35});k.screen("q3",2.04,1.14,0,0,.0235,0,{lit:1})});
 // glass wall towards the evening city on the left
 k.box(.02,.02,.02,-5.9,.1,.1,{c:0x222222});F.ficus(k,-5.2,9.1,1.35,0x2a2b2e);F.monstera(k,5.25,9.0,1.25);F.ficus(k,5.3,.95,1.2,0x2a2b2e);
 for(const z of [4.5,6.7]){k.box(.06,.05,1.7,0,2.36,z,{c:0x17181b,ro:.4});k.quad(.045,1.62,0,2.333,z,{m:"glow",c:0xffe2b8,e:2.6,rx:PI/2,step:2});k.light(0,2.33,z,.09,1.6,0xffdcae,16);for(const s of [-.7,.7])k.cyl(.003,.003,.62,0,2.69,z+s,{c:0x17181b,seg:5,r:0})}for(const [x,z] of [[-4.6,2],[4.6,2],[-4.6,8],[4.6,8],[0,1.4]]){k.cyl(.07,.07,.012,x,2.994,z,{c:0x26282c,ro:.5,seg:14,r:0});k.cyl(.045,.045,.008,x,2.987,z,{m:"glow",c:0xffd9a8,e:3,seg:12,r:0});k.light(x,2.97,z,.35,.35,0xffd3a0,9)}
 F.frame(k,-5.985,1.65,3.0,PI/2,1.5,1.0,"artR5a");F.frame(k,-5.985,1.65,6.6,PI/2,1.5,1.0,"artR5b")});return k}

export function buildZones(which){const all={lobby,corr:corridor,r1:room1,r2:room2,r3:room3,r4:room4,r5:room5};const out={};for(const n in all)if(!which||which.includes(n)){const z=all[n]();z.fin=z.finish();z.finProps={};for(const p in z.props){const s=z.batches;z.batches=z.props[p];z.finProps[p]=z.finish();z.batches=s}out[n]=z}return out}
