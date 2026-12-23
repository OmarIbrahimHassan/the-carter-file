// Generates every surface texture from code (no third-party images). Run from a folder with `sharp` installed:
//   node tools/textures.mjs [outDir]
import {createRequire} from 'module';import path from 'path';const sharp=createRequire(path.join(process.cwd(),'x.js'))('sharp');
const OUT=process.argv[2]||new URL('../assets/tex/',import.meta.url).pathname;
let sd=1;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2147483647);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>sm(cl((x-a)/(b-a)));
// tileable value noise: period px,py cells across [0,1)
const vn=(u,v,px,py,s)=>{const x=u*px,y=v*py,xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi),w=(a,p)=>((a%p)+p)%p;return mix(mix(hash(w(xi,px),w(yi,py),s),hash(w(xi+1,px),w(yi,py),s),fx),mix(hash(w(xi,px),w(yi+1,py),s),hash(w(xi+1,px),w(yi+1,py),s),fx),fy)};
const fbm=(u,v,px,py,s,o=4)=>{let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=vn(u,v,px,py,s+i*17)*k;t+=k;k*=.5;px*=2;py*=2}return a/t};
async function save(n,W,H,f,q=82){const b=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=f((x+.5)/W,(y+.5)/H,x,y);const i=(y*W+x)*3;b[i]=cl(c[0])*255;b[i+1]=cl(c[1])*255;b[i+2]=cl(c[2])*255}await sharp(b,{raw:{width:W,height:H,channels:3}}).webp({quality:q,smartSubsample:true}).toFile(OUT+n+'.webp')}
async function normal(n,W,H,hf,str,q=86){const h=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)h[y*W+x]=hf((x+.5)/W,(y+.5)/H,x,y);await save(n,W,H,(u,v,x,y)=>{const g=(a,b)=>h[((b+H)%H)*W+((a+W)%W)];const dx=(g(x-1,y)-g(x+1,y))*str,dy=(g(x,y+1)-g(x,y-1))*str,l=Math.hypot(dx,dy,1);return [dx/l*.5+.5,dy/l*.5+.5,1/l*.5+.5]},q)}
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];const mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// wood: growth-ring field stretched along v, with fibres and pores
function wood(u,v,s,A,B,C){const warp=fbm(u,v,3,2,s,3);const ring=Math.sin((u*1.0+warp*.55+hash(s,1,9))*Math.PI*2*(5+hash(s,2,3)*4));const cath=ss(-.4,1,ring);const fib=fbm(u,v,140,5,s+5,3),fine=vn(u,v,420,10,s+8),pore=ss(.80,.9,vn(u,v,260,16,s+12))*ss(.35,.6,fbm(u,v,8,4,s+2,2));let c=mix3(A,B,cl(cath*.55+fib*.5-.1));c=mix3(c,C,cl((fib-.5)*.45+ring*.06));const k=.93+fine*.12-pore*.2;return {c:c.map(x=>x*k),h:fib*.5+fine*.3-pore}}
const jobs={
 async oak(){ // 2.4 m tile, 12 plank columns of 20 cm, staggered; grain along v
  const N=12;const pl=[];for(let i=0;i<N;i++){const off=hash(i,3,5);pl.push([off,(off+.37+hash(i,7,5)*.2)%1].sort((a,b)=>a-b))}
  const info=(u,v)=>{const i=Math.floor(u*N),fu=u*N-i,[a,b]=pl[i];const second=v>=a&&v<b;const id=i*2+(second?1:0);const d=Math.min(Math.abs(v-a),Math.abs(v-b),1-Math.abs(v-a),1-Math.abs(v-b));const ex=Math.min(fu,1-fu)/N;return {i,fu,id,e:Math.min(ex,d)}};
  const at=(u,v)=>{const q=info(u,v),t=hash(q.id,11,3),w=wood((q.fu*.34+t*.6)%1,(v+t)%1,20+q.id,hex(0xc9a679),hex(0xb38c60),hex(0x967045));const tone=.86+hash(q.id,5,2)*.24,warm=(hash(q.id,9,2)-.5)*.07;const gap=ss(0,.0016,q.e);return {c:[w.c[0]*(tone+warm)*mix(.35,1,gap),w.c[1]*tone*mix(.35,1,gap),w.c[2]*(tone-warm)*mix(.35,1,gap)],h:w.h*.25+gap*1.4}};
  await save('oak',1024,1024,(u,v)=>at(u,v).c,80);await normal('oak_n',1024,1024,(u,v)=>at(u,v).h,1.5,80)},
 async ash(){await save('ash',512,1024,(u,v)=>wood(u,v,37,hex(0xd6bb94),hex(0xc4a378),hex(0xa9845a)).c,80)},
 async walnut(){await save('walnut',512,1024,(u,v)=>{const w=wood(u,v,71,hex(0x8a5a38),hex(0x6a4227),hex(0x47291a));return w.c},80)},
 async marble(){ // 4.8 m tile of 8 slabs (1.2 x 2.4 m), warm white with grey veining
  const slab=(u,v)=>{const a=Math.floor(u*4),b=Math.floor(v*2);return {id:a+b*4+1,fu:u*4-a,fv:v*2-b,e:Math.min(Math.min(u*4-a,1-u*4+a)/4,Math.min(v*2-b,1-v*2+b)/2)}};
  await save('marble',2048,2048,(u,v)=>{const s=slab(u,v),o=hash(s.id,2,4),x=s.fu*.5+o,y=s.fv+hash(s.id,8,4);const w1=fbm(x%1,y%1,3,3,30+s.id,3),w2=fbm(x%1,y%1,6,6,60+s.id,4),mk=ss(.42,.68,fbm(x%1,y%1,3,3,90+s.id,2));const p1=(x*1.1+y*.8+w1*1.15+w2*.12)*1.5+o,v1=Math.pow(1-Math.abs(Math.sin(p1*Math.PI)),14)*mk,p2=(x*2.1+y*1.2+w1*1.4+w2*.35)*2.1,v2=Math.pow(1-Math.abs(Math.sin(p2*Math.PI)),22)*(1-mk*.5);const halo=Math.pow(1-Math.abs(Math.sin(p1*Math.PI)),3)*mk;const cloud=(w1-.5)*.07+(w2-.5)*.05;const base=.915+cloud+(hash(s.id,5,1)-.5)*.025;const d=cl(base-v1*.20-halo*.055-v2*.07);const j=mix(.78,1,ss(.0006,.0016,s.e));return [d*j,d*.988*j,d*.968*j]},80)},
 async carpet(){ // 2 m tile, 50 cm carpet squares laid quarter-turn
  const f=(u,v)=>{const a=Math.floor(u*4),b=Math.floor(v*4),t=(a+b)&1,x=t?v:u,y=t?u:v;const rib=.5+.5*Math.sin(x*Math.PI*2*160),tuft=hash(Math.floor(x*320),Math.floor(y*260),3),lp=vn(x,y,320,260,5),st=vn(x,y,64,9,40+a+b*4);const e=Math.min(u*4-a,1-u*4+a,v*4-b,1-v*4+b);return {h:rib*.5+tuft*.6+lp*.3,c:.5+(tuft-.5)*.20+(rib-.5)*.07+(st-.5)*.16+(hash(a,b,9)-.5)*.05-(1-ss(.004,.018,e))*.07}};
  await save('carpet',1024,1024,(u,v)=>{const c=f(u,v).c;return [c,c,c]},74);await normal('carpet_n',512,512,(u,v)=>f(u,v).h,1.6,72)},
 async fabric(){const f=(u,v)=>{const n=96,x=u*n,y=v*n,a=Math.floor(x),b=Math.floor(y),ov=(a+b)&1,fx=x-a-.5,fy=y-b-.5;const h=ov?Math.cos(fx*2.4)*(1-Math.abs(fy)*.5):Math.cos(fy*2.4)*(1-Math.abs(fx)*.5);return {h:h+(hash(a,b,4)-.5)*.3,c:.5+(h-.6)*.22+(hash(a,b,7)-.5)*.16+(vn(u,v,24,24,8)-.5)*.06}};await save('fabric',512,512,(u,v)=>{const c=f(u,v).c;return [c,c,c]},74);await normal('fabric_n',512,512,(u,v)=>f(u,v).h,1.1,76)},
 async plaster(){await save('plaster',512,512,(u,v)=>{const c=.955+(fbm(u,v,6,6,3,4)-.5)*.05+(vn(u,v,180,180,5)-.5)*.025;return [c,c,c]},76)},
 async ceil(){await save('ceil',1024,1024,(u,v)=>{const a=u*4,b=v*4,fu=a-Math.floor(a),fv=b-Math.floor(b),e=Math.min(fu,1-fu,fv,1-fv);const pit=ss(.78,.9,vn(u,v,150,150,3))*.045+ss(.8,.95,vn(u,v,60,60,6))*.03;const g=ss(.008,.014,e);const c=mix(.74,.95-pit,g)+(e<.012&&e>.004?.05:0);return [c,c,c]},74)},
 async moss(){await save('moss',1024,1024,(u,v)=>{const a=fbm(u,v,10,10,4,5),b=vn(u,v,120,120,6),c=vn(u,v,46,46,9);const k=cl(a*.9+b*.35+c*.25-.35);const p=fbm(u,v,4,4,12,2);return mix3(hex(0x14270f),mix3(hex(0x5f8c3a),hex(0x3f7440),p),k)},78);await normal('moss_n',1024,1024,(u,v)=>fbm(u,v,10,10,4,5)*2+vn(u,v,120,120,6)*.7+vn(u,v,46,46,9)*.6,3.2,72)},
 async leaf(){ // 2x2 atlas: ficus sprig, long leaf, monstera, small-leaf cluster (alpha)
  const S=1024,b=Buffer.alloc(S*S*4);const c2=[hex(0x35602c),hex(0x4d7f3a),hex(0x27502a),hex(0x5d8f45)];for(let i=0;i<S*S;i++){b[i*4]=52;b[i*4+1]=88;b[i*4+2]=44}
  const leafAt=(ox,oy,x0,y0,ang,L,W,col,mode=0)=>{const ca=Math.cos(ang),sa=Math.sin(ang);for(let y=Math.max(0,y0-L*1.1|0);y<Math.min(512,y0+L*1.1);y++)for(let x=Math.max(0,x0-L*1.1|0);x<Math.min(512,x0+L*1.1);x++){const dx=x-x0,dy=y-y0,t=(dx*ca+dy*sa)/L,s=(-dx*sa+dy*ca)/W;if(t<0||t>1)continue;let w=Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.8);if(mode===1){w=Math.sin(Math.PI*Math.pow(t,.62))**.6;const k=Math.abs(s);if(k>.25&&((t*7+k*1.1)%1)<.16)continue}if(Math.abs(s)>w)continue;const i=((oy+y)*S+ox+x)*4;const mid=1-ss(0,.07,Math.abs(s)),vein=Math.pow(Math.abs(Math.sin((t*11-Math.abs(s)*2.2)*Math.PI)),18)*.12;const sh=.72+.35*(s>0?1:.72)*(1-Math.abs(s)*.25)+mid*.25-vein+(hash(x>>1,y>>1,3)-.5)*.05;b[i]=cl(col[0]*sh)*255;b[i+1]=cl(col[1]*sh)*255;b[i+2]=cl(col[2]*sh)*255;b[i+3]=255}};
  sd=5;const stem=(ox,oy,x0,y0,x1,y1)=>{for(let t=0;t<=1;t+=.002){const x=mix(x0,x1,t)|0,y=mix(y0,y1,t)|0;for(let a=-2;a<3;a++)for(let q=-2;q<3;q++){const X=ox+x+a,Y=oy+y+q;if(X<0||Y<0||X>=S||Y>=S)continue;const i=(Y*S+X)*4;b[i]=74;b[i+1]=66;b[i+2]=40;b[i+3]=255}}};
  stem(0,0,256,508,256,120);for(let k=0;k<20;k++){const y=490-k*19,sd2=k%2?1:-1;leafAt(0,0,256,y,-Math.PI/2+sd2*(.95-.02*k)+(R()-.5)*.3,120+R()*50-k*2,30+R()*10,c2[k%4])}leafAt(0,0,256,130,-Math.PI/2,120,34,c2[3]);
  leafAt(512,0,256,505,-Math.PI/2,495,62,c2[0]);
  leafAt(0,512,256,500,-Math.PI/2,470,215,c2[1],1);
  for(let q=0;q<5;q++){const a=-Math.PI/2+(q-2)*.42;const ex=256+Math.cos(a)*330,ey=500+Math.sin(a)*330;stem(512,512,256,506,ex,ey);for(let k=0;k<15;k++){const t=.15+k/15*.9;leafAt(512,512,mix(256,ex,t)|0,mix(500,ey,t)|0,a+(k%2?1:-1)*(.9)+(R()-.5)*.5,64+R()*34,20+R()*8,c2[(k+q)%4])}}
  await sharp(b,{raw:{width:S,height:S,channels:4}}).webp({quality:80,alphaQuality:90}).toFile(OUT+'leaf.webp')},
 async city(){ // Cairo-like skyline through haze, soft focus. Generic buildings only.
  const W=2048,H=640;const bl=[];sd=21;for(let L=0;L<5;L++){let x=-40;while(x<W+60){const w=18+R()*(44+L*18),h=(16+R()*(34+L*13))*(R()<.08?2.0:1);bl.push({L,x,w,h,t:R(),ws:4+R()*4,hs:5+R()*4,roof:R()});x+=w*(.75+R()*.5)}}
  const buf=Buffer.alloc(W*H*3);const sky=(v)=>mix3(hex(0x6fa8de),hex(0xe9eef0),ss(.1,.95,v));const hor=H*.50;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=sky(y/hor);const cd=fbm(x/W,y/H,5,9,4,5);const k=ss(.52,.75,cd)*.5*(1-y/hor);const q=mix3(c,[1,1,1],cl(k));const i=(y*W+x)*3;for(let a=0;a<3;a++)buf[i+a]=cl(q[a])*255}
  const tones=[0xe0cfb2,0xd6bf9f,0xeadfca,0xc4b195,0xdcd0be,0xcdb7a2];for(const B of bl){const haze=[.86,.72,.55,.36,.18][B.L],by=hor+16+B.L*34,col=mix3(hex(tones[(B.t*6)|0]).map(v=>v*(.75+B.t*.3)),hex(0xe4e6e4),haze);for(let y=Math.max(0,by-B.h|0);y<H;y++)for(let x=Math.max(0,B.x|0);x<Math.min(W,B.x+B.w);x++){const lx=x-B.x,ly=y-(by-B.h);let k=lx<B.w*.28?.86:1;const win=(lx%B.ws)>B.ws*.45&&(ly%B.hs)>B.hs*.45&&ly>6;if(win)k*=mix(.62,1,haze);const i=(y*W+x)*3;for(let a=0;a<3;a++)buf[i+a]=cl(col[a]*k)*255}}
  await sharp(buf,{raw:{width:W,height:H,channels:3}}).blur(1.6).webp({quality:78}).toFile(OUT+'city.webp')}
};
const which=process.argv[3]?process.argv[3].split(','):Object.keys(jobs);for(const j of which){await jobs[j]()}
