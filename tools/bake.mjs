// Pre-computes the lighting (soft area lights, sun, sky and two bounces) for every zone and stores it per vertex in assets/bake/.
// Re-run after changing js/world.js, js/furniture.js or js/kit.js:  node tools/bake.mjs [zone,zone]   (needs: esbuild, three@0.147, three-mesh-bvh@0.5)
import {Worker,isMainThread,parentPort,workerData} from 'worker_threads';import {createRequire} from 'module';import path from 'path';import fs from 'fs';import os from 'os';import {fileURLToPath,pathToFileURL} from 'url';
const req=createRequire(path.join(process.cwd(),'x.js')),here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..');
const GROUPS=[['lobby','corr'],['r1'],['r2'],['r3'],['r4'],['r5']],MAX=6,RAYS=+(process.env.RAYS||144),BOUNCE=+(process.env.BOUNCE||2);
const LIGHT=+(process.env.LIGHT||3.6),SUN=+(process.env.SUN||1.7);
const TARGET={lobby:.44,corr:.46,r1:.52,r2:.50,r3:.55,r4:.43,r5:.30};
const TMP=path.join(os.tmpdir(),'cc-world.mjs');
async function scene(group){const {buildZones}=await import(pathToFileURL(TMP));const {MeshBVH,SURF}=await import(pathToFileURL(TMP));const zs=buildZones(group);let nv=0,ni=0;const parts=[];
 for(const n of group){const z=zs[n];for(const [src,fin] of [['',z.fin],...Object.entries(z.finProps)])for(const m in fin){const b=fin[m];parts.push({z:n,p:src,m,b,o:nv});nv+=b.p.length/3;ni+=b.i.length}}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),A=new Float32Array(nv*3),I=new Uint32Array(ni),K=new Uint8Array(ni/3);let io=0;
 for(const q of parts){P.set(q.b.p,q.o*3);N.set(q.b.n,q.o*3);const av=SURF[q.m].avg||[1,1,1];for(let v=0;v<q.b.p.length/3;v++)for(let c=0;c<3;c++)A[(q.o+v)*3+c]=q.m==='glow'?.25*Math.min(1,q.b.c[v*3+c]):Math.min(.9,q.b.c[v*3+c]*av[c]);const k=q.m==='leaf'?1:0;for(let i=0;i<q.b.i.length;i++)I[io+i]=q.b.i[i]+q.o;K.fill(k,io/3,(io+q.b.i.length)/3);io+=q.b.i.length}
 const probes=[];for(const n of group){const z=zs[n],b=z.probes,s=b.step,nx=Math.round((b.max[0]-b.min[0])/s)+1,nz=Math.round((b.max[1]-b.min[1])/s)+1;const L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let x=b.min[0]+i*s,y=n==='lobby'?1.2:1.2,zz=b.min[1]+j*s;if(b.local){const e=z.M0.elements;const lx=Math.max(-5.7,Math.min(5.7,x)),lz=Math.max(.35,Math.min(9.6,zz));x=e[0]*lx+e[8]*lz+e[12];zz=e[2]*lx+e[10]*lz+e[14]}L.push([x,y,zz])}probes.push({z:n,nx,nz,L})}
 return {zs,parts,P,N,A,I,K,nv,probes,lights:group.flatMap(n=>zs[n].lights),suns:group.map(n=>zs[n].sun).filter(Boolean),MeshBVH}}
/** Vertices buried in or pressed against other objects get their light from valid neighbours, so no dark halos appear. */
function dilate(S,E,BAD){const w=new Float32Array(S.nv),a=new Float32Array(S.nv*3);const bad=BAD.slice(0,S.nv);for(let it=0;it<5;it++){w.fill(0);a.fill(0);let n=0;for(let t=0;t<S.I.length;t+=3)for(let k=0;k<3;k++){const i=S.I[t+k],j=S.I[t+(k+1)%3];for(const [p,q] of [[i,j],[j,i]])if(bad[p]&&!bad[q]){w[p]++;for(let c=0;c<3;c++)a[p*3+c]+=E[q*3+c]}}
  for(let v=0;v<S.nv;v++)if(w[v]){for(let c=0;c<3;c++)E[v*3+c]=a[v*3+c]/w[v];bad[v]=0;n++}if(!n)break}}
