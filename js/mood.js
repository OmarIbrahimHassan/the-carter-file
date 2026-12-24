// Outside and in the air: a drawn city and sky with its own weather and time of day for each chapter, rain on the glass, and dust in the light.
// Everything here is computed on the graphics card; there are no pictures to download.
import * as THREE from "../vendor/three.module.js";
const C=h=>new THREE.Color(h).convertSRGBToLinear();
/* zen: top of the sky, hor: at the horizon, haze: distance colour, bld: buildings, sun: [x,y,strength], lit: share of windows with the light on */
const SKY={
 lobby:{zen:0x5b95d6,hor:0xdfeaf2,haze:0xd3dde6,bld:0xa8a096,cl:0xffffff,cloud:.55,sun:[.72,.62,.8],sc:0xfff0d0,lit:.03,far:1},
 corr:{zen:0x6aa0d8,hor:0xeaf0f3,haze:0xdbe3e8,bld:0xada598,cl:0xffffff,cloud:.5,sun:[.3,.6,.7],sc:0xfff0d0,lit:.03,far:1},
 r1:{zen:0x7fb0de,hor:0xf6e7d2,haze:0xeadfd0,bld:0xa89a88,cl:0xfff6ea,cloud:.45,sun:[.36,.44,1],sc:0xffe2b0,lit:.05},
 r2:{zen:0x7c98c8,hor:0xffdcae,haze:0xe9c6a4,bld:0x86776f,cl:0xffe2c2,cloud:.55,sun:[.42,.34,.9],sc:0xffd08a,lit:.10},
 r3:{zen:0x76828d,hor:0xb3bcc2,haze:0xa6b0b7,bld:0x707a82,cl:0x8d979f,cloud:1,sun:[.5,.9,0],sc:0xffffff,lit:.30,rain:1},
 r4:{zen:0x5d6296,hor:0xffae78,haze:0xcf9a86,bld:0x4f4a5c,cl:0xffb596,cloud:.65,sun:[.56,.26,1.1],sc:0xffb066,lit:.30},
 dusk:{zen:0x1b2547,hor:0xc9785a,haze:0x6d5566,bld:0x2a2a3c,cl:0x7a5a6c,cloud:.7,sun:[.30,.16,.9],sc:0xff8a4a,lit:.62,far:1}};
