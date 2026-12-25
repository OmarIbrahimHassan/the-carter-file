// "Inside the case": the opening fall, the room that breaks apart, the flight along the red strings, and David's story falling to pieces.
// It all happens in the player's head. Nothing here is scored or saved, and everything can be skipped. All wording is in js/story.js (DREAM).
import * as THREE from "../vendor/three.module.js";
import * as P from "./play.js";
import {S} from "./state.js";
import {SFX} from "./audio.js";
import {renderFilm,mood,filmFx} from "./film.js";
import {breakable} from "./mats.js";
import {DREAM} from "./story.js";
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const $=s=>document.querySelector(s),COARSE=matchMedia("(pointer:coarse)").matches;
const OX=20,OZ=-3; // Room 1 stands here in the building, and the dream starts from it

/* ---------- shared by every surface out there ---------- */
const uT={value:0},uP={value:0},uCam={value:V(0,0,0)};
const SKY=`uniform float uT,uP;uniform vec3 uCam;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*8.7)*.08;}
vec3 air(vec3 d){float h=d.y,a=smoothstep(.13,.34,uP),b=smoothstep(.54,.72,uP),c=smoothstep(.80,1.,uP);
 // red night, midnight blue, red again, then dawn
 vec3 z=mix(mix(mix(vec3(.004,.002,.012),vec3(.002,.004,.026),a),vec3(.006,.004,.034),b),vec3(.018,.040,.150),c),m=mix(mix(mix(vec3(.040,.004,.020),vec3(.010,.013,.082),a),vec3(.060,.008,.066),b),vec3(.17,.075,.17),c),o=mix(mix(mix(vec3(.21,.008,.018),vec3(.036,.050,.225),a),vec3(.37,.030,.045),b),vec3(.60,.20,.105),c);
 vec3 q=mix(o,m,smoothstep(-.02,.24,h));q=mix(q,z,smoothstep(.12,.75,h));q=mix(q,o*.55,smoothstep(0.,-.5,h));
 float s=max(dot(d,normalize(vec3(0.,.09,-1.))),0.);return q+mix(vec3(.9,.10,.08),vec3(1.,.55,.26),c)*(pow(s,9.)*mix(.16,.22,c)+pow(s,70.)*mix(.40,.50,c));}
vec3 fogged(vec3 c,vec3 w,float k){vec3 v=w-uCam;float l=length(v);return mix(air(v/max(l,.01)),c,exp(-pow(l*k,1.35)));}
`;
const base=()=>({uT,uP,uCam});
const shader=(vs,fs,u={},o={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs+"\n",uniforms:{...base(),...u},toneMapped:false,extensions:{derivatives:true},...o});
const END="\n gl_FragColor=max(gl_FragColor,vec4(0.));\n#include <encodings_fragment>\n}";
const WV=`varying vec3 w;varying vec2 v;`;

/* ---------- a surface that can break into pieces: a = 0 whole, 1 cracked open, more = blown apart ---------- */
export const BREAK=`attribute vec4 aC;uniform float uB,uJ;uniform vec3 uBo;
vec3 brk(vec3 p){float s=aC.w;vec3 q=aC.xyz-uBo;float d=length(q),k=max(0.,uB-d*.09*step(.0001,uB)-s*.22);vec3 h=fract(sin(vec3(s*91.7,s*47.3,s*13.1))*437.5)-.5;
 vec3 ax=normalize(h+.001),r=(p-aC.xyz)*(1.-smoothstep(9.,14.,k));float a=k*(.25+s)*1.3;r=mix(dot(ax,r)*ax,r,cos(a))+cross(ax,r)*sin(a);
 vec3 dir=normalize(q+vec3(0.,.25,0.)+h*1.2);return aC.xyz+r+dir*(k*.22+k*k*(.55+s*.9))+vec3(0.,k*.18*(1.+s),0.)+h*sin(uJ*(31.+s*17.))*.028*step(.0001,uJ);}
`;
const uBrk=()=>({uB:{value:0},uJ:{value:0},uBo:{value:V(0,0,0)}});
/** Separate triangles, each knowing the piece it belongs to. */
function shardGeo(src,cell,m4){const g=src.index?src.toNonIndexed():src.clone();if(m4)g.applyMatrix4(m4);const p=g.attributes.position.array,n=p.length/9,c=new Float32Array(n*12);for(let i=0;i<n;i++){const o=i*9,x=(p[o]+p[o+3]+p[o+6])/3,y=(p[o+1]+p[o+4]+p[o+7])/3,z=(p[o+2]+p[o+5]+p[o+8])/3;
  // uneven cells, so the pieces look torn and not like bricks
  const wx=x+Math.sin(y*2.7+z*1.9)*.24*cell,wy=y+Math.sin(z*2.3+x*3.1)*.24*cell,wz=z+Math.sin(x*2.1+y*2.9)*.24*cell,a=Math.floor(wx/cell),b=Math.floor(wy/cell),d=Math.floor(wz/cell),s=Math.abs(Math.sin(a*12.9898+b*78.233+d*37.719)*43758.5453)%1;
  for(let k=0;k<3;k++){const q=i*12+k*4;c[q]=(a+.5)*cell;c[q+1]=(b+.5)*cell;c[q+2]=(d+.5)*cell;c[q+3]=s}}g.setAttribute("aC",new THREE.BufferAttribute(c,4));return g}

/* ---------- the way through ---------- */
const PTS=[[0,1.2,0],[0,15,-3],[0,33,-36],[13,42,-108],[-20,32,-200],[-44,24,-298],[-6,46,-390],[42,58,-480],[28,28,-580],[-18,15,-672],[-12,44,-775],[0,72,-885],[0,75,-965],[0,72,-1030]].map(a=>V(OX+a[0],a[1],OZ+a[2]));
const curve=new THREE.CatmullRomCurve3(PTS,false,"centripetal");curve.arcLengthDivisions=900;const LEN=curve.getLength();
const NS=1000,SM=[],TN=[];for(let i=0;i<=NS;i++){SM.push(curve.getPointAt(i/NS));TN.push(curve.getTangentAt(i/NS).normalize())}
const UP=V(0,1,0);const at=(s,out,t)=>{const f=clamp(s/LEN,0,1)*NS,i=Math.min(NS-1,f|0),k=f-i;out.lerpVectors(SM[i],SM[i+1],k);t.lerpVectors(TN[i],TN[i+1],k).normalize();return out};
/* Straight up at the start: the sideways direction is held steady there. */
const sideOf=(t,o)=>{o.crossVectors(t,UP);if(o.length()<.35)o.lerp(V(1,0,0),1-o.length()/.35);return o.normalize()};
/** Half way, the way itself turns once round, and the whole city with it. */
const twist=s=>PI*2*ss(410,640,s);
const frameAt=(s,p,t,x,u)=>{at(s,p,t);sideOf(t,x);u.crossVectors(x,t).normalize();const a=twist(s);if(a>0&&a<PI*2){const c=Math.cos(a),q=Math.sin(a),X=x.x,Y=x.y,Z=x.z;x.multiplyScalar(c).addScaledVector(u,q);u.multiplyScalar(c);u.x-=X*q;u.y-=Y*q;u.z-=Z*q}return p};
const PLAT=V(OX,66,OZ-1062),SUNY=.09;

/* ---------- the world ---------- */
let W=null;const tl=new THREE.TextureLoader(),photo=n=>{const t=tl.load("assets/photos/"+n+".webp");t.encoding=THREE.sRGBEncoding;return t};
const add=(g,m,o)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;(o||W.scene).add(q);return q};
const inst=(g,n,at)=>{const q=new THREE.InstancedBufferGeometry();q.index=g.index;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);for(const k in at)q.setAttribute(k,new THREE.InstancedBufferAttribute(at[k],at[k].length/n));q.instanceCount=n;return q};
const gate=[];const G1=[232,356,668,792]; // metres along the way where the four pieces of evidence hang
const SPARK=[];

