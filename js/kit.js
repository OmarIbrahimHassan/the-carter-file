// Geometry kit: small modelling helpers that write into per-material batches, so a whole room ends up as a handful of
// draw calls. Vertex order is deterministic: tools/bake.mjs builds the same rooms offline to pre-compute their lighting.
import * as THREE from "../vendor/three.module.js";

// Metres per texture repeat, base roughness / metalness and average albedo (used by the light baker) for each surface.
export const SURF={
 solid:{},oak:{uv:1.9,ro:.42,avg:[.40,.25,.14]},ash:{uv:1.6,ro:.44,avg:[.52,.36,.22]},walnut:{uv:1.6,ro:.48,avg:[.17,.09,.05]},marble:{uv:4.8,ro:.16,avg:[.62,.60,.57]},
 carpet:{uv:2,ro:.97,avg:[.68,.68,.68]},fabric:{uv:.5,ro:.95,avg:[.68,.68,.68]},plaster:{uv:3,ro:.93,avg:[.86,.86,.86]},ceil:{uv:2.4,ro:.95,avg:[.85,.85,.85]},
 leaf:{alpha:1,ro:.6,avg:[.08,.16,.06]},moss:{uv:1.4,ro:.95,avg:[.06,.13,.05]},glow:{}};

let seed=7;export const reseed=s=>{seed=s};
export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const srgb=c=>{const k=new THREE.Color().setHex(c,THREE.LinearSRGBColorSpace);return [k.r,k.g,k.b].map(v=>v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4))};
const _p=new THREE.Vector3(),_n=new THREE.Vector3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(1,1,1);

class Batch{constructor(m){this.m=m;this.P=[];this.N=[];this.U=[];this.C=[];this.R=[];this.I=[]}}

export class Kit{
 constructor(){this.batches={};this.stack=[new THREE.Matrix4()];this.nm=new THREE.Matrix3()}
 get M(){return this.stack[this.stack.length-1]}
 at(x,y,z,ry=0,fn,rx=0,rz=0,s=1){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,"YXZ")),new THREE.Vector3(s,s,s));this.stack.push(this.M.clone().multiply(m));fn(this);this.stack.pop();return this}
 b(m){return this.batches[m]||(this.batches[m]=new Batch(m))}
 /** Write raw geometry {p,n,u,i} with a local transform and a material spec. */
 put(g,x,y,z,o={}){const m=o.m||"solid",b=this.b(m),S=SURF[m],mat=_m.copy(this.M);
  const loc=new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(o.rx||0,o.ry||0,o.rz||0,"YXZ")),_s.set(o.sx||1,o.sy||1,o.sz||1));mat.multiply(loc);const nm=this.nm.getNormalMatrix(mat);
  const base=b.P.length/3,c=o.lin||srgb(o.c==null?0xffffff:o.c),k=m==="glow"?(o.e==null?1:o.e):1,ro=o.ro!=null?o.ro:S.ro!=null?S.ro:.55,me=o.me||0,uk=o.uv||1;
  for(let v=0;v<g.p.length/3;v++){_p.fromArray(g.p,v*3).applyMatrix4(mat);b.P.push(_p.x,_p.y,_p.z);_n.fromArray(g.n,v*3).applyMatrix3(nm).normalize();b.N.push(_n.x,_n.y,_n.z);if(o.pu)b.U.push(g.p[v*3]/o.pu,g.p[v*3+2]/o.pu);else b.U.push(g.u?g.u[v*2]*uk+(o.uo||0):0,g.u?g.u[v*2+1]*uk+(o.vo||0):0);
   const j=o.jit?1+(((v*0)+rnd0(base,o))-.5)*o.jit:1;b.C.push(c[0]*k*j,c[1]*k*j,c[2]*k*j);b.R.push(ro,me)}
  for(const i of g.i)b.I.push(base+i);return this}
 box(w,h,d,x,y,z,o={}){return this.put(rbox(w,h,d,o.r==null?Math.min(.012,w/3,h/3,d/3):o.r,o.step||.45,(SURF[o.m||"solid"].uv||1)),x,y,z,o)}
 cyl(rt,rb,h,x,y,z,o={}){return this.put(cylg(rt,rb,h,o.seg||20,o.r==null?Math.min(.01,rt*.3||.01,h*.3):o.r,o.hs||1),x,y,z,o)}
 lathe(pts,x,y,z,o={}){return this.put(latheg(pts,o.seg||24),x,y,z,o)}
 sph(r,x,y,z,o={}){return this.put(sphg(r,o.seg||16),x,y,z,o)}
 tube(pts,r,o={}){return this.put(tubeg(pts,r,o.seg||8,o.sub||4),0,0,0,o)}
 /** Flat subdivided panel facing +z before rotation. */
 quad(w,h,x,y,z,o={}){return this.put(gridg(w,h,o.step||.4,(SURF[o.m||"solid"].uv||1)),x,y,z,o)}
 floor(w,d,x,z,o={}){return this.quad(w,d,x,o.y||0,z,{rx:-Math.PI/2,step:.12,...o})}
 finish(){const out={};for(const m in this.batches){const b=this.batches[m];if(!b.P.length)continue;out[m]={p:new Float32Array(b.P),n:new Float32Array(b.N),u:new Float32Array(b.U),c:new Float32Array(b.C),r:new Float32Array(b.R),i:b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I)}}return out}
}
const rnd0=(b,o)=>{const x=Math.sin(b*12.9898+(o.js||0))*43758.5453;return x-Math.floor(x)};