const FS=`varying vec2 v;uniform vec3 zen,hor,haze,bld,cl,sc,sun;uniform float cloud,lit,far,rain,t,W,H,low;
float h(float n){return fract(sin(n*127.1+3.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return n2(p)*.52+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.14+n2(p*8.7)*.07;}
void main(){vec2 p=vec2(v.x*W,(v.y-.5)*H+low);float fw=max(fwidth(p.x),1e-4),e=clamp(p.y/(H*.5),0.,1.);
 vec3 c=mix(hor,zen,pow(e,.62));float q=fb(vec2(p.x*.16+t*.012,p.y*.62));c=mix(c,mix(cl,cl*.78,smoothstep(.5,.9,q)),smoothstep(1.-cloud*.62,1.05-cloud*.3,q)*smoothstep(.02,.3,e)*.9);
 vec2 sp=vec2(sun.x*W,(sun.y-.5)*H*.9);float sd=length((p-sp)*vec2(1.,1.15));c+=sc*sun.z*(.55*exp(-sd*sd*3.2)+.22*exp(-sd*.75));
 if(far>.5){float b=.18;for(float i=0.;i<3.;i++){float x=W*.62+i*1.5-i*i*.18,s=1.05-i*.26,y=b+s-abs(p.x-x)*.78;c=mix(c,mix(haze*.93,bld,.16+.10*step(p.x,x)),smoothstep(0.,fw*1.5,y-p.y)*step(0.,y-b));}}
 for(float k=0.;k<4.;k++){float w=.40+k*.24,x=p.x/w+k*17.3,i=floor(x),f=fract(x),r=h(i+k*41.),top=-.12-k*.50+r*r*(1.15+k*.10),wd=.80+.17*h(i*3.7+k);
  float st=step(.72,h(i*5.1+k*2.))*.24;float edge=.5*wd-abs(f-.5);float tp=top-st*step(.16,abs(f-.5));float m=smoothstep(0.,fw/w*1.4,edge)*smoothstep(0.,fw*1.4,tp-p.y);
  if(m>0.){float side=smoothstep(.0,fw/w*2.,f-.5+wd*.5-wd*.27);vec3 b=bld*(.62+.62*h(i*9.3+k))*mix(.66,1.,side)*(1.+.12*(h(i+.5)-.5));
   vec2 g=vec2(f*(w*15.),p.y*11.),gi=floor(g),gf=fract(g);float fade=smoothstep(.55,.14,fw*11.);float win=step(.24,gf.x)*step(gf.x,.78)*step(.3,gf.y)*step(gf.y,.8);
   float on=step(1.-lit,h2(gi+vec2(i*13.,k*7.)));b=mix(b,mix(b*.58+zen*.10,vec3(1.,.72,.36)*(.75+.5*h2(gi+3.)),on),win*fade*.9);b=mix(b,mix(b,vec3(1.,.72,.36),lit*.24),1.-fade);
   float fog=(.80-k*.21)*(1.-.12*clamp(p.y,0.,2.))+rain*.12;b=mix(b,haze,clamp(fog,0.,.94));b=mix(b,haze,.55*smoothstep(-.6,-3.2,p.y));c=mix(c,b,m);}}
 if(rain>.5){float a=0.;for(float k=0.;k<2.;k++){vec2 s=vec2(p.x*(5.+k*4.)+p.y*.35,p.y*.55+t*(3.4+k*1.6));float r=h2(floor(s)+k*9.);a+=step(.80,r)*smoothstep(.12,0.,abs(fract(s.x)-.5))*smoothstep(0.,.5,fract(s.y))*smoothstep(1.,.6,fract(s.y));}c+=a*.055;}
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`;
const T={value:0},all=[];
const unis=s=>({zen:{value:C(s.zen)},hor:{value:C(s.hor)},haze:{value:C(s.haze)},bld:{value:C(s.bld)},cl:{value:C(s.cl)},sc:{value:C(s.sc)},sun:{value:new THREE.Vector3(...s.sun)},cloud:{value:s.cloud},lit:{value:s.lit},far:{value:s.far||0},rain:{value:s.rain||0}});
export function skyMat(zone,w,h,o={}){const m=new THREE.ShaderMaterial({vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:FS,uniforms:{...unis(SKY[zone]||SKY.lobby),t:T,W:{value:w},H:{value:h},low:{value:zone[0]==="r"?.85:0}},extensions:{derivatives:true},toneMapped:false,...o});m.userData.zone=zone;all.push(m);return m}
/** Move the sky of the lobby and corridor from morning (0) to evening (1). */
export function evening(k){for(const m of all){if(m.userData.zone!=="lobby"&&m.userData.zone!=="corr")continue;const a=unis(SKY[m.userData.zone]),b=unis(SKY.dusk),u=m.uniforms;for(const n of ["zen","hor","haze","bld","cl","sc","sun"])u[n].value.copy(a[n].value).lerp(b[n].value,k);u.cloud.value=a.cloud.value+(b.cloud.value-a.cloud.value)*k;u.lit.value=a.lit.value+(b.lit.value-a.lit.value)*k}}