function build(){if(W)return W;W={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(60,1,.12,1500)};const sc=W.scene;
 // sky
 const dome=W.dome=add(new THREE.SphereGeometry(1200,40,24),shader(`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec3 d;${SKY}
void main(){vec3 q=normalize(d);vec3 c=air(q);float day=smoothstep(.80,1.,uP);vec2 a=vec2(atan(q.x,-q.z),q.y);
 float nb=fb(a*vec2(2.2,4.)+vec2(uT*.006,0.))*fb(a*vec2(4.6,7.)+3.);c+=mix(mix(vec3(.55,.03,.10),vec3(.04,.12,.55),smoothstep(.13,.34,uP)*(1.-smoothstep(.54,.72,uP))),vec3(.30,.05,.42),fb(a*3.))*smoothstep(.20,.52,nb)*.75*smoothstep(-.05,.35,q.y)*(1.-day);
 vec2 g=a*vec2(70.,80.),i=floor(g);float r=h1(i),l=length(fract(g)-.5-(vec2(h1(i+3.),h1(i+7.))-.5)*.6);c+=vec3(1.,.86,.88)*step(.90,r)*smoothstep(.13,.02,l)*(.55+.45*sin(uT*(1.+r*3.)+r*90.))*smoothstep(.02,.3,q.y)*(1.-day)*1.5;
 // the sun: a hard red disc at night, a warm one at dawn
 vec3 S=normalize(vec3(0.,${SUNY},-1.));float s=acos(clamp(dot(q,S),-1.,1.)),R=mix(.115,.085,day),e=fwidth(s)*1.5;float cut=mix(step(.32,fract((q.y-S.y)*62.+uT*.12))*step(q.y,S.y)+step(S.y,q.y),1.,day);c=mix(c,mix(vec3(1.5,.10,.09),vec3(1.9,1.35,.8),day),smoothstep(R+e,R-e,s)*max(cut,.12));
 gl_FragColor=vec4(c,1.);${END}`,{},{side:THREE.BackSide,depthWrite:false}));dome.renderOrder=-10;
 // a sea of cloud underneath
 const sea=W.sea=add(new THREE.PlaneGeometry(2600,2600,1,1).rotateX(-PI/2),shader(`${WV}void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;v=uv;gl_Position=projectionMatrix*viewMatrix*q;}`,`${WV}${SKY}
void main(){vec2 p=w.xz*.011+vec2(uT*.010,-uT*.02);float f=fb(p+fb(p*1.7)*1.3),g=fb(p+vec2(.05,.09)+fb(p*1.7)*1.3);vec3 a=air(vec3(0.,.02,-1.));vec3 c=mix(a*.05,a*mix(.62,.95,smoothstep(.80,1.,uP)),smoothstep(.34,.80,f)+(f-g)*3.4);gl_FragColor=vec4(fogged(c,w,.0024),1.);${END}`));sea.position.y=-34;
 // towers: they rise out of the cloud as you come, and in the middle of the flight more hang from above
 {const pos=[],sc2=[],n=620;let guard=0;while(pos.length<n*3&&guard++<9000){const f=.05+R()*.80,i=(f*NS)|0,p=SM[i],hang=f>.36&&f<.74&&R()<.45,wd=9+R()*17,wz=9+R()*17,dd=(R()<.5?-1:1)*(17+Math.pow(R(),1.6)*150+wd*.5),x=p.x+dd,z=p.z+(R()-.5)*60;let ok=1;const rad=Math.hypot(wd,wz)*.5+9.5;for(let k=0;k<NS;k+=5){const q=SM[k];if((q.x-x)**2+(q.z-z)**2<rad*rad){ok=0;break}}if(!ok||z<PLAT.z+150||z>OZ-24)continue;const near=1-Math.min(1,(Math.abs(dd)-17)/150),top=hang?p.y+(12+R()*42):p.y+(R()-.42)*(30+near*62);pos.push(x,hang?top:-46,z);sc2.push(wd,hang?170:Math.max(16,top+46),wz,hang?-R()-.01:R()+.01)}
  const N=pos.length/3,b=new THREE.BoxGeometry(1,1,1);b.translate(0,.5,0);
  add(inst(b,N,{iP:new Float32Array(pos),iS:new Float32Array(sc2)}),shader(`attribute vec3 iP;attribute vec4 iS;${WV}varying vec3 n;varying vec4 s;uniform vec3 uCam;uniform float uT;void main(){s=iS;n=normal;v=uv;vec3 q=position*iS.xyz+iP;float d=length(iP.xz-uCam.xz),r=smoothstep(430.,170.+abs(iS.w)*90.,d);q.y+=(iS.w<0.?1.:-1.)*(1.-r)*(iS.w<0.?170.:iS.y+4.);w=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,`${WV}varying vec3 n;varying vec4 s;${SKY}
void main(){float sd=abs(s.w);vec2 f=abs(n.x)>.5?vec2(v.x*s.z,v.y*s.y):vec2(v.x*s.x,v.y*s.y);vec3 a=air(vec3(0.,.05,-1.));vec3 c=vec3(.012,.008,.016)+a*(.03+.10*max(0.,-n.z)+.03*abs(n.x));
 if(abs(n.y)<.5){vec2 g=vec2(f.x/1.5,f.y/2.6),i=floor(g),q=fract(g);float fw=max(fwidth(g.x),fwidth(g.y)),win=step(.18,q.x)*step(q.x,.82)*step(.22,q.y)*step(q.y,.74),k=h1(i+sd*91.),on=step(.76,k),fl=step(.985,h1(i+floor(uT*2.+k*9.)));
  vec3 lc=mix(vec3(1.,.55,.24),mix(vec3(1.,.10,.10),vec3(.75,.35,1.),step(.965,k)),step(.93,k))*(.35+1.1*h1(i+5.))*max(on-fl,0.);c=mix(c+lc*win,c+lc*.36+vec3(.03,.012,.01),smoothstep(.35,.9,fw));float ed=min(min(f.x,(abs(n.x)>.5?s.z:s.x)-f.x),9.);c+=vec3(1.3,.06,.06)*smoothstep(.16,.05,ed)*step(.72,sd)*step(f.y,s.y);}
 gl_FragColor=vec4(fogged(c,w,.0034),1.);${END}`))}
 // the red strings
 W.cord={uR:{value:LEN*2},uK:{value:1},uH:{value:0}};const cord=shader(`${WV}attribute float aS;varying float q;varying float f;void main(){q=aS;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec3 e=normalize(cameraPosition-w);f=abs(dot(e,normalize(mat3(modelMatrix)*normal)));gl_Position=projectionMatrix*viewMatrix*p;}`,`${WV}varying float q,f;uniform float uR,uK,uH;${SKY}
void main(){float cd=distance(w,uCam);if(q>uR||cd<5.*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)+1.2)discard;float p=pow(.5+.5*sin(q*.16-uT*7.),10.)+pow(.5+.5*sin(q*.05-uT*3.1),24.)*1.5;float hd=smoothstep(3.,0.,uR-q);vec3 c=vec3(.95,.018,.022)*(.45+.85*f)+vec3(2.2,.35,.26)*(p*.5+hd)*f;gl_FragColor=vec4(fogged(c*uK,w,.0021),1.);${END}`,W.cord);W.cordM=cord;
 for(let k=0;k<3;k++){const pts=[],ph=k*2.094,t=V(0,0,0),p=V(0,0,0),sx=V(0,0,0),up=V(0,0,0);for(let i=0;i<=230;i++){const s=16+(LEN-120)*i/230;at(s,p,t);sideOf(t,sx);up.crossVectors(sx,t);const r=(5.2+2.6*Math.sin(s*.011+k))*Math.min(1,i/14)*(1-.66*ss(LEN-330,LEN-200,s)),a=ph+s*.017;pts.push(p.clone().addScaledVector(sx,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r-.4))}
  add(tube(pts,.085+.03*k,900,16,LEN-104),cord)}
 // a web of thin strings between the towers
 {const p=[],q=[];for(let i=0;i<420;i++){const f=.10+R()*.72,a=SM[(f*NS)|0],s=R()<.5?-1:1,b=SM[Math.min(NS,((f+.02+R()*.05)*NS)|0)];const A=[a.x+s*(9+R()*30),a.y+(R()-.4)*46,a.z],B=[b.x-s*(9+R()*34)*(R()<.6?-1:1),b.y+(R()-.3)*50,b.z];if(Math.abs(A[1]-a.y)<7&&Math.abs(B[1]-b.y)<7)continue;p.push(...A,...B);const e=R();q.push(e,e+.0001)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("a",new THREE.Float32BufferAttribute(q,1));const m=shader(`attribute float a;varying float q;varying vec3 w;void main(){q=a;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying float q;varying vec3 w;${SKY}void main(){float l=length(w-uCam);gl_FragColor=vec4(vec3(.62,.02,.03)*(.35+.65*pow(.5+.5*sin(w.z*.12+q*40.+uT*3.),6.))*exp(-l*.0062)*smoothstep(2.,14.,l),1.);${END}`,{},{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const o=new THREE.LineSegments(g,m);o.frustumCulled=false;sc.add(o)}
 // paper everywhere, and streaks when you go fast: both wrap round the camera, so there is always more
 const wrap=`attribute vec4 iA;uniform vec3 uCam;uniform float uT;vec3 wr(vec3 p,vec3 b){return mod(p-uCam,b)-b*.5+uCam;}`;
 {const n=900,a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=R();W.paper={uA:{value:0}};add(inst(new THREE.PlaneGeometry(.42,.6,2,3),n,{iA:a}),shader(`${wrap}${WV}varying float l;uniform float uA;void main(){v=uv;vec3 b=vec3(90.,60.,110.);vec3 c=wr(iA.xyz*b+vec3(sin(uT*.3+iA.w*30.)*2.,-uT*(1.+iA.w*1.6),cos(uT*.4+iA.w*20.)*2.),b);vec3 h=iA.xyz-.5;float t=uT*(1.+iA.w*2.)+iA.w*40.;vec3 ax=normalize(h+.01),p=position*(.8+iA.w*1.5)*step(iA.w,uA);p.z+=.12*sin(position.y*7.+t);p=mix(dot(ax,p)*ax,p,cos(t))+cross(ax,p)*sin(t);vec3 n=vec3(0.,0.,1.);n=mix(dot(ax,n)*ax,n,cos(t))+cross(ax,n)*sin(t);l=.5+.5*n.y;w=c+p;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(distance(c,uCam)<2.2)gl_Position=vec4(0.,0.,3.,1.);}`,`${WV}varying float l;${SKY}void main(){float li=step(.5,fract(v.y*9.))*step(.12,v.x)*step(v.x,.55+.35*h1(vec2(floor(v.y*9.),3.)))*step(.1,v.y)*step(v.y,.82);vec3 a=air(vec3(0.,.1,-1.));vec3 c=(vec3(.30,.26,.27)+a*.55)*(.35+.8*l)*(1.-.55*li);if(v.y>.86&&v.x<.4&&v.x>.1&&v.y<.93)c=vec3(.8,.02,.02);gl_FragColor=vec4(fogged(c,w,.010),1.);${END}`,W.paper,{side:THREE.DoubleSide}))}
 {const n=260,a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=R();const g=new THREE.PlaneGeometry(1,1);W.streak={uV:{value:V(0,0,-1)},uF:{value:0}};add(inst(g,n,{iA:a}),shader(`${wrap}varying vec2 v;varying float k;uniform vec3 uV;uniform float uF;void main(){v=uv;vec3 b=vec3(46.,34.,70.);vec3 c=wr(iA.xyz*b,b);vec3 e=normalize(cross(uV,c-uCam));float r=length(cross(uV,c-uCam));k=smoothstep(3.,7.,r)*(.4+.6*iA.w)*uF;vec3 p=c+uV*position.y*(1.+uF*9.*iA.w)+e*position.x*.035;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec2 v;varying float k;void main(){gl_FragColor=vec4(vec3(1.,.62,.60)*k*.55*(1.-abs(v.y*2.-1.))*(1.-abs(v.x*2.-1.)),1.);${END}`,W.streak,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}))}
 // office doors, hanging in the air with light behind them
 {const n=46,a=new Float32Array(n*4),b=new Float32Array(n*4);const t=V(0,0,0),p=V(0,0,0),x=V(0,0,0);for(let i=0;i<n;i++){at(60+R()*(LEN-420),p,t);sideOf(t,x);const s=(i%2?1:-1)*(11+R()*20);a.set([p.x+x.x*s,p.y+(R()-.5)*26,p.z+x.z*s,R()],i*4);b.set([R()-.5,R()-.5,R()-.5,1.3+R()*2.2],i*4)}
  const d=new THREE.BoxGeometry(1.05,2.2,.07);add(inst(d,n,{iA:a,iB:b}),shader(`attribute vec4 iA,iB;${WV}varying vec3 n;varying float s;uniform float uT;void main(){v=uv;s=iA.w;float t=uT*(.12+iA.w*.3)+iA.w*20.;vec3 ax=normalize(iB.xyz+.01),p=position*iB.w;p=mix(dot(ax,p)*ax,p,cos(t))+cross(ax,p)*sin(t);n=normal;w=iA.xyz+p+vec3(0.,sin(uT*.4+iA.w*30.),0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`${WV}varying vec3 n;varying float s;${SKY}void main(){vec3 a=air(vec3(0.,.1,-1.));vec3 c=s>.72?vec3(.55,.012,.014):vec3(.16,.13,.13);c=c*(.5+a*1.3);if(abs(n.z)>.5){vec2 q=abs(v-.5);float e=max(q.x*2.1,q.y*2.05);c*=1.-.35*smoothstep(.72,.75,e)*smoothstep(.80,.77,e);float g=smoothstep(.02,.012,length((v-vec2(.88,.46))*vec2(1.05,2.2)));c=mix(c,vec3(1.),g);float slit=smoothstep(.985,1.,max(abs(v.x-.5),abs(v.y-.5))*2.);c+=vec3(2.,.8,.5)*slit;}gl_FragColor=vec4(fogged(c,w,.0062),1.);${END}`))}
 // sparks to fly through
 {const t=V(0,0,0),p=V(0,0,0),x=V(0,0,0),u=V(0,0,0);let s=52,k=0;while(s<LEN-300){const n=6,a0=R()*6.28,tw=(R()-.5)*2.6,r0=2+R()*3.4;for(let i=0;i<n;i++){const q=s+i*6.5;if(!G1.some(g=>Math.abs(g-q)<9)){const a=a0+tw*i/n,ox=Math.cos(a)*r0*1.2,oy=Math.sin(a)*r0*.75;frameAt(q,p,t,x,u);SPARK.push({s:q,ox,oy,g:k,on:1,p:p.clone().addScaledVector(x,ox).addScaledVector(u,oy)})}}s+=n*6.5+15+R()*10;k++}
  const N=SPARK.length,a=new Float32Array(N*4);SPARK.forEach((q,i)=>a.set([q.p.x,q.p.y,q.p.z,0],i*4));const g=inst(new THREE.OctahedronGeometry(.42,0),N,{iA:a});W.sparkA=g.attributes.iA;add(g,shader(`attribute vec4 iA;${WV}varying vec3 n;varying float o;uniform float uT;uniform vec3 uCam;void main(){float a=uT*2.4+iA.x;mat3 m=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));o=iA.w;vec3 p=m*(position*vec3(.8,1.35,.8))*(1.+o*2.4)*step(o,.98)*smoothstep(1.2,3.5,distance(iA.xyz,uCam));n=m*normal;w=iA.xyz+p+vec3(0.,sin(uT*2.+iA.z)*.15,0.);v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`${WV}varying vec3 n;varying float o;${SKY}void main(){vec3 e=normalize(uCam-w);float f=abs(dot(normalize(n),e));gl_FragColor=vec4(mix(vec3(2.6,1.9,1.5),vec3(2.4,.12,.10),f)*(1.-o)*exp(-distance(w,uCam)*.004),1.-o);${END}`,{},{transparent:true}));}
 // evidence gates
 const tx=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");f(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};W.tx=tx;
 const F=(s,w=400)=>`${w} ${s}px "IBM Plex Sans",sans-serif`;const doc=(q)=>tx(1024,680,(g,w,h)=>{g.fillStyle="#fbfaf6";g.fillRect(0,0,w,h);g.fillStyle="#e60000";g.fillRect(0,0,w,20);g.fillStyle="#63666d";g.font=F(36,600);g.fillText(q[0],64,112);g.fillStyle="#0d0d0d";g.font=F(q[3]||92);q[1].split("|").forEach((l,i)=>g.fillText(l,60,250+i*(q[3]||92)*1.16));g.fillStyle="#e60000";g.font=F(q[4]||64,600);g.fillText(q[2],62,h-74)});
 const panel=(map,w,h,nx,ny,cell)=>{const u={...uBrk(),map:{value:map},uL:{value:1}};const m=add(shardGeo(new THREE.PlaneGeometry(w,h,nx,ny),cell),shader(`${WV}${BREAK}void main(){v=uv;vec4 q=modelMatrix*vec4(brk(position),1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,`${WV}uniform sampler2D map;uniform float uL,uB;${SKY}void main(){vec2 q=gl_FrontFacing?v:vec2(1.-v.x,v.y);vec3 c=texture2D(map,q).rgb*(gl_FrontFacing?1.:.45);vec2 e=min(v,1.-v);c*=.80;c+=vec3(1.6,.05,.05)*smoothstep(.012,.0,min(e.x*1.5,e.y))*step(uB,.01);gl_FragColor=vec4(fogged(c*uL,w,.0026),1.);${END}`,u,{side:THREE.DoubleSide}));m.u=u;return m};W.panel=panel;
 const maps=[doc(DREAM.gates[0]),doc(DREAM.gates[1]),photo("fam2"),doc(DREAM.gates[3])];
 G1.forEach((s,i)=>{const p=V(0,0,0),t=V(0,0,0);at(s,p,t);const m=panel(maps[i],i===2?14:15,i===2?10.5:10,26,18,1.05);m.position.copy(p);m.up.set(0,1,0);{const x=V(0,0,0),u=V(0,0,0);frameAt(s,p,t,x,u);m.up.copy(u)}m.lookAt(p.clone().sub(t));const r=add(new THREE.TorusGeometry(9.6,.12,6,64),cord);r.geometry.setAttribute("aS",new THREE.BufferAttribute(new Float32Array(r.geometry.attributes.position.count),1));r.position.copy(p);r.quaternion.copy(m.quaternion);gate.push({s,m,r,hit:0,t:0})});
 // two half portraits, printed in dots, that belong together
 const half=(n,sg)=>{const u={...uBrk(),map:{value:photo(n)},uS:{value:sg},uD:{value:0}};const g=shardGeo(new THREE.PlaneGeometry(33,88,22,56).translate(sg*16.5,0,0),3.4);const m=add(g,shader(`${WV}${BREAK}varying vec2 l;void main(){l=position.xy;v=vec2(position.x/66.+.5,position.y/88.+.5);vec4 q=modelMatrix*vec4(brk(position),1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,`${WV}varying vec2 l;uniform sampler2D map;uniform float uS,uD;${SKY}
void main(){float tear=(n2(vec2(l.y*.35,3.))-.5)*2.6+(n2(vec2(l.y*1.7,8.))-.5)*.8;if((l.x-tear)*uS<0.)discard;vec2 g=l/.82;g=mat2(.9239,-.3827,.3827,.9239)*g;vec2 c=(floor(g)+.5);vec2 b=mat2(.9239,.3827,-.3827,.9239)*c*.82;vec3 t=texture2D(map,vec2(b.x/66.+.5,b.y/88.+.5)).rgb;float lu=pow(dot(t,vec3(.3,.6,.1)),.45),red=smoothstep(.05,.20,t.r-t.g*3.);
 float r=sqrt(1.-clamp(lu*1.08,0.,1.))*.86,d=length(g-c),e=fwidth(g.x)*1.2,ink=smoothstep(r+e,r-e,d);float bg=smoothstep(.77,.86,lu);vec3 pa=mix(vec3(.94,.90,.86),vec3(.80,.016,.02),bg);vec3 q=mix(pa,mix(vec3(.018,.012,.018),vec3(.75,.0,.01),red),ink*(1.-bg*.6));q=mix(q,vec3(.97),smoothstep(.9,.3,abs(l.x-tear))*step(.0,1.-uD));gl_FragColor=vec4(fogged(q,w,.0022),1.);${END}`,u,{side:THREE.DoubleSide}));m.u=u;return m};
 W.FZ=PTS[11].z+6;W.FY=PTS[11].y-5;W.L=half("david",-1);W.Rr=half("sara",1);
 W.ring=add(new THREE.RingGeometry(.93,1,96),shader(`${WV}void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`${WV}uniform float uA;void main(){gl_FragColor=vec4(vec3(2.6,.5,.35)*uA,1.);${END}`,{uA:{value:0}},{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));W.ring.visible=false;
 // the last piece of floor
 const st=W.isle=new THREE.Group();st.position.copy(PLAT);sc.add(st);const fl=new THREE.CircleGeometry(8.4,72,0).rotateX(-PI/2);const disc=new THREE.CylinderGeometry(8.4,3.2,5,64,7,true).translate(0,-2.5,0),top=new THREE.RingGeometry(.01,8.4,64,12).rotateX(-PI/2);
 W.isleU={...uBrk()};const im=shader(`${WV}varying vec3 n;varying vec3 l;${BREAK}void main(){v=uv;n=normal;l=position;vec3 p=position;float k=smoothstep(-.3,-3.,p.y);p.x+=k*(sin(p.y*3.1+p.z*2.)*.9);p.z+=k*(cos(p.y*2.7+p.x*2.)*.9);vec4 q=modelMatrix*vec4(p+brk(p)-p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,`${WV}varying vec3 n;varying vec3 l;uniform float uB;${SKY}
void main(){vec3 a=air(vec3(0.,.12,-1.));vec3 c;if(n.y>.5){float r=length(l.xz);float ve=abs(fb(l.xz*.32+fb(l.xz*.7)*1.6)-.5);c=mix(vec3(.30,.27,.29),vec3(.82,.79,.79),smoothstep(.0,.06,ve));c*=.14+a*.66;vec3 e=normalize(w-uCam),q=reflect(e,vec3(0.,1.,0.));c+=air(q)*.34*pow(1.-abs(e.y),2.5);c+=vec3(1.5,.05,.05)*smoothstep(.10,.04,abs(r-7.7));vec2 g=l.xz/2.1;vec2 j=abs(fract(g)-.5);c*=1.-.35*smoothstep(.488,.495,max(j.x,j.y));}else c=vec3(.035,.028,.04)*(1.+3.*fb(l.xy*2.+l.z))+a*.10*max(0.,-n.z+.4);gl_FragColor=vec4(fogged(c,w,.0025),1.);${END}`,W.isleU,{side:THREE.DoubleSide});
 add(shardGeo(disc,1.15),im,st);add(shardGeo(top,.85),im,st);const shm=new THREE.Mesh(fl,new THREE.ShadowMaterial({opacity:.5,color:0x14060a}));shm.position.y=.012;shm.receiveShadow=true;st.add(shm);
 {const n=70,a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n;i++){const t=R()*6.28,r=10+R()*26;a.set([Math.cos(t)*r,-8+R()*20,Math.sin(t)*r,R()],i*4);b.set([R()-.5,R()-.5,R()-.5,.25+R()*R()*2.4],i*4)}
  add(inst(new THREE.IcosahedronGeometry(.6,0),n,{iA:a,iB:b}),shader(`attribute vec4 iA,iB;${WV}varying vec3 n;uniform float uT;void main(){v=uv;float t=uT*(.1+iA.w*.3)+iA.w*20.;vec3 ax=normalize(iB.xyz+.01),p=position*iB.w*vec3(1.,.5+iA.w,1.);p=mix(dot(ax,p)*ax,p,cos(t))+cross(ax,p)*sin(t);n=mix(dot(ax,normal)*ax,normal,cos(t))+cross(ax,normal)*sin(t);vec4 q=modelMatrix*vec4(iA.xyz+p+vec3(0.,sin(uT*.5+iA.w*30.)*.5,0.),1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,`${WV}varying vec3 n;${SKY}void main(){vec3 a=air(vec3(0.,.1,-1.));gl_FragColor=vec4(fogged(vec3(.05,.03,.045)+a*(.10+.55*max(0.,-n.z))+vec3(.1)*max(0.,n.y),w,.0025),1.);${END}`),st)}
 // light trails from the hands
 W.trail=[0,1].map(()=>{const n=46,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),a=new Float32Array(n*2),ix=[];for(let i=0;i<n;i++){a[i*2]=a[i*2+1]=i/(n-1);if(i<n-1)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("a",new THREE.BufferAttribute(a,1));g.setIndex(ix);const u={uA:{value:0}};const m=add(g,shader(`attribute float a;varying float q;void main(){q=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying float q;uniform float uA;void main(){gl_FragColor=vec4(mix(vec3(2.4,.7,.5),vec3(.9,.02,.03),min(1.,q*3.))*(1.-q)*(1.-q)*uA,1.);${END}`,u,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));return {m,u,h:[],n}});
 // light around the fists at impact
 return W}
/** A tube that knows how far along it each point is, so it can be drawn from one end to the other. */
function tube(pts,r,seg,s0,s1){const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,seg,r,5,false),n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=s0+(s1-s0)*Math.floor(i/6)/seg;g.setAttribute("aS",new THREE.BufferAttribute(a,1));return g}

/* ---------- the red strings that start to show in Room 1 while you are still searching it ---------- */
const real=[];let seen=-1;const sag=(a,b)=>{const p=[];for(let i=0;i<=14;i++){const k=i/14;p.push(V(mix(a.x,b.x,k),mix(a.y,b.y,k)-Math.sin(k*PI)*.16*Math.min(2,a.distanceTo(b)*.35)+Math.sin(k*PI)*.42,mix(a.z,b.z,k)))}return p};
const RS=(u)=>new THREE.ShaderMaterial({uniforms:{uT,uR:u},toneMapped:false,vertexShader:`attribute float aS;varying float q,f;void main(){q=aS;vec4 p=modelMatrix*vec4(position,1.);f=abs(dot(normalize(cameraPosition-p.xyz),normalize(normal)));gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying float q,f;uniform float uT,uR;void main(){if(q>uR)discard;float p=pow(.5+.5*sin(q*2.4-uT*5.),14.);gl_FragColor=vec4(vec3(.92,.02,.025)*(.4+.8*f)+vec3(2.,.4,.3)*(p*.55+smoothstep(.3,0.,uR-q))*f,1.);\n#include <encodings_fragment>\n}`});
function links(){return [...S.opened[0]].map(id=>P.inter.find(i=>i.room===0&&i.id===id)).map(it=>it&&(it.c||(it.c=P.centerOf(it)))).filter(Boolean)}
/** Each new clue in Room 1 throws a string to the one before. Only the player sees them. */
export function tick(dt){if(P.taken())return;uT.value+=dt;if(S.inside!==0||S.solved[0]){if(real.length&&S.inside!==0)clearReal();return}for(const r of real)if(r.u.value<r.l)r.u.value=Math.min(r.l,r.u.value+dt*7);if(S.ov||S.trans)return;const n=S.opened[0].size;if(n===seen)return;const c=links(),Z=P.zones.r1;if(!Z||!Z.group)return;const was=seen;seen=n;
 for(let k=real.length+1;k<c.length;k++){const p=sag(c[k-1],c[k]),l=c[k-1].distanceTo(c[k])*1.1,u={value:was<0?l:0},m=new THREE.Mesh(tube(p,.009,60,0,l),RS(u));m.frustumCulled=false;Z.group.add(m);real.push({m,u,l,p});if(was>=0){SFX.string();if(Z.u){const t0=performance.now(),d0=Z.u.uDim.value,f=()=>{const q=(performance.now()-t0)/620;if(P.taken())return;Z.u.uDim.value=q<1?d0*(1-.55*Math.sin(Math.min(1,q)*PI)*(.6+.4*Math.sin(q*60))):d0;if(q<1)requestAnimationFrame(f)};f()}}}}
function clearReal(){for(const r of real)r.m.parent&&r.m.parent.remove(r.m);real.length=0;seen=-1}

/* ---------- Room 1, ready to come apart ---------- */
let room=null;
export function shatter(){if(room)return room;build();const Z=P.zones.r1;if(!Z||!Z.env)return null;const g=new THREE.Group(),u=uBrk();u.uBo.value.set(OX,1.2,OZ+2);const mats=new Map();
 for(const o of [...Z.group.children]){if(!(o.name||"").match(/^(r1:|screen:)/)&&!Object.values(Z.props).some(p=>p.g===o))continue;o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh)return;let k=mats.get(m.material);if(!k)mats.set(m.material,k=breakable(m.material,u,BREAK));const q=new THREE.Mesh(shardGeo(m.geometry,.62,m.name.startsWith("screen:")?m.matrixWorld:null),k);q.frustumCulled=false;q.matrixAutoUpdate=false;g.add(q)})}
 g.visible=false;W.scene.add(g);room={g,u,Z};return room}

/* ---------- a clock for the story: everything waits on it, so slow computers stay in step ---------- */
let D=null,waitQ=[];const wait=s=>new Promise(r=>waitQ.push([D?D.now+s:s,r]));const until=f=>new Promise(r=>waitQ.push([f,r]));
const drain=()=>{for(let i=waitQ.length-1;i>=0;i--){const [a,r]=waitQ[i];if(D.off||(typeof a==="function"?a():D.now>=a)){waitQ.splice(i,1);r()}}};
const box=()=>{let e=$("#dream");if(!e){e=document.createElement("div");e.id="dream";e.innerHTML=`<div class="dfl"></div><div class="dcap" role="status" aria-live="polite"></div><div class="dcount"></div><div class="dhow"></div><div class="dtalk"></div><button class="dskip">Skip<kbd>Esc</kbd></button>`;document.body.appendChild(e);e.querySelector(".dskip").onclick=ev=>{ev.stopPropagation();skip()}}return e};
const cap=(t,sub="",cls="")=>{const e=box().querySelector(".dcap");e.className="dcap "+cls;if(!t)return;void e.offsetWidth;e.innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:""}`;e.classList.add("on")};
const flash=(v,c="#fff",ms=500)=>{const f=box().querySelector(".dfl");f.style.transition="none";f.style.background=c;f.style.opacity=v;void f.offsetWidth;f.style.transition=`opacity ${ms}ms ease-out`;f.style.opacity=0};
const veil=(on,c="#fff",ms=400)=>{const f=box().querySelector(".dfl");f.style.transition=`opacity ${ms}ms ease`;f.style.background=c;f.style.opacity=on?1:0};
function skip(){if(!D||D.off||D.end)return;D.skip&&D.skip()}

/* ---------- controls: where the pointer is, is where you fly; keys work too ---------- */
const K={};const inp={x:0,y:0,t:9,boost:0,spin:0,ptr:0};
const onKey=e=>{const k=P.keyOf(e);if(!D)return;if(k==="escape"){e.preventDefault();if(!e.repeat)skip();return}if(D.talk&&/^[1-9]$/.test(k)&&!e.repeat){const b=box().querySelectorAll("[data-c]")[k-1];b&&b.click();return}if(!D.fly)return;K[k]=1;if(k===" "||k==="e"){e.preventDefault();if(!e.repeat)inp.spin=1}if(k.startsWith("arrow"))e.preventDefault()};
const offKey=e=>{K[P.keyOf(e)]=0};
const onPtr=e=>{if(!D||!D.fly||(e.pointerType==="touch"&&e.type==="pointermove"&&!inp.ptr))return;const c=e.pointerType==="touch"?1.5:1.12;inp.x=clamp((e.clientX/innerWidth*2-1)*c,-1,1);inp.y=clamp(-(e.clientY/innerHeight*2-1)*c,-1,1);inp.t=0};
const onDown=e=>{if(!D||!D.fly||e.target.closest(".dskip"))return;inp.ptr++;if(e.pointerType!=="touch"||inp.ptr>1)inp.boost=1;onPtr(e)};const onUp=e=>{inp.ptr=Math.max(0,inp.ptr-1);if(e.pointerType!=="touch"||inp.ptr<2)inp.boost=0};
const EV=[["keydown",onKey],["keyup",offKey],["pointermove",onPtr],["pointerdown",onDown],["pointerup",onUp],["pointercancel",onUp]];

/* ---------- people out here ---------- */
const lightUp=(p,k)=>{const a=p.u.uAmb.value,d=ss(.80,1,uP.value);const L=(r,g,b)=>[r*k,g*k,b*k];const c=[L(.42,.12,.17),L(.42,.12,.17),L(.30+.3*d,.20+.3*d,.30+.3*d),L(.42,.06,.07),L(.20+.1*d,.15+.1*d,.22+.1*d),L(.95,.20+.5*d,.17+.35*d)];c.forEach((q,i)=>a[i].set(...q));p.u.uKey.value=.75*k};
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion(),qr=new THREE.Quaternion(),a1=V(0,0,0),a2=V(0,0,0),a3=V(0,0,0),ID=new THREE.Quaternion();
const LIMB=["Spine","Spine1","Spine2","Neck","Head"],NEXT={};for(const s of ["L_","R_"]){for(const n of ["Clavicle","UpperArm","Forearm","Hand","Thigh","Calf","Foot"])LIMB.push(s+n);Object.assign(NEXT,{[s+"Clavicle"]:s+"UpperArm",[s+"UpperArm"]:s+"Forearm",[s+"Forearm"]:s+"Hand",[s+"Hand"]:s+"Finger2",[s+"Thigh"]:s+"Calf",[s+"Calf"]:s+"Foot",[s+"Foot"]:s+"Toe0"})}
/* The body's own space: x to the left hand, y from the feet to the head (forward in flight), z out of the chest (down in flight). */
const world=(b,q)=>{b.getWorldQuaternion(q3);q3.premultiply(q);b.parent.getWorldQuaternion(q1);b.quaternion.copy(q1.invert().multiply(q3));b.updateMatrixWorld(true)};
/** Point a limb in a direction. */
function aim(p,n,x,y,z,k){const b=p.bones[n],c=p.bones[NEXT[n]];if(!b||!c||k<.002)return;b.getWorldPosition(a1);c.getWorldPosition(a2);a2.sub(a1).normalize();a3.set(x,y,z).normalize().applyQuaternion(qr);q1.setFromUnitVectors(a2,a3);world(b,q2.copy(ID).slerp(q1,k))}
/** Bend a part of the back or neck: x leans back, y twists, z bends sideways. */
const eu=new THREE.Euler();function bend(p,n,x,y,z){const b=p.bones[n];if(!b)return;q2.setFromEuler(eu.set(-x,y,z));q1.copy(qr).invert();q2.premultiply(qr).multiply(q1);world(b,q2)}
/* loose, never repeating movement; and a spring, so arms and legs arrive a little late and swing past */
const nz=(t,s)=>Math.sin(t*.83+s)*.5+Math.sin(t*1.57+s*2.3)*.32+Math.sin(t*2.9+s*4.1)*.18;
const spring=(o,to,k,c,dt)=>{const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){o.v+=((to-o.x)*k-o.v*c)*h;o.x+=o.v*h}return o.x};
const sp0=()=>({x:0,v:0});
/** One person in the air. fly: lying in the wind, loose: floating upright, squat: landing. */
function body(p,dt,fly,boost,t,loose=0,squat=0){if(p._sv)for(const n of LIMB){const b=p.bones[n];if(b)b.quaternion.copy(p._sv[n])}p.speed=0;p.update(dt);p._sv=p._sv||{};for(const n of LIMB){const b=p.bones[n];if(b)(p._sv[n]=p._sv[n]||new THREE.Quaternion()).copy(b.quaternion)}
 const k=Math.max(fly,loose,squat);if(k<.01)return;p.root.updateMatrixWorld(true);p.root.getWorldQuaternion(qr);const I=p.fi||(p.fi={turn:0,climb:0,slow:0,tuck:0}),G=p.fs||(p.fs={lx:sp0(),ly:sp0(),ax:sp0(),ay:sp0(),sp:sp0(),bo:sp0()});
 // everything follows at its own pace: back first, then arms, then legs
 const ax=spring(G.ax,I.turn,60,9,dt),ay=spring(G.ay,I.climb,60,9,dt),lx=spring(G.lx,I.turn,26,4.6,dt),ly=spring(G.ly,I.climb,26,4.6,dt),op=spring(G.sp,clamp(.30+.42*Math.abs(I.turn)+.75*I.slow+.22*Math.max(0,I.climb)+.24*nz(t,1),0,1.15)*(1-I.tuck),34,6.4,dt),bo=clamp(spring(G.bo,boost,48,9,dt),0,1.08);
 const wind=fly*(.010+.016*bo),u=1-fly;
 // back arched, chest open, eyes on where you are going
 const arch=fly*(.10+.07*ay+.05*I.slow-.03*bo+.02*nz(t,3))+loose*u*.07-squat*.26;bend(p,"Spine",arch,-.10*ax*fly,-.10*lx*fly);p.root.updateMatrixWorld(true);bend(p,"Spine1",arch,-.12*ax*fly+.03*nz(t,5)*fly,-.10*ax*fly);bend(p,"Spine2",arch*1.1,-.12*ax*fly,-.06*ax*fly);
 bend(p,"Neck",fly*(.34+.10*ay)+loose*u*.16+squat*.10,.10*ax*fly,-.16*ax*fly);bend(p,"Head",fly*(.54+.10*ay+.03*nz(t,8))+loose*u*.20+squat*.18,.16*ax*fly,-.22*ax*fly+.04*nz(t,9)*fly);
 for(const s of [1,-1]){const L=s>0?"L_":"R_",e=s>0?11:23,n1=nz(t,e),n2=nz(t*1.15,e+5),fl=Math.sin(t*27+e)*wind,lead=s<0?bo:0,rear=s>0?bo:0;
  // arms: swept back in a relaxed V, opening like a brake in the turns and slow moments; one hand leads on a boost
  const o=clamp(op+.34*ax*s,0,1.2);let x=mix(.40,.96,o),y=mix(-.88,-.06,o)+.15*n1,z=mix(-.20,-.34,o)+.18*n2+.16*ay+fl;
  let fx=x-.12+.05*n2,fy=y+mix(-.02,.12,o)+.06*n1,fz=z+mix(.34,.26,o)+.10*n1;
  x=mix(x,.52,rear);y=mix(y,-.74,rear);z=mix(z,-.42,rear);fx=mix(fx,.12,rear);fy=mix(fy,-.86,rear);fz=mix(fz,.30,rear);
  x=mix(x,.20+.04*n1,lead);y=mix(y,.96,lead);z=mix(z,.16+.05*n2,lead);fx=mix(fx,-.02,lead);fy=mix(fy,1,lead);fz=mix(fz,.02+.04*n1,lead);
  if(u>0){const q=loose*u;const X=.66+.08*n1,Y=-.62+.16*n2,Z=.16+.12*n1;x=mix(x,X,q/k*(1-fly));y=mix(y,Y,u);z=mix(z,Z,u);x=mix(x,X,u);fx=mix(fx,.50+.10*n2,u);fy=mix(fy,-.30+.18*n1,u);fz=mix(fz,.56,u)}
  if(squat>.01&&fly<.1){const w=s>0?1:0;x=mix(x,.62,squat);y=mix(y,w?-.62:-.35,squat);z=mix(z,w?.55:-.62,squat);fx=mix(fx,w?.20:.62,squat);fy=mix(fy,w?-1:-.20,squat);fz=mix(fz,w?.34:-.62,squat)}
  aim(p,L+"Clavicle",s,mix(.12,1.05,lead)+.10*(y+.6),-.10,k*mix(.25,.8,lead));aim(p,L+"UpperArm",x*s,y,z,k);aim(p,L+"Forearm",fx*s,fy,fz,k);
  aim(p,L+"Hand",(fx+.10*n2)*s,fy-.18*fly*(1-lead)+.05*n1,fz-.22*fly*(1-lead)+.12*n1+fl*2,k*.75);
  // legs: they trail behind the turn, and the bent knee slowly changes sides
  const b=.5+.5*Math.sin(t*.62+(s>0?0:PI)),kn=mix(.10+.62*b,.10,Math.max(bo,I.tuck))*fly;let tx=.075+.05*n1*fly+.10*I.slow,ty=-1,tz=.02+.20*b*fly*(1-bo)-.20*ly+.05*n2+fl,cx=.05,cy=-1,cz=-.10-kn-.24*ly+fl;const sw=-.30*lx*fly,sw2=-.46*lx*fly;
  if(u>0){tz=mix(tz,.16+.18*(s>0?1:-.4)+.06*n1,u*loose);cz=mix(cz,-.42-.12*n2,u*loose);tx=mix(tx,.13,u)}
  if(squat>.01&&fly<.1){const w=s>0;tx=mix(tx,w?.22:.16,squat);ty=mix(ty,w?-.36:-.80,squat);tz=mix(tz,w?.90:.42,squat);cx=mix(cx,.04,squat);cy=mix(cy,w?-1:-.52,squat);cz=mix(cz,w?-.12:-.86,squat)}
  aim(p,L+"Thigh",tx*s+sw,ty,tz,k);aim(p,L+"Calf",cx*s+sw2,cy,cz,k);const toe=k*(1-squat)*.85;aim(p,L+"Foot",.05*s+sw2*.8,-1,mix(.34,.20,fly)-.10*b,toe)}}

/** Any other movement: the captured walk or run first, then fn(k) bends what it wants with aim and bend. */
function rig(p,dt,speed,fn){if(p._sv)for(const n of LIMB){const b=p.bones[n];if(b)b.quaternion.copy(p._sv[n])}p.speed=speed;p.update(dt);p._sv=p._sv||{};for(const n of LIMB){const b=p.bones[n];if(b)(p._sv[n]=p._sv[n]||new THREE.Quaternion()).copy(b.quaternion)}if(!fn)return;p.root.updateMatrixWorld(true);p.root.getWorldQuaternion(qr);fn()}

/* ---------- start and end ---------- */
let heroHome=null;const was={p:V(0,0,0),y:0};
export function enter(w){build();if(!w)w=W;heroHome=P.hero.root.parent;was.p.copy(P.hero.root.position);was.y=P.hero.root.rotation.y;w.scene.add(P.sun,P.sun.target,P.hero.root);P.hero.fi=P.hero.fs=null;document.body.classList.add("dreaming");box().className="on";for(const [n,f] of EV)addEventListener(n,f);
 D={now:0,t:0,ts:1,off:0,end:0,fly:0,shake:0,fov:58,u:0,w};inp.t=9;inp.boost=inp.spin=inp.ptr=0;inp.x=inp.y=0;for(const k in K)K[k]=0;if(w===W)fresh1();P.take(frame);return D}
function fresh1(){gate.forEach(g=>{g.hit=0;g.t=0;g.m.u.uB.value=0;g.m.visible=g.r.visible=true});SPARK.forEach((s,i)=>{s.on=1;W.sparkA.array[i*4+3]=0});W.sparkA.needsUpdate=true;W.isleU.uB.value=0;W.L.u.uB.value=W.Rr.u.uB.value=0;W.L.visible=W.Rr.visible=true;W.join=0;W.ring.visible=false;W.trail.forEach(t=>{t.h.length=0;t.u.uA.value=0});halves(0)}
export function leave(){D&&(D.off=1);D&&D.w.out&&D.w.out();drain();P.take(null);const h=P.hero;(heroHome||P.scene).add(h.root);if(h._sv){for(const n of LIMB){const b=h.bones[n];if(b)b.quaternion.copy(h._sv[n])}h._sv=null}h.root.scale.setScalar(1);h.look=null;h.root.visible=true;P.scene.add(P.sun,P.sun.target);P.place(was.p.x,was.p.z,was.y); // always back where they stood
 if(room)room.g.visible=false;if(dav)dav.root.visible=false;filmFx(0,0);SFX.wind(0);document.body.classList.remove("dreaming");box().className="";box().querySelector(".dtalk").innerHTML="";cap("");for(const [n,f] of EV)removeEventListener(n,f);D=null}
const halves=k=>{const e=k*k*k,o=mix(74,0,e);W.L.position.set(OX-o,W.FY,W.FZ-(1-e)*26);W.Rr.position.set(OX+o,W.FY+(1-e)*14,W.FZ-(1-e)*26);W.L.rotation.set(0,(1-e)*.75,(1-e)*.16);W.Rr.rotation.set(0,-(1-e)*.75,-(1-e)*.13)};

/* ---------- every frame ---------- */
const cs=V(0,0,0),cu=V(0,0,0),cp=V(0,0,0),cl=V(0,0,0),tv=V(0,0,0),tt=V(0,0,0),sv=V(0,0,0),uv=V(0,0,0),pv=V(0,0,0),m4=new THREE.Matrix4();
function frame(raw,_t){if(!D)return;D.ts=damp(D.ts,D.slow||1,D.slow?14:4,raw);const dt=raw*D.ts;D.now+=raw;D.t+=dt;uT.value+=dt;const c=D.w.cam;if(Math.abs(c.aspect-innerWidth/innerHeight)>.001){c.aspect=innerWidth/innerHeight}
 if(D.run)D.run(dt,raw);if(!D)return;
 // camera shake
 if(D.shake>.001){D.shake=damp(D.shake,0,3.4,raw);const s=D.shake,t=D.now*38;c.position.x+=Math.sin(t*1.1)*s*.16;c.position.y+=Math.sin(t*1.7+1)*s*.16;c.rotateZ(Math.sin(t*.9)*s*.012)}
 const fv=D.fov*(innerWidth<innerHeight?1.25:1);if(Math.abs(c.fov-fv)>.01||1){c.fov=fv;c.updateProjectionMatrix()}c.updateMatrixWorld(true);uCam.value.copy(c.position);D.w.dome.position.copy(c.position);D.w.sea.position.x=c.position.x;D.w.sea.position.z=c.position.z;
 const h=P.hero;P.sun.position.set(h.root.position.x+2.4,h.root.position.y+7,h.root.position.z-3.2);P.sun.target.position.copy(h.root.position);P.sun.target.updateMatrixWorld();
 if(D.w===W){for(const g of gate)if(g.hit&&g.t<3){g.t+=dt;g.m.u.uB.value=g.t*7;if(g.t>2)g.m.visible=false}
 if(W.ring.visible){W.rt+=dt;W.ring.scale.setScalar(6+W.rt*170);W.ring.material.uniforms.uA.value=Math.max(0,1-W.rt/.9);if(W.rt>1)W.ring.visible=false}}
 mood(D.mood||"dream");renderFilm(D.w.scene,c,raw,D.now,D.blur||0,D.foc||6);if(D)drain()}

/* ---------- flying ---------- */
const F={};
function flyFrom(s0,{auto=0,o=[0,0],speed=20}={}){Object.assign(F,{s:s0,ox:o[0],oy:o[1],vx:0,vy:0,tx:0,ty:0,v:speed,roll:0,spin:0,got:0,all:SPARK.filter(q=>q.s>s0).length,run:0,auto,boost:0,k:1,chain:0});F.ref={x:0,y:0}}
const BASE=25,FAST=43;
function flyStep(dt,raw){const L=LEN;inp.t+=raw;const kx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),ky=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0);if(kx||ky){inp.x=clamp(inp.x+kx*raw*2.6,-1,1);inp.y=clamp(inp.y+ky*raw*2.6,-1,1);inp.t=0}
 const want=!F.auto&&(inp.boost||K.shift)?1:0;F.boost=damp(F.boost,want,5,raw);F.v=damp(F.v,mix(BASE,FAST,F.boost)*(F.slow||1),2.6,raw);F.s=Math.min(L-6,F.s+F.v*dt);
 // where to: the pointer, or the next spark when nobody is steering
 let next=null;for(const q of SPARK)if(q.on&&q.s>F.s+2&&q.s<F.s+46){next=q;break}const G=gate.find(g=>!g.hit&&g.s>F.s-1&&g.s<F.s+60);const RX=7.4,RY=5;let gx=inp.x*RX,gy=inp.y*RY;const idle=F.auto||inp.t>1.6;if(idle){const a=G&&(!next||G.s<next.s+4)||!next||next.g%2&&!F.auto?[0,0]:[next.ox,next.oy];F.ax=damp(F.ax??F.ox,a[0],2.4,dt);F.ay=damp(F.ay??F.oy,a[1],2.4,dt);gx=F.ax;gy=F.ay}else{F.ax=F.ox;F.ay=F.oy;if(next){const d=next.s-F.s;if(d<16&&Math.hypot(next.ox-F.ox,next.oy-F.oy)<3.4){gx=mix(gx,next.ox,.55);gy=mix(gy,next.oy,.55)}}}
 if(F.home){gx=mix(gx,0,F.home);gy=mix(gy,0,F.home)}
 const px=F.ox,py=F.oy;F.vx+=((gx-F.ox)*12.5-F.vx*6.2)*dt;F.vy+=((gy-F.oy)*12.5-F.vy*6.2)*dt;F.ox+=F.vx*dt;F.oy+=F.vy*dt;
 if(inp.spin){inp.spin=0;if(!F.spin&&!F.auto){F.spin=1;F.dir=F.vx<0?-1:1;SFX.swish()}}if(F.spin){F.spin-=dt*1.7;if(F.spin<=0)F.spin=0}
 frameAt(F.s,pv,tt,sv,uv);const h=P.hero.root;const fx=F.vx,fy=F.vy;
 F.roll=damp(F.roll,clamp(-fx*.075,-.80,.80),4.2,dt);const sp=F.spin?(1-F.spin):0;const rl=F.roll-(F.dir||1)*(sp*sp*(3-2*sp))*PI*2;
 // the body: chest down, head first
 const dir=tv.copy(tt).multiplyScalar(F.v).addScaledVector(sv,fx*.55).addScaledVector(uv,fy*.7).normalize();const right=a1.crossVectors(dir,uv).normalize(),back=a2.crossVectors(right,dir).normalize();m4.makeBasis(right.negate(),dir,back.negate());q1.setFromRotationMatrix(m4);q2.setFromAxisAngle(a3.set(0,1,0),rl);q1.multiply(q2);
 {const I=P.hero.fi||(P.hero.fi={});I.turn=clamp(fx/8,-1.2,1.2);I.climb=clamp(fy/8+(tt.y-(F.ty0??tt.y))*6/Math.max(dt,.008)*.01,-1.1,1.1);F.ty0=tt.y;I.slow=damp(I.slow||0,D.slow?1:0,D.slow?9:2.2,raw);I.tuck=damp(I.tuck||0,F.spin?1:0,9,raw);
  q2.setFromEuler(eu.set(.05*nz(D.t,31)+.10*clamp(-fy*.05,-.4,.4),.05*nz(D.t,37),.045*nz(D.t,41)+.16*I.turn*-1));q1.multiply(q2)}
 h.quaternion.slerp(q1,1-Math.exp(-(F.spin?40:F.k<1?9:15)*dt));pv.addScaledVector(uv,.22*nz(D.t,51)).addScaledVector(sv,.20*nz(D.t,57));
 pv.addScaledVector(sv,F.ox).addScaledVector(uv,F.oy);F.p=(F.p||V(0,0,0)).copy(pv);a3.set(0,.98,0).applyQuaternion(h.quaternion);h.position.copy(pv).sub(a3);
 body(P.hero,dt,F.k,F.boost,D.t);P.hero.look=null;lightUp(P.hero,1);
 // trails from the hands
 W.trail.forEach((T,i)=>{const b=P.hero.bones[i?"R_Hand":"L_Hand"];b.getWorldPosition(a1);T.h.unshift(a1.clone());if(T.h.length>T.n)T.h.pop();const p=T.m.geometry.attributes.position.array;for(let k=0;k<T.n;k++){const q=T.h[Math.min(k,T.h.length-1)],w=.014*(1-k/T.n)*(1+F.boost);a2.copy(uv).multiplyScalar(w);p[k*6]=q.x+a2.x;p[k*6+1]=q.y+a2.y;p[k*6+2]=q.z+a2.z;p[k*6+3]=q.x-a2.x;p[k*6+4]=q.y-a2.y;p[k*6+5]=q.z-a2.z}T.m.geometry.attributes.position.needsUpdate=true;T.u.uA.value=damp(T.u.uA.value,.30+.5*F.boost,4,dt)});
 // sparks
 for(let i=0;i<SPARK.length;i++){const q=SPARK[i],A=W.sparkA;if(q.on===1){if(q.s<F.s+1.2){if(q.s>F.s-2.5&&Math.hypot(q.ox-F.ox,q.oy-F.oy)<2.5){q.on=.99;F.got++;F.chain++;SFX.chime(F.chain-1);D.shake=Math.max(D.shake,.12);F.lens=1;if(!F.auto){const e=box().querySelector(".dcount");e.innerHTML=`<i></i>${F.got}`;e.classList.remove("hit");void e.offsetWidth;e.classList.add("hit")}}else if(q.s<F.s-2.5){q.on=0;F.chain=0}}}else if(q.on>0&&A.array[i*4+3]<1){A.array[i*4+3]=Math.min(1,A.array[i*4+3]+dt*4);A.needsUpdate=true}}
 // evidence: fly through it and it breaks like glass
 gate.forEach((g,i)=>{if(!g.hit&&F.s>g.s-1.4){g.hit=1;g.r.visible=false;g.m.u.uBo.value.set(clamp(F.ox,-6,6),clamp(F.oy,-4,4),2.2);SFX.glass();SFX.boom(.6);D.shake=1.1;D.slow=.22;F.lens=2.2;setSlow(.95);if(!F.auto){cap(DREAM.gates[i][5],DREAM.gates[i][6]);const n=D;wait(2.9).then(()=>{if(D===n&&D.fly)cap("")})}}});
 const en=clamp(.35+.65*F.s/LEN+.2*F.boost,0,1);SFX.energy(en);SFX.wind(.35+.65*F.boost);
 return dir}
let slowT=0;function setSlow(s){slowT=D.now+s;const d=D;until(()=>D!==d||D.now>slowT).then(()=>{if(D===d)D.slow=0})}
/** The camera hangs behind and leans into the turns. */
function chase(dt,k=1){const d=mix(4.0,3.5,F.boost),b=a1.copy(SM[0]);const sx=cs,ux=cu;frameAt(F.s-d,b,a2,sx,ux);const lag=.80;cp.copy(b).addScaledVector(sx,F.ox*lag).addScaledVector(ux,F.oy*lag+.95);at(F.s+13,cl,a2);cl.addScaledVector(sx,F.ox*.72).addScaledVector(ux,F.oy*.7+.55);const c=W.cam;if(k>=1){c.position.copy(cp)}else c.position.lerp(cp,k);c.up.copy(ux).addScaledVector(sx,clamp(F.vx*.018,-.34,.34)).normalize();m4.lookAt(c.position,cl,c.up);q1.setFromRotationMatrix(m4);if(k>=1)c.quaternion.copy(q1);else c.quaternion.slerp(q1,k);
 F.lens=damp(F.lens||0,0,3,dt);D.fov=damp(D.fov,60+17*F.boost+F.lens*4,4,dt);filmFx(.002+.010*F.boost+.012*F.lens,.004+.055*F.boost+.05*F.lens);W.streak.uF.value=damp(W.streak.uF.value,.22+.78*F.boost,4,dt);W.streak.uV.value.copy(tt);W.paper.uA.value=ss(20,70,F.s)*(1-.75*ss(LEN*.45,LEN*.6,F.s));uP.value=ss(0,1,F.s/LEN)*.80}
/** The two halves find each other as you get close. */
function portraits(){const s=(F.s-(LEN-430))/250;if(s>0&&!W.join)halves(clamp(s,0,1));if(s>=1&&!W.join){W.join=1;halves(1);W.L.u.uD.value=W.Rr.u.uD.value=1.5;W.ring.visible=true;W.rt=0;W.ring.position.set(OX,W.FY,W.FZ+1);SFX.boom(1);SFX.stab();D.shake=2;D.slow=.18;setSlow(1.25);if(!F.auto)cap(DREAM.join[0],DREAM.join[1],"big")}
 if(F.p.z<W.FZ+2.5&&W.join===1){W.join=2;W.L.u.uBo.value.set(F.p.x-W.L.position.x,F.p.y-W.L.position.y,8);W.Rr.u.uBo.value.copy(W.L.u.uBo.value);W.jt=0;SFX.glass();SFX.boom(.8);D.shake=1.6;F.lens=2.5;cap("")}
 }

/* ---------- 1: the opening ---------- */
/** Ten seconds of falling through the case, before the player has met anyone in it. */
export async function opening(){if(P.REDUCED)return;enter();const d=D;d.skip=()=>{d.out=1};SFX.dream(1);SFX.energy(.75);room&&(room.g.visible=false);const s0=385;flyFrom(s0,{auto:1,speed:30});gate.forEach(g=>{g.hit=1;g.t=9;g.m.visible=g.r.visible=false});SPARK.forEach((q,i)=>{q.on=0;W.sparkA.array[i*4+3]=1});W.sparkA.needsUpdate=true;F.k=1;D.fov=70;let ph=0;
 const shots=[[0,3.1],[3.1,6.0],[6.0,99]];veil(1,"#000",0);
 d.run=(dt,raw)=>{const t=d.now;const w=flyStep(dt,raw);const i=shots.findIndex(q=>t<q[1]);if(i!==ph){ph=i;d.shake=.5;SFX.swish()}const c=W.cam,p=F.p;chase(dt);
  if(i===0){ // from the front, falling towards us
   at(F.s+5.6-t*.55,cp,a2);c.position.copy(cp).addScaledVector(sideOf(a2,a3),F.ox+1.5-t*.5);c.position.y+=F.oy+.5+t*.22;c.up.set(.18,1,0).normalize();c.lookAt(p.x,p.y+.2,p.z);d.fov=46}
  else if(i===1){ // from the side and above, the city below
   const q=(t-3.1)/2.9;c.position.set(p.x+mix(8,5.5,q),p.y+mix(4.6,1.2,q),p.z+mix(-4,-2,q));c.up.set(0,1,0);c.lookAt(p.x-1.5,p.y-.6,p.z-1.5);d.fov=54}
  else{F.auto=1;inp.boost=0;F.boost=damp(F.boost,1,2,dt);F.v=damp(F.v,56,2,dt)}
  uP.value=.42;W.paper.uA.value=.55};
 wait(.15).then(()=>veil(0,"#000",900));wait(.7).then(()=>D===d&&cap(DREAM.open[0],"","low"));wait(3.3).then(()=>D===d&&cap(DREAM.open[1],"","low"));wait(6.15).then(()=>{if(D===d){SFX.stab();cap(DREAM.open[2],"","logo")}});
 await until(()=>d.out||d.now>9.1);if(D!==d)return;if(!d.out){SFX.riser(.9);veil(1,"#fff",420);await wait(.55)}else veil(1,"#fff",140),await wait(.18);SFX.glass();cap("");leave();SFX.amb(-1);const f=box();f.classList.add("on","out");veil(0,"#fff",1100);setTimeout(()=>{if(!D)f.className=""},1150)}

/* ---------- 2: the room breaks, the flight, and David ---------- */
let dav=null;
async function david(){if(dav)return dav;const u=P.charU();const p=await P.makePerson("david",null,P.tuneChar(u));p.u=u;p.root.visible=false;W.scene.add(p.root);return dav=p}
/** Prepare quietly while the player searches Room 1, so nothing stutters later. */
let prep=null;export function prepare(){return prep||(prep=(async()=>{build();shatter();await david();const c=W.cam;c.position.set(OX,3,OZ);const on=[];W.scene.traverse(o=>{if(!o.visible){on.push(o);o.visible=true}});compile();on.forEach(o=>o.visible=false)})())}
/* the light has to be there while compiling, or everything is compiled a second time later */
const compile=(w=W)=>{w.scene.add(P.sun,P.sun.target);try{P.renderer.compile(w.scene,w.cam)}catch(_){}if(!D)P.scene.add(P.sun,P.sun.target)};
export const warm=()=>{build();compile()};

export async function breakthrough({again=0}={}){const calm=P.REDUCED;await P.ready("r1");await prepare();const keepDim=room.Z.u.uDim.value;const pts=links();clearReal();enter();const d=D,h=P.hero,r=room,c=W.cam;SFX.dream(1);SFX.energy(0);
 const hx=OX,hz=OZ+2.35;h.root.visible=true;h.root.position.set(hx,0,hz);h.root.rotation.set(0,PI,0);h.play("idle",{fade:.2});h.look=null;r.g.visible=true;r.u.uB.value=0;r.u.uJ.value=0;r.u.uBo.value.set(hx,1.4,hz);c.up.set(0,1,0);uP.value=0;W.paper.uA.value=0;W.streak.uF.value=0;W.cord.uR.value=0;d.fov=50;
 let jump=0;d.skip=()=>{jump=1;d.run=null;d.slow=0};
 const cords=[];const cen=pts.length>1?pts:[V(21.6,1.58,-7.8),V(19.4,.79,-3.4),V(25.9,1.62,-2.6),V(14.2,1.5,-5)];cen.forEach(p=>{const l=5,u={value:0};const m=new THREE.Mesh(tube(sag(p,V(hx,1.25,hz)),.012,60,0,l),RS(u));m.frustumCulled=false;W.scene.add(m);cords.push({m,u,l})});
 const outro=()=>{cords.forEach(q=>W.scene.remove(q.m));r.Z.u.uDim.value=keepDim};
 const amb0=()=>{const k=r.Z.u.uDim.value;for(let i=0;i<6;i++)h.u.uAmb.value[i].set(.46*k+.05,.42*k+.03,.42*k+.04);h.u.uKey.value=.55*k+.12};
 if(!calm){let mode="still",t0=0,ang=.5;veil(1,"#000",0);
  const orbit=(dt,rad,y,ly,sp)=>{ang+=sp*dt;c.position.set(hx+Math.sin(ang)*rad,y,hz-Math.cos(ang)*rad);c.lookAt(hx,ly,hz)};
  d.run=(dt,raw)=>{const t=d.now-t0;const D0=r.Z.u.uDim;
   if(mode==="still"){D0.value=damp(D0.value,.34+.06*Math.sin(d.now*23)*Math.max(0,1-t*.7),5,raw);orbit(dt,2.0,1.45,1.42,.16);cords.forEach((q,i)=>q.u.value=Math.min(q.l,Math.max(0,(t-.7-i*.28)*7)));body(h,dt,0,0,d.t);d.fov=damp(d.fov,42,1.2,raw)}
   else if(mode==="lift"){const k=clamp(t/4.2,0,1);r.u.uB.value=k*k*1.45;r.u.uJ.value=d.t*(1);D0.value=damp(D0.value,.30,2,raw);const y=ss(.15,1,k)*1.15;h.root.position.y=y+Math.sin(d.t*2)*.04*k;h.root.rotation.x=-.10*k;body(h,dt,0,0,d.t,ss(.05,.5,k));orbit(dt,mix(2.05,2.7,k),mix(1.45,.85,ss(0,1,k)),1.3+y*.95,.42);d.shake=Math.max(d.shake,.10+k*.55);d.fov=damp(d.fov,mix(44,66,k),2,raw);SFX.energy(.1+k*.25);cords.forEach(q=>q.u.value=q.l)}
   else if(mode==="hold"){body(h,dt,0,0,d.t,1);orbit(dt,2.7,.85,2.4,.10);r.u.uJ.value=0}
   else if(mode==="burst"){r.u.uB.value+=raw*(1.2+t*9.5);F.s=0;h.root.position.y=1.15+Math.min(9,t*t*10);body(h,dt,ss(0,.35,t),1,d.t,1);const y=h.root.position.y;c.position.lerp(V(hx+2.2,Math.max(1,y-3.4),hz+3.6),1-Math.exp(-5*raw));c.lookAt(hx,y+1.6,hz);d.fov=damp(d.fov,82,6,raw);filmFx(.02*Math.exp(-t*2),.12*Math.exp(-t*1.5));cords.forEach(q=>q.m.visible=false);W.cord.uR.value=t*160}
   else if(mode==="fly"){r.u.uB.value+=raw*7;if(r.u.uB.value>40)r.g.visible=false;W.cord.uR.value=Math.min(LEN*2,W.cord.uR.value+raw*260);F.k=Math.min(1,F.k+dt*1.6);flyStep(dt,raw);chase(dt,F.k<1?1-Math.exp(-(3+F.k*16)*raw):1);portraits();if(W.join===2){W.jt+=dt;W.L.u.uB.value=W.Rr.u.uB.value=W.jt*9;F.home=1}if(F.s>LEN-330)F.home=Math.max(F.home||0,ss(LEN-330,LEN-250,F.s))}
   if(mode!=="fly")amb0()};
  await wait(.12);if(D===d)veil(0,"#000",260);SFX.heart();wait(.9).then(()=>D===d&&!jump&&SFX.heart());if(!jump)cap(DREAM.wake[0],"","low");await until(()=>jump||d.now>2.9);
  if(!jump){cap("");mode="lift";t0=d.now;SFX.riser(4.1);SFX.rumble(4.2);wait(1.1).then(()=>D===d&&!jump&&cap(DREAM.wake[1],"","low"));await until(()=>jump||d.now>t0+4.2)}
  if(!jump){cap("");mode="hold";t0=d.now;d.slow=.06;SFX.energy(0);await until(()=>jump||d.now>t0+.55)}
  if(!jump){mode="burst";t0=d.now;d.slow=0;d.ts=1;SFX.boom(1);SFX.glass();SFX.stab();flash(.75,"#fff",420);d.shake=2.6;await until(()=>jump||d.now>t0+1.0)}
  if(!jump){flyFrom(11,{speed:24});F.k=.05;F.v=30;d.fly=1;mode="fly";const how=box().querySelector(".dhow");how.innerHTML=COARSE?DREAM.howTouch:DREAM.how;how.classList.add("on");wait(7.5).then(()=>how.classList.remove("on"));box().querySelector(".dcount").classList.add("on");await until(()=>jump||F.s>LEN-62)}
  box().querySelector(".dhow").classList.remove("on");box().querySelector(".dcount").classList.remove("on");d.fly=0;if(D!==d)return outro();if(!jump){SFX.riser(.5);veil(1,"#fff",300);await wait(.36)}else{veil(1,"#fff",120);await wait(.16)}}
 const rate=F.all&&!jump&&!calm?F.got/F.all:-1;outro();r.g.visible=false;cap("");d.slow=0;d.shake=0;await facing(d,rate);if(D!==d)return;
 // home again: the room puts itself back together
 veil(1,"#fff",calm?200:420);await wait(.5);if(D!==d)return;SFX.amb(0);filmFx(0,0);d.mood="r1";W.L.visible=W.Rr.visible=false;W.isle.visible=false;h.root.position.set(hx,0,hz);h.root.rotation.set(0,PI,0);h.play("idle",{fade:.05});r.g.visible=true;r.u.uJ.value=0;r.Z.u.uDim.value=keepDim;uP.value=1;dav.root.visible=false;const t1=d.now;d.skip=()=>{d.out=1};if(!calm){SFX.suck();d.run=(dt,raw)=>{const k=clamp((d.now-t1)/2.1,0,1),e=Math.pow(1-k,2.4);r.u.uB.value=e*11;body(h,dt,0,0,d.t);amb0();const a=.35+k*.5;c.position.set(hx+Math.sin(a)*mix(4.4,2.7,k),mix(2.9,1.8,k),hz+Math.cos(a)*mix(2,2.2,k));c.up.set(0,1,0);c.lookAt(hx,1.35,hz-1);d.fov=56};veil(0,"#fff",520);await until(()=>d.out||d.now>t1+2.35)}
 W.isle.visible=true;leave();S.flown=1;const [x,z]=[hx,hz];P.place(x,z,PI);veil(0,"#fff",250)}

const front=p=>{p.u.uAmb.value[4].set(.66,.50,.50);p.u.uAmb.value[0].multiplyScalar(1.3)};
/** Standing in front of him. Three things he says, four things you know. */
async function facing(d,rate){const h=P.hero,p=dav,c=W.cam,B=box(),tk=B.querySelector(".dtalk");let out=0;d.skip=()=>{out=1};d.mood="dawn";uP.value=1;W.paper.uA.value=.12;W.streak.uF.value=0;W.L.visible=W.Rr.visible=false;gate.forEach(g=>g.m.visible=g.r.visible=false);W.trail.forEach(t=>t.u.uA.value=0);W.isle.visible=true;
 const X=PLAT.x,Y=PLAT.y,Zz=PLAT.z;p.root.visible=true;p.root.position.set(X,Y,Zz-1.5);p.root.rotation.set(0,0,0);p.play("idle",{fade:.05});p.mood=.8;p._m=-1;h.root.rotation.set(0,PI,0);h.play("idle",{fade:.05});
 const signs=DREAM.lies.map((l,i)=>{const m=W.panel(W.tx(1280,512,(g,w,hh)=>{g.fillStyle="#0d0d0d";g.fillRect(0,0,w,hh);g.fillStyle="#e60000";g.fillRect(0,0,16,hh);g.fillStyle="#fff";g.font='600 94px "IBM Plex Sans",sans-serif';const ws=l.say.split(" ");let y=0,q="",ls=[];for(const s of ws){if(g.measureText(q+s).width>w-150){ls.push(q);q=""}q+=s+" "}ls.push(q);y=hh/2-(ls.length-1)*56+32;ls.forEach((s,k)=>g.fillText(s,76,y+k*112))}),4.3,1.72,26,11,.32);m.position.set(X+.35,Y+3,Zz-4.4);m.visible=false;return m});
 let land=P.REDUCED?1:0,lv=0,cx=.72,cy=1.78,cz=3.5,step=0,ly=1.5,thr=null,back=0;const t0=d.now;if(!land)h.root.position.set(X-.62,Y+9,Zz+1.5);
 d.run=(dt,raw)=>{const t=d.now-t0;if(!land){lv+=26*dt;h.root.position.y-=lv*dt;if(h.root.position.y<=Y){h.root.position.y=Y;land=1;d.lt=d.now;SFX.boom(.8);d.shake=1.5;W.ring.visible=true;W.rt=0}}
  h.root.position.set(X-.62,land?Y:h.root.position.y,Zz+1.5);const since=land?d.now-(d.lt??-9):-1,sq=since<0||since>1.75?0:ss(0,.09,since)*(1-ss(.75,1.7,since));if(h.fi)h.fi.turn=h.fi.climb=h.fi.slow=0;body(h,dt,0,0,d.t,land?0:1,sq);if(sq)h.root.position.y=Y-.50*sq;h.look=a1.set(p.root.position.x,Y+1.62,p.root.position.z).clone();
  p.root.position.z=damp(p.root.position.z,Zz-1.5-back*.5,5,dt);p.look=p.lk||(p.lk=V(0,0,0));p.lk.set(h.root.position.x*.5+c.position.x*.5,Y+1.64,h.root.position.z);p.root.updateMatrixWorld(true);body(p,dt,0,0,d.t);lightUp(h,.85);lightUp(p,1);front(p);
  const s=Math.sin(d.now*.35)*.16;const k=ss(0,1.6,t);tv.set(X+mix(3.4,cx,k)+s,Y+mix(.9,cy,k),Zz+mix(7.6,cz,k));c.position.copy(tv);c.up.set(0,1,0);ly=damp(ly,step>0&&step<4?1.62:1.5,2.4,raw);cl.set(X+.10,Y+mix(2.6,ly,k),Zz-1.5);c.lookAt(cl);d.fov=damp(d.fov,step>0&&step<4?52:44,2.4,raw);
  signs.forEach((m,i)=>{if(!m.visible)return;m.rotation.y=-.05;m.position.y=Y+2.98+Math.sin(d.t*.9+i)*.08;if(m.hit){m.ht+=dt;m.u.uB.value=m.ht*7;if(m.ht>2.2)m.visible=false}else{const w=Math.min(1,c.aspect*1.12);m.scale.setScalar(damp(m.scale.x,w,8,dt));m.position.x=X+.35*w-(1-w)*.1}});
  if(thr){thr.t+=raw*2.4;const q=Math.min(1,thr.t);thr.m.position.lerpVectors(thr.a,thr.b,q*q);thr.m.position.y+=Math.sin(q*PI)*.55;thr.m.rotation.set(q*9,q*4,q*7);if(q>=1){const f=thr.f;W.scene.remove(thr.m);thr=null;f()}}
  if(D.crk!=null){W.isleU.uB.value=damp(W.isleU.uB.value,D.crk,3,dt)}};
 W.isleU.uBo.value.set(0,-1.5,0);await wait(.05);veil(0,"#fff",600);SFX.energy(.2);await until(()=>out||land);
 if(rate>=0&&!out){const g=rate>=.9?"S":rate>=.72?"A":rate>=.5?"B":rate>=.3?"C":"D";S.fly1=Math.max(S.fly1||0,Math.round(rate*100));cap(g,DREAM.rank+" · "+F.got+" of "+F.all,"rank")}
 await until(()=>out||d.now>t0+(rate>=0?3.2:1.6));if(!out){cap(DREAM.head[0],DREAM.head[1],"low");p.play("listen",{fade:.4});await until(()=>out||d.now>t0+(rate>=0?6.6:5))}cap("");
 const used=[];for(let i=0;i<DREAM.lies.length&&!out;i++){step=i+1;const L=DREAM.lies[i],m=signs[i];m.visible=true;m.scale.setScalar(.01);SFX.swish();SFX.energy(.3+.2*i);p.talk=1;p.play(["present","talk","shrug"][i],{fade:.3});let pick=null,msg="";
  const draw=()=>{tk.innerHTML=`<p class="vh">David: ${L.say}</p><div class="dmsg" role="status">${msg||DREAM.pick}</div><div class="dcards">${DREAM.cards.map((q,k)=>`<button data-c="${k}" ${used.includes(k)?"disabled":""}><kbd>${k+1}</kbd><b>${q[0]}</b><span>${q[1]}</span></button>`).join("")}</div>`;tk.classList.add("on");tk.querySelectorAll("[data-c]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();if(thr||used.includes(+b.dataset.c))return;toss(+b.dataset.c,b)})};
  const toss=(k,b)=>{const q=b.getBoundingClientRect();a1.set((q.left+q.width/2)/innerWidth*2-1,1-(q.top)/innerHeight*2,.6).unproject(c).sub(c.position).normalize();const card=new THREE.Mesh(new THREE.PlaneGeometry(.80,.54),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:THREE.DoubleSide}));W.scene.add(card);SFX.swish();h.play("present",{once:true,fade:.12});const ok=L.ok.includes(k);b.classList.add("gone");
   thr={m:card,t:0,a:c.position.clone().addScaledVector(a1,1.6),b:V(X+.35,Y+2.98,Zz-4.3),f(){if(ok){used.push(k);pick=k;m.hit=1;m.ht=0;m.u.uBo.value.set(0,0,1.2);SFX.glass();SFX.boom(.9);d.shake=1.4;filmFx(.02,.05);setTimeout(()=>filmFx(0,0),260);flash(.35,"#ff3020",300);back++;d.crk=i===2?1.5:.32*(i+1);p.talk=0;p.mood=.35-.3*i;p.play(i===2?"think":"shrug",{fade:.15});tk.classList.remove("on")}else{SFX.wrong();msg=DREAM.miss;p.play("shrug",{fade:.2});draw()}}}};
  d.talk=1;wait(.45).then(()=>{if(D===d&&!out&&pick==null)draw()});wait(L.say.length*.055+.5).then(()=>p.talk=0);await until(()=>out||pick!=null);d.talk=0;if(!out){cap(L.hit,"","low");const e=d.now+1.9;await until(()=>out||d.now>e);cap("")}}
 tk.classList.remove("on");tk.innerHTML="";if(!out&&D===d){step=4;const e0=d.now;SFX.energy(1);SFX.stab();cap(DREAM.end[0],DREAM.end[1],"low long");await until(()=>out||d.now>e0+4.8)}cap("");signs.forEach(m=>{W.scene.remove(m);m.geometry.dispose()});d.crk=null}
export const active=()=>!!D;
/** Something went wrong in a world: put everything back so the game can go on. */
export function abort(){try{if(D)leave()}catch(e){console.error("[dream]",e)}P.take(null);document.body.classList.remove("dreaming");const b=$("#dream");if(b)b.className=""}
/** What the other worlds (js/gifts.js) are built with. */
export const kit={V,PI,clamp,damp,mix,ss,uT,uP,uCam,shader,inst,shardGeo,nz,spring,sp0,aim,bend,body,rig,rnd:R,wait,until,cap,veil,flash,box,K,inp,compile,lightUp,COARSE,cur:()=>D};
