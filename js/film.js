// The picture: contact shadows, a soft glow round bright things, colour per place, and a blurred background while you look closely at something.
// Runs on top of the normal rendering and switches itself off on slow computers (see the quality levels in play.js).
import * as THREE from "../vendor/three.module.js";
const VS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
let R,quad,cam,scn,rt=null,ao=null,ao2=null,mips=[],W=0,H=0,level=0;
const mat=(fs,u,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...o});
const LIN=`vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}`;
const px={value:new THREE.Vector2()},src={value:null};

/* down and up again: one chain gives both the glow and the background blur */
const DOWN=mat(`varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float first;${LIN}
vec3 s(vec2 o){vec3 c=texture2D(t,v+o*p).rgb;if(first>.5){c=lin(c);float l=max(c.r,max(c.g,c.b));c*=1.+3.*smoothstep(.93,1.02,l);c=min(c,vec3(4.));}return c;}
void main(){vec3 c=s(vec2(0.))*4.+s(vec2(-1.))+s(vec2(1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.));gl_FragColor=vec4(c/8.,1.);}`,{t:src,p:px,first:{value:0}});
const UP=mat(`varying vec2 v;uniform sampler2D t,b;uniform vec2 p;uniform float k;
void main(){vec3 c=texture2D(t,v+vec2(-2.,0.)*p).rgb+texture2D(t,v+vec2(2.,0.)*p).rgb+texture2D(t,v+vec2(0.,2.)*p).rgb+texture2D(t,v+vec2(0.,-2.)*p).rgb+2.*(texture2D(t,v+vec2(-1.,1.)*p).rgb+texture2D(t,v+vec2(1.,1.)*p).rgb+texture2D(t,v+vec2(1.,-1.)*p).rgb+texture2D(t,v+vec2(-1.,-1.)*p).rgb);
gl_FragColor=vec4(mix(texture2D(b,v).rgb,c/12.,k),1.);}`,{t:{value:null},b:{value:null},p:{value:new THREE.Vector2()},k:{value:.6}});

/* contact shadows from the depth of the picture, at half size */
const AO=mat(`varying vec2 v;uniform sampler2D d;uniform mat4 ip,pr;uniform vec2 p;
vec3 P(vec2 u){vec4 q=ip*vec4(vec3(u,texture2D(d,u).x)*2.-1.,1.);return q.xyz/q.w;}
void main(){float z=texture2D(d,v).x;if(z>.99995){gl_FragColor=vec4(1.);return;}vec3 c=P(v);
 vec3 a=P(v+vec2(p.x,0.))-c,b=c-P(v-vec2(p.x,0.)),e=P(v+vec2(0.,p.y))-c,f=c-P(v-vec2(0.,p.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(e.z)<abs(f.z)?e:f));
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,o=0.;const float N=11.;float rad=.42;float s=min(rad*pr[1][1]*.5/max(-c.z,.25),.16);
 for(float i=0.;i<N;i++){float r=(i+.6)/N,t=g+i*2.3999632;vec2 u=v+vec2(cos(t)*pr[0][0]/pr[1][1],sin(t))*s*r;vec3 w=P(u)-c;float l=length(w);o+=max(0.,dot(n,w/max(l,1e-4))-.12)*smoothstep(1.,.25,l/rad);}
 gl_FragColor=vec4(vec3(clamp(1.-o/N*2.5,0.,1.)),1.);}`,{d:{value:null},ip:{value:new THREE.Matrix4()},pr:{value:new THREE.Matrix4()},p:px});