/* rain running down the inside of the picture */
const RAIN=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,extensions:{derivatives:true},uniforms:{t:T,s:{value:new THREE.Vector2(1,1)}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float t;uniform vec2 s;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=v*s;float a=0.,b=0.;
 for(float k=0.;k<2.;k++){vec2 g=p*vec2(15.+k*9.,3.2+k*1.4);g.y+=t*(.16+.10*h2(vec2(floor(g.x),k)))+h2(vec2(floor(g.x),k+3.))*9.;vec2 i=floor(g),f=fract(g)-.5;float r=h2(i+k*7.);if(r>.62){float x=f.x-(h2(i+2.)-.5)*.5-.06*sin(g.y*7.);float d=length(vec2(x,(f.y+.25)*1.6*4.5/(3.2+k)));float tail=smoothstep(.09,.0,abs(x))*smoothstep(-.25,.5,f.y)*step(-.25,f.y);a+=smoothstep(.15,.05,d)+tail*.28;b+=smoothstep(.10,.0,length(vec2(x+.04,(f.y+.31)*2.)))*.8;}}
 vec2 g=p*46.,i=floor(g);float r=h2(i),d=length(fract(g)-.5-(vec2(h2(i+1.),h2(i+2.))-.5)*.6);float sm=step(.80,r)*smoothstep(.20,.06,d);a+=sm*.5;b+=sm*.25;
 gl_FragColor=vec4(mix(vec3(.50,.56,.61),vec3(1.),clamp(b,0.,1.)),clamp(a*.42,0.,.7));
 #include <encodings_fragment>
}`});

/* slow bright specks that only show where they catch the light */
function motes(box,n,col,k){const p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){for(let a=0;a<3;a++)p[i*3+a]=box[0][a]+Math.random()*(box[1][a]-box[0][a]);r[i]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("r",new THREE.BufferAttribute(r,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{t:T,c:{value:C(col).multiplyScalar(k)}},vertexShader:`attribute float r;uniform float t;varying float a;void main(){vec3 p=position;p.x+=sin(t*(.10+r*.12)+r*40.)*.35;p.y+=sin(t*(.08+r*.09)+r*70.)*.22;p.z+=cos(t*(.09+r*.1)+r*20.)*.35;vec4 m=modelViewMatrix*vec4(p,1.);a=(.35+.65*pow(.5+.5*sin(t*(.5+r)+r*60.),3.))*smoothstep(.35,1.4,-m.z)*smoothstep(11.,4.,-m.z);gl_PointSize=min(9.,(5.+r*8.)/max(.6,-m.z));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*a*smoothstep(.5,.05,d),1.);}`});const o=new THREE.Points(g,m);o.frustumCulled=false;return o}

/* beams from the windows: a few leaning sheets that fade towards the floor and at grazing angles */
function beams(Z,z,o){const g=new THREE.Group();const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{t:T,c:{value:C(o.c).multiplyScalar(o.k)}},vertexShader:`varying vec2 v;varying vec3 w,n;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`varying vec2 v;varying vec3 w,n;uniform vec3 c;uniform float t;void main(){float e=smoothstep(0.,.22,v.x)*smoothstep(1.,.78,v.x)*smoothstep(0.,.45,v.y)*smoothstep(1.02,.9,v.y);vec3 d=normalize(cameraPosition-w);float f=smoothstep(.02,.5,abs(dot(d,n)))*smoothstep(.2,1.6,distance(cameraPosition,w));float s=.8+.2*sin(v.x*9.+t*.12)*sin(v.x*23.-t*.07);gl_FragColor=vec4(c*e*f*s,1.);}`});
 const s=new THREE.Vector3(...z.sun.d).normalize();const a=new THREE.Vector3(),b=new THREE.Vector3(),q=new THREE.Vector3();
 for(const p of z.glass){const n=Math.max(1,Math.round(p.w/1.35));for(let i=0;i<n;i++){if((i*7+n)%3===2)continue;const w=p.w/n*.86,x=-p.w/2+p.w*(i+.5)/n;const v=[],u=[];const pt=(dx,dy)=>new THREE.Vector3(x+dx,dy,0).applyMatrix4(p.m);
   const tl=pt(-w/2,p.h/2),tr=pt(w/2,p.h/2);const go=(P,l)=>q.copy(P).addScaledVector(s,-l).toArray();const L=Math.min(7,tl.y/Math.max(.25,s.y));v.push(...tl.toArray(),...tr.toArray(),...go(tr,L),...go(tl,L));u.push(0,1,1,1,1,0,0,0);const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(v,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));G.setIndex([0,1,2,0,2,3]);G.computeVertexNormals();g.add(new THREE.Mesh(G,m))}}
 return g}

/** Add weather and air to a finished zone. */
export function dress(Z,z){const n=Z.name,b=z.box3;const pad=(q)=>[[b[0][0]+q,.3,b[0][2]+q],[b[1][0]-q,n==="lobby"?4.6:2.7,b[1][2]-q]];const M={lobby:[260,0xfff2da,.5],corr:[110,0xfff2da,.35],r1:[130,0xffe2b8,.75],r2:[130,0xffcf94,.8],r4:[130,0xffb070,.8],r5:[40,0xbfd0ff,.3]}[n];
 const add=o=>{o.userData.air=1;Z.group.add(o);(Z.air||(Z.air=[])).push(o)};if(M)add(motes(pad(.6),...M));
 if(z.sun&&z.glass.length&&["r1","r2","r4"].includes(n))add(beams(Z,z,{r1:{c:0xffe6c0,k:.085},r2:{c:0xffc27a,k:.12},r4:{c:0xff9a50,k:.13}}[n]));
 if(n==="r3")for(const g of z.glass){const m=RAIN();m.uniforms.s.value.set(g.w,g.h);const q=new THREE.Mesh(new THREE.PlaneGeometry(g.w,g.h),m);q.applyMatrix4(g.m);q.translateZ(.012);q.renderOrder=2;add(q)}}
export function tickMood(t){T.value=t%4000}