if(isMainThread){
 const esbuild=req('esbuild');fs.writeFileSync('/tmp/cc-entry.js',`export {buildZones} from ${JSON.stringify(path.join(root,'js/world.js'))};export {SURF} from ${JSON.stringify(path.join(root,'js/kit.js'))};export {MeshBVH} from ${JSON.stringify(path.join(process.cwd(),'node_modules/three-mesh-bvh/src/index.js'))};`);
 await esbuild.build({entryPoints:['/tmp/cc-entry.js'],bundle:true,format:'esm',platform:'node',outfile:TMP,alias:{three:path.join(root,'vendor/three.module.js')},logLevel:'error'});
 const want=process.argv[2]&&process.argv[2].split(',');fs.mkdirSync(path.join(root,'assets/bake'),{recursive:true});
 for(const g of GROUPS){if(want&&!g.some(x=>want.includes(x)))continue;const t0=Date.now();const S=await scene(g);const T=os.cpus().length;const tot=S.nv+S.probes.reduce((a,p)=>a+p.L.length*6,0);
  const mk=()=>new Float32Array(new SharedArrayBuffer(tot*12));let E=mk(),D=mk();const BAD=new Uint8Array(new SharedArrayBuffer(tot));
  const ws=[];for(let i=0;i<T;i++)ws.push(new Worker(fileURLToPath(import.meta.url),{workerData:{g,i,T,RAYS}}));const run=msg=>Promise.all(ws.map(w=>new Promise((r,j)=>{w.once('message',r);w.once('error',j);w.postMessage(msg)})));
  await run({k:'direct',D});const t1=Date.now();let prev=D;for(let b=0;b<BOUNCE;b++){E=mk();await run({k:'bounce',D,prev,E,BAD});dilate(S,E,BAD);prev=E}
  ws.forEach(w=>w.terminate());const enc=v=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,v)/MAX)*255)));let po=S.nv;
  for(const n of g){const qs=S.parts.filter(q=>q.z===n),pr=S.probes.find(p=>p.z===n);const cnt=qs.reduce((a,q)=>a+q.b.p.length/3,0);const buf=Buffer.alloc(12+cnt*3+pr.L.length*18);buf.writeUInt32LE(cnt,0);buf.writeUInt16LE(pr.nx,4);buf.writeUInt16LE(pr.nz,6);let o=12,mean=0,sm=0;for(const q of qs)for(let v=0;v<q.b.p.length;v++)sm+=prev[q.o*3+v];const gain=TARGET[n]/(sm/cnt/3);for(const q of qs){const nn=q.b.p.length/3;for(let v=0;v<nn*3;v++){buf[o++]=enc(prev[q.o*3+v]*gain);mean+=prev[q.o*3+v]}}for(let v=0;v<pr.L.length*18;v++)buf[o++]=enc(prev[po*3+v]*gain);po+=pr.L.length*6;fs.writeFileSync(path.join(root,'assets/bake',n+'.bin'),buf);console.log(n,cnt,'verts, mean',(mean/cnt/3).toFixed(3),'gain',gain.toFixed(2),(buf.length/1024|0)+'KB')}
  console.log(g.join('+'),((t1-t0)/1000).toFixed(1)+'s direct',((Date.now()-t1)/1000).toFixed(1)+'s bounce')}
}else{
 const {g,i:wi,T,RAYS}=workerData;const S=await scene(g);const THREE=await import(pathToFileURL(path.join(root,'vendor/three.module.js')));
 const geo={index:null};const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(S.P,3));const idx=S.I.slice();const kinds=new Map();
 G.setIndex(new THREE.BufferAttribute(idx,1));const bvh=new S.MeshBVH(G,{maxLeafTris:6});const leafV=new Uint8Array(S.nv);for(const q of S.parts)if(q.m==='leaf')leafV.fill(1,q.o,q.o+q.b.p.length/3);
 const ray=new THREE.Ray();let rs=wi*7919+1;const R=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};
 const cast=(ox,oy,oz,dx,dy,dz,far)=>{let t=0;for(let k=0;k<6;k++){ray.origin.set(ox+dx*t,oy+dy*t,oz+dz*t);ray.direction.set(dx,dy,dz);const h=bvh.raycastFirst(ray,THREE.DoubleSide);if(!h||h.distance+t>far)return null;if(leafV[idx[h.faceIndex*3]]&&R()<.5){t+=h.distance+.004;continue}h.tt=h.distance+t;return h}return null};
 // light tables
 const L=S.lights.map(l=>{const e=l.m.elements;return {c:l.c.map(x=>x*LIGHT),u:[e[0]*l.w,e[1]*l.w,e[2]*l.w],v:[e[4]*l.h,e[5]*l.h,e[6]*l.h],n:[e[8],e[9],e[10]],p:[e[12],e[13],e[14]],A:l.w*l.h,r:Math.max(l.w,l.h),mx:Math.max(...l.c)*LIGHT}});
 const pts=[],tot=S.nv+S.probes.reduce((a,p)=>a+p.L.length*6,0);const AX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];const PL=S.probes.flatMap(p=>p.L);
 const point=(v,o)=>{if(v<S.nv){const b=v*3;o.nx=S.N[b];o.ny=S.N[b+1];o.nz=S.N[b+2];o.x=S.P[b]+o.nx*.012;o.y=S.P[b+1]+o.ny*.012;o.z=S.P[b+2]+o.nz*.012;o.leaf=leafV[v]}else{const k=v-S.nv,p=PL[k/6|0],a=AX[k%6];o.x=p[0];o.y=p[1];o.z=p[2];o.nx=a[0];o.ny=a[1];o.nz=a[2];o.leaf=0}};
 const suns=S.suns.map(s=>{const l=Math.hypot(...s.d);return {d:s.d.map(x=>x/l),c:s.c.map(x=>x*SUN)}});
 const HS=[];for(let k=0;k<RAYS;k++){const u=(k+.5)/RAYS,ph=k*2.399963;const r=Math.sqrt(u);HS.push([r*Math.cos(ph),r*Math.sin(ph),Math.sqrt(1-u)])}
 const o={};const BL=256;
 const jobs={direct({D}){for(let v0=wi*BL;v0<tot;v0+=T*BL)for(let v=v0;v<Math.min(tot,v0+BL);v++){point(v,o);let r=0,g=0,b=0;for(const l of L){const dx=l.p[0]-o.x,dy=l.p[1]-o.y,dz=l.p[2]-o.z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);if(l.mx*l.A/(Math.PI*Math.max(d2,.05))<.0015)continue;const cf=(dx*o.nx+dy*o.ny+dz*o.nz);if(cf<-l.r*.7)continue;const cb=-(dx*l.n[0]+dy*l.n[1]+dz*l.n[2]);if(cb<-l.r*.02&&cb<=0)continue;const q=d<l.r*2.5?4:d<l.r*6?3:2;let s=0;
     for(let i=0;i<q;i++)for(let j=0;j<q;j++){const a=(i+.5)/q-.5,c=(j+.5)/q-.5;const X=l.p[0]+l.u[0]*a+l.v[0]*c-o.x,Y=l.p[1]+l.u[1]*a+l.v[1]*c-o.y,Z=l.p[2]+l.u[2]*a+l.v[2]*c-o.z;const e2=X*X+Y*Y+Z*Z,e=Math.sqrt(e2);let c1=(X*o.nx+Y*o.ny+Z*o.nz)/e;if(o.leaf)c1=.35+.45*Math.abs(c1);const c2=-(X*l.n[0]+Y*l.n[1]+Z*l.n[2])/e;if(c1<=0||c2<=0)continue;const w=c1*c2/Math.max(e2,.06*l.A+.01);if(w*l.mx*l.A<.0008)continue;if(!cast(o.x,o.y,o.z,X/e,Y/e,Z/e,e-.045))s+=w}
     s*=l.A/(Math.PI*q*q);r+=s*l.c[0];g+=s*l.c[1];b+=s*l.c[2]}
    for(const s of suns){let c=s.d[0]*o.nx+s.d[1]*o.ny+s.d[2]*o.nz;if(o.leaf)c=.3+.6*Math.abs(c);if(c<=0)continue;let vis=0;for(let k=0;k<5;k++){const jx=(R()-.5)*.03,jy=(R()-.5)*.03,jz=(R()-.5)*.03;if(!cast(o.x,o.y,o.z,s.d[0]+jx,s.d[1]+jy,s.d[2]+jz,80))vis+=.2}c*=vis/Math.PI;r+=c*s.c[0];g+=c*s.c[1];b+=c*s.c[2]}
    D[v*3]=r;D[v*3+1]=g;D[v*3+2]=b}},
  bounce({D,prev,E,BAD}){for(let v0=wi*BL;v0<tot;v0+=T*BL)for(let v=v0;v<Math.min(tot,v0+BL);v++){point(v,o);let {nx,ny,nz}=o;const sg=nz>=0?1:-1,a=-1/(sg+nz),bb=nx*ny*a,tx=1+sg*nx*nx*a,ty=sg*bb,tz=-sg*nx,bx=bb,by=sg+ny*ny*a,bz=-ny;let r=0,g=0,b=0,nb=0;
     for(const h of HS){const dx=tx*h[0]+bx*h[1]+nx*h[2],dy=ty*h[0]+by*h[1]+ny*h[2],dz=tz*h[0]+bz*h[1]+nz*h[2];const q=cast(o.x,o.y,o.z,dx,dy,dz,60);if(!q)continue;const f=q.faceIndex*3,ia=idx[f],ib=idx[f+1],ic=idx[f+2];if(q.tt<.05)nb++;else if(q.tt<.5&&S.N[ia*3]*dx+S.N[ia*3+1]*dy+S.N[ia*3+2]*dz>.05&&!leafV[ia])nb++;if(S.N[ia*3]*dx+S.N[ia*3+1]*dy+S.N[ia*3+2]*dz>.05&&!leafV[ia])continue;
      // barycentric weights
      const P=S.P,ax=P[ia*3],ay=P[ia*3+1],az=P[ia*3+2],e0x=P[ib*3]-ax,e0y=P[ib*3+1]-ay,e0z=P[ib*3+2]-az,e1x=P[ic*3]-ax,e1y=P[ic*3+1]-ay,e1z=P[ic*3+2]-az,px=q.point.x-ax,py=q.point.y-ay,pz=q.point.z-az;const d00=e0x*e0x+e0y*e0y+e0z*e0z,d01=e0x*e1x+e0y*e1y+e0z*e1z,d11=e1x*e1x+e1y*e1y+e1z*e1z,d20=px*e0x+py*e0y+pz*e0z,d21=px*e1x+py*e1y+pz*e1z,dn=d00*d11-d01*d01||1;let wb=(d11*d20-d01*d21)/dn,wc=(d00*d21-d01*d20)/dn,wa=1-wb-wc;
      const Al=S.A;r+=wa*prev[ia*3]*Al[ia*3]+wb*prev[ib*3]*Al[ib*3]+wc*prev[ic*3]*Al[ic*3];g+=wa*prev[ia*3+1]*Al[ia*3+1]+wb*prev[ib*3+1]*Al[ib*3+1]+wc*prev[ic*3+1]*Al[ic*3+1];b+=wa*prev[ia*3+2]*Al[ia*3+2]+wb*prev[ib*3+2]*Al[ib*3+2]+wc*prev[ic*3+2]*Al[ic*3+2]}
     E[v*3]=D[v*3]+r/RAYS;E[v*3+1]=D[v*3+1]+g/RAYS;E[v*3+2]=D[v*3+2]+b/RAYS;BAD[v]=nb>RAYS*.33&&!o.leaf?1:0}}};
 parentPort.on('message',m=>{jobs[m.k](m);parentPort.postMessage('ok')});
}