const AOB=mat(`varying vec2 v;uniform sampler2D t,d;uniform vec2 p;uniform vec2 nf;float L(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){float c=L(texture2D(d,v).x),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 u=v+(vec2(float(x),float(y))+.5)*p;float k=1./(1.+60.*abs(L(texture2D(d,u).x)-c)/c);s+=texture2D(t,u).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{t:{value:null},d:{value:null},p:px,nf:{value:new THREE.Vector2(.06,140)}});

const G={gain:{value:new THREE.Vector3(1,1,1)},lift:{value:new THREE.Vector3()},sat:{value:1.06},con:{value:1.06},vig:{value:.34}};
const OUT=mat(`varying vec2 v;uniform sampler2D t,b1,b2,o,d;uniform vec3 gain,lift;uniform float sat,con,vig,glow,time,useAO,blur,foc,asp,warp,rush;uniform vec2 nf;${LIN}
float L(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){vec3 c=lin(texture2D(t,v).rgb);
 if(warp+rush>.0004){vec2 h=v-.5;float m=dot(h,h)*3.;vec3 q=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);for(float i=0.;i<6.;i++){float s=1.-(i+j)/6.*rush*m;vec2 u=.5+h*s,e=h*warp*m;q+=lin(vec3(texture2D(t,u-e).r,texture2D(t,u).g,texture2D(t,u+e).b));}c=q/6.;}float a=useAO>.5?texture2D(o,v).x:1.;c*=mix(1.,a,.80);
 if(blur>.01){float z=L(texture2D(d,v).x),k=smoothstep(.10,.75,abs(z-foc)/foc)*blur;vec3 q=min(texture2D(b1,v).rgb,vec3(1.15));c=mix(c,q,k);}
 vec3 g=texture2D(b2,v).rgb;c+=max(vec3(0.),g-.92)*glow;
 c=c*gain+lift;float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));
 vec3 s=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(vec3(.0031308),c));
 s=mix(s,min(s,1.)*min(s,1.)*(3.-2.*min(s,1.)),con-1.);s=mix(s,.80+.18*(1.-exp(-(s-.80)*5.5)),step(.80,s));
 vec2 q=(v-.5)*vec2(min(asp,1.5),1.);s*=1.-vig*smoothstep(.28,1.05,length(q));
 float n=fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453);s+=(n-.5)*(.016*(1.-l)+.004);
 gl_FragColor=vec4(s,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},o:{value:null},d:{value:null},...G,glow:{value:.20},time:{value:0},useAO:{value:0},blur:{value:0},foc:{value:2},asp:{value:1},warp:{value:0},rush:{value:0},nf:AOB.uniforms.nf});

/* a mood per place: warm mornings, cool rain, a dark meeting room */
const MOOD={gifts:[1.03,1,.98,.001,0,.002,1.14,1.18,.42],gifts2:[1.02,1,1,0,0,.002,1.08,1.14,.42],lobby:[1.0,1,.99,0,0,0,1.06,1.10,.26],corr:[1.01,1,.98,0,0,0,1.06,1.10,.30],r1:[1.03,1.0,.97,0,0,.002,1.06,1.12,.32],r2:[1.08,1.03,.99,.002,0,0,1.07,1.12,.34],r3:[.97,1,1.045,0,.001,.003,.96,1.12,.38],r4:[1.20,1.13,1.08,.002,0,.002,1.06,1.14,.38],dream:[1.04,.98,1.04,.001,0,.004,1.16,1.22,.50],dawn:[1.04,1,.98,0,0,.002,1.10,1.16,.40],r5:[1,.99,1.05,.001,0,.004,1.03,1.14,.42]};
/** Speed and impact: colours pull apart (warp) and the edges of the picture rush past (rush). */
export const filmFx=(w,r)=>{OUT.uniforms.warp.value=w;OUT.uniforms.rush.value=r};
const want={g:new THREE.Vector3(1,1,1),l:new THREE.Vector3(),s:1.05,c:1.08,v:.33};
/** late: 0 in the morning, 1 when it is evening outside (lobby and corridor). */
export function mood(n,late=0){const m=MOOD[n]||MOOD.lobby,e=n==="lobby"||n==="corr"?late:0;want.g.set(m[0]*(1-.10*e),m[1]*(1-.19*e),m[2]*(1-.17*e));want.l.set(m[3],m[4],m[5]);want.s=m[6];want.c=m[7];want.v=m[8]+.12*e}
const step=k=>{G.gain.value.lerp(want.g,k);G.lift.value.lerp(want.l,k);G.sat.value+=(want.s-G.sat.value)*k;G.con.value+=(want.c-G.con.value)*k;G.vig.value+=(want.v-G.vig.value)*k};