/** Box with chamfered edges and face-weighted normals: reads as rounded, costs a few triangles. */
export function rbox(w,h,d,r,step,uvm=1){const S=[w,h,d],n=S.map(s=>Math.max(1,Math.min(60,Math.round((s-2*r)/step))));const p=[],nn=[],u=[],I=[],id={};
 const long=w>=h&&w>=d?0:h>=d?1:2;
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of [1,-1]){const base=p.length/3;id[a+"_"+s]=(ib,ic)=>base+ib*(n[c]+1)+ic;
  for(let ib=0;ib<=n[b];ib++)for(let ic=0;ic<=n[c];ic++){const v=[0,0,0];v[a]=s*S[a]/2;v[b]=-S[b]/2+r+(S[b]-2*r)*ib/n[b];v[c]=-S[c]/2+r+(S[c]-2*r)*ic/n[c];p.push(...v);const q=[0,0,0];q[a]=s;nn.push(...q);
   // grain runs along the longer side of the face
   const bl=(b===long)||(c!==long&&S[b]>=S[c]);u.push((bl?v[c]:v[b])/uvm,(bl?v[b]:v[c])/uvm)}
  for(let ib=0;ib<n[b];ib++)for(let ic=0;ic<n[c];ic++){const A=id[a+"_"+s](ib,ic),B=id[a+"_"+s](ib+1,ic),C=id[a+"_"+s](ib+1,ic+1),D=id[a+"_"+s](ib,ic+1);s>0?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)}}}
 if(r>0){const tri=(A,B,C)=>{const v=k=>[p[k*3],p[k*3+1],p[k*3+2]],a=v(A),b=v(B),c=v(C),e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const o=(nn[A*3]+nn[B*3]+nn[C*3])*x[0]+(nn[A*3+1]+nn[B*3+1]+nn[C*3+1])*x[1]+(nn[A*3+2]+nn[B*3+2]+nn[C*3+2])*x[2];o>=0?I.push(A,B,C):I.push(A,C,B)};
  // vertex on face a (side sa) at given indices along the other two axes
  const at=(a,sa,idx)=>{const b=(a+1)%3,c=(a+2)%3;return id[a+"_"+sa](idx[b],idx[c])};
  for(let c=0;c<3;c++){const a=(c+1)%3,b=(c+2)%3;for(const sa of [1,-1])for(const sb of [1,-1])for(let k=0;k<n[c];k++){const ix=q=>{const t=[0,0,0];t[a]=sa>0?n[a]:0;t[b]=sb>0?n[b]:0;t[c]=q;return t};const A=at(a,sa,ix(k)),B=at(a,sa,ix(k+1)),C=at(b,sb,ix(k)),D=at(b,sb,ix(k+1));tri(A,B,C);tri(B,D,C)}}
  for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1]){const t=[x>0?n[0]:0,y>0?n[1]:0,z>0?n[2]:0];tri(at(0,x,t),at(1,y,t),at(2,z,t))}}
 return {p,n:nn,u,i:I}}
