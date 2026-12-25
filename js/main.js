// Start-up: load the lobby, show the title screen over the real office, then hand over to the player.
import * as P from "./play.js";
import {ROOMS} from "./content.js";
import {S,peek,restore,forget,keep,saveRoomResult} from "./state.js";
import {$,bind,openOv,hideOv,hud,phoneRender,tmark} from "./ui.js";
import {setText} from "./panels.js";
import {dyn,redrawAll} from "./signs.js";
import {SFX} from "./audio.js";
import {tickCall} from "./call.js";
import * as Dream from "./dream.js";
import {flyAgain,practice} from "./ui.js";
const B=document.body,V=(x,y,z)=>new P.THREE.Vector3(x,y,z);
try{if(localStorage.getItem("cc-text")==="1")setText(1)}catch(_){}
const bar=(f,t)=>{$("#loadB").style.width=Math.round(f*100)+"%";if(t)$("#loadT").textContent=t};
const title=()=>P.playShot([[V(7.6,2.5,11.4),V(-1,1.7,-3),V(4.2,2.1,12.6),V(-1.4,1.6,-4),16,46],[V(-8.6,1.9,2.4),V(2,1.5,-4),V(-7.4,2.2,6.2),V(2.4,1.5,-4),15,42],[V(5.9,1.75,-1.2),V(2.2,1.45,-4.2),V(5.2,1.7,.6),V(1.9,1.4,-4.4),13,40]],{skip:false,loop:true});

async function boot(){
 if(!P.initGL()){$("#load").innerHTML=`<div class="nogl"><h2>This device can't show the 3D office</h2><p>Case Closed needs WebGL 2. Open it in an up-to-date Chrome, Edge, Safari or Firefox, and check that hardware acceleration is switched on in the browser settings.</p></div>`;return}
 // The form is there straight away; the office finishes opening behind it.
 const run=peek();if(run)S.char=run.S.char||"emp_a";B.classList.remove("boot");B.classList.add("title");$("#load").classList.add("behind");hud();
 if(run)openOv({k:"resume",n:run.S.got.length,score:run.S.score,go:()=>resume(run),fresh:()=>{forget();openOv(start())}});else openOv(start());
 let n=0;const tick=()=>bar(.08+.9*(++n)/6);const fonts=document.fonts?Promise.all(["400 20px 'IBM Plex Sans'","600 20px 'IBM Plex Sans'","600 20px Caveat"].map(f=>document.fonts.load(f).catch(()=>{}))):0;
 office=(async()=>{const jobs=[P.loadPack("anim_m"),P.loadPack("anim_f"),P.setHero(S.char),fonts];jobs.forEach(j=>Promise.resolve(j).then(tick));await fonts;await Promise.all([...jobs,P.ready("lobby").then(tick),P.ready("corr").then(tick)]);
  P.buildInter();bind();P.setLive(tickCall);phoneRender();if(!S.started){title();setTimeout(()=>{if(!S.started)Dream.warm()},1200)}$("#load").classList.add("off");setTimeout(()=>$("#load").remove(),900);window.__ready=1})();await office}
let office=null;
const start=()=>({k:"start",pick:m=>P.loadModel(m),go:begin});

async function begin(){await office;await P.setHero(S.char);hideOv();S.started=1;B.classList.remove("title");B.classList.add("cine");P.place(0,1.9,Math.PI);P.endShot();tmark("Start");
 S.trans=1;try{await Dream.opening()}catch(e){console.error("[dream]",e);P.take(null)}S.trans=0;P.ready("r1").catch(()=>{});
 if(practice&&/[?&]flight\b/.test(location.search)){S.flown=1;await flyAgain(0)}
 if(practice&&/[?&]gifts\b/.test(location.search)){S.fl2=1;await flyAgain(1)}

 P.playShot([[V(3.6,1.7,-1.0),V(3.0,1.45,-3.8),V(2.0,1.65,-.6),V(2.7,1.45,-3.8),3.2,40],[V(-2.4,2.6,7.2),V(0,1.6,-6),V(-.6,1.95,4.9),V(0,1.6,-6),2.8,48]],{done(){B.classList.remove("cine");hud();keep()}});hud()}

async function resume(r){$("#rgo").disabled=true;$("#rgo").textContent="Opening the office…";await office;restore(r);ROOMS.forEach((_,i)=>{if(S.solved[i])saveRoomResult(i)});await P.setHero(S.char);for(let i=1;i<=S.unlocked;i++)dyn["open"+i]=S.solved[i-1]?"done":true;if(S.read){const n=S.got.length;dyn.lobbyNote=n<5?`Door ${n+1} · ${ROOMS[n].place} is open`:"Report at the Speak Up desk";P.davidGone()}redrawAll();P.setDay(S.got.length,1);
 const at=S.inside;if(at>=0){await P.ready("r"+(at+1))}else S.inside=-1;hideOv();S.started=1;B.classList.remove("title");P.endShot();if(at>=0){P.spawnIn(at);SFX.amb(at)}else if(S.got.length>=5)P.place(13.2,5,-Math.PI/2);else if(S.got.length||S.unlocked)P.place(12.2,5,Math.PI/2);else P.place(0,1.9,Math.PI);hud();phoneRender();if(S.unlocked&&S.got.length<5)P.ready("r"+(S.got.length+1)).catch(()=>{})}

boot().catch(e=>{console.error(e);const m="The office could not load. Check your connection and reload the page.";const l=$("#loadT"),s=$("#startMsg");if(l)l.textContent=m;if(s)s.textContent=m});