let can=true;
export function initFilm(renderer){R=renderer;const g=R.getContext();can=!!(g.getExtension("EXT_color_buffer_float")||g.getExtension("EXT_color_buffer_half_float"));cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);scn=new THREE.Scene();quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),OUT);quad.frustumCulled=false;scn.add(quad)}
const tgt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false,...o});
function drop(){for(const x of [rt,ao,ao2,...mips])if(x){if(x.depthTexture)x.depthTexture.dispose();x.dispose()}rt=ao=ao2=null;mips=[]}
/** 0: off. 1: glow, colour and background blur. 2: contact shadows as well. */
export function setFilm(l){if(!can)l=0;const s=R.getDrawingBufferSize(new THREE.Vector2());if(l===level&&s.x===W&&s.y===H)return;level=l;W=s.x;H=s.y;drop();if(!l)return;
 const dt=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);rt=tgt(W,H,{depthBuffer:true,samples:l>1?4:2,depthTexture:dt});
 // same output as drawing straight to the screen, so switching the effects on or off never makes the browser prepare every material again
 rt.texture.encoding=THREE.sRGBEncoding;rt.isXRRenderTarget=true;
 R.setRenderTarget(rt);const g=R.getContext(),ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;R.setRenderTarget(null);if(!ok){can=false;level=0;drop();return}let w=W/2,h=H/2;for(let i=0;i<5;i++){mips.push([tgt(w,h),tgt(w,h)]);w/=2;h/=2}mips=mips.flat();
 if(l>1){ao=tgt(W/2,H/2,{type:THREE.UnsignedByteType});ao2=tgt(W/2,H/2,{type:THREE.UnsignedByteType})}}
export const filmOn=()=>level>0;
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(scn,cam)};
/** blur 0..1 softens everything nearer or further than foc metres. */
export function renderFilm(scene,camera,dt,t,blur=0,foc=2){if(!level){R.setRenderTarget(null);R.render(scene,camera);return}
 step(1-Math.exp(-2.2*dt));const ac=R.autoClear,sh=R.shadowMap.autoUpdate;R.setRenderTarget(rt);R.render(scene,camera);R.shadowMap.autoUpdate=false;R.autoClear=false;
 const A=i=>mips[i*2],B=i=>mips[i*2+1];src.value=rt.texture;px.value.set(1/W,1/H);DOWN.uniforms.first.value=1;pass(DOWN,A(0));DOWN.uniforms.first.value=0;for(let i=1;i<5;i++){src.value=A(i-1).texture;px.value.set(1/A(i-1).width,1/A(i-1).height);pass(DOWN,A(i))}
 let up=A(4);for(let i=3;i>=0;i--){UP.uniforms.t.value=up.texture;UP.uniforms.b.value=A(i).texture;UP.uniforms.p.value.set(1/up.width,1/up.height);UP.uniforms.k.value=i?.62:.7;pass(UP,B(i));up=B(i)}
 const U=OUT.uniforms;AOB.uniforms.nf.value.set(camera.near,camera.far);if(level>1){px.value.set(1/ao.width,1/ao.height);AO.uniforms.d.value=rt.depthTexture;AO.uniforms.ip.value.copy(camera.projectionMatrixInverse);AO.uniforms.pr.value.copy(camera.projectionMatrix);pass(AO,ao);AOB.uniforms.t.value=ao.texture;AOB.uniforms.d.value=rt.depthTexture;pass(AOB,ao2);U.o.value=ao2.texture}
 U.useAO.value=level>1?1:0;U.t.value=rt.texture;U.b1.value=B(1).texture;U.b2.value=B(0).texture;U.d.value=rt.depthTexture;U.blur.value=blur;U.foc.value=Math.max(.3,foc);U.time.value=t%10;U.asp.value=W/H;pass(OUT,null);R.autoClear=ac;R.shadowMap.autoUpdate=sh}