export function gridg(w,h,step,uvm=1){const nx=Math.max(1,Math.min(260,Math.round(w/step))),ny=Math.max(1,Math.min(260,Math.round(h/step))),p=[],n=[],u=[],I=[];for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const a=-w/2+w*x/nx,b=-h/2+h*y/ny;p.push(a,b,0);n.push(0,0,1);u.push(a/uvm,b/uvm)}
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}return {p,n,u,i:I}}
/** Revolve a profile [[radius,y,smooth?],...]; corners are split for crisp edges unless marked smooth. */
export function latheg(pts,seg){const p=[],n=[],u=[],I=[];for(let k=0;k<pts.length-1;k++){const [r0,y0]=pts[k],[r1,y1]=pts[k+1];if(r0===r1&&y0===y1)continue;const nr=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [dy/l,-dx/l]};let n0=nr(pts[k],pts[k+1]),n1=n0;const self=n0;if(pts[k][2]&&k>0){const q=nr(pts[k-1],pts[k]);n0=[self[0]+q[0],self[1]+q[1]];const l=Math.hypot(...n0)||1;n0=[n0[0]/l,n0[1]/l]}if(pts[k+1][2]&&k<pts.length-2){const q=nr(pts[k+1],pts[k+2]);n1=[self[0]+q[0],self[1]+q[1]];const l=Math.hypot(...n1)||1;n1=[n1[0]/l,n1[1]/l]}
  const base=p.length/3;for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,c=Math.cos(a),q=Math.sin(a);p.push(r0*c,y0,r0*q,r1*c,y1,r1*q);n.push(n0[0]*c,n0[1],n0[0]*q,n1[0]*c,n1[1],n1[0]*q);u.push(s/seg*2,y0,s/seg*2,y1)}
  for(let s=0;s<seg;s++){const a=base+s*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}return {p,n,u,i:I}}
export function cylg(rt,rb,h,seg,r,hs=1){const y=h/2,pts=[[0,-y],[Math.max(0,rb-r),-y,1],[rb,-y+r,1]];for(let k=1;k<hs;k++)pts.push([rb+(rt-rb)*k/hs,-y+r+(h-2*r)*k/hs,1]);pts.push([rt,y-r,1],[Math.max(0,rt-r),y,1],[0,y]);return latheg(pts,seg)}
export function sphg(r,seg){const pts=[];const n=Math.max(6,seg/2|0);for(let k=0;k<=n;k++){const a=-Math.PI/2+Math.PI*k/n;pts.push([Math.max(0,r*Math.cos(a)),r*Math.sin(a),1])}return latheg(pts,seg)}
export function tubeg(pts,r,seg,sub){const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)));const g=new THREE.TubeGeometry(c,(pts.length-1)*sub,typeof r==="number"?r:r[0],seg);const P=g.attributes.position.array;if(typeof r!=="number"){const N=g.attributes.normal.array,rows=(pts.length-1)*sub+1;for(let i=0;i<rows;i++){const k=i/(rows-1),rr=r[0]+(r[1]-r[0])*k-r[0];for(let j=0;j<=seg;j++){const v=(i*(seg+1)+j)*3;P[v]+=N[v]*rr;P[v+1]+=N[v+1]*rr;P[v+2]+=N[v+2]*rr}}}return {p:P,n:g.attributes.normal.array,u:g.attributes.uv.array,i:g.index.array}}
