// Teaching people who don't play games: the picture guide (before the start and behind the Help button) and the short practice,
// where each step waits until the player has really done it.
import {ROOMS} from "./content.js";
import {S,MAXPTS,PASS} from "./state.js";
import {SFX} from "./audio.js";
import * as P from "./play.js";
import {shell,renderOv,closeOv} from "./ui.js";
const $=s=>document.querySelector(s),TOUCH=matchMedia("(pointer:coarse)").matches;

/* ---------- small moving pictures ---------- */
const mouse=c=>`<svg class="ic ${c}" viewBox="0 0 64 64" aria-hidden="true"><g class="mv"><rect x="18" y="8" width="28" height="44" rx="14" fill="#fff" stroke="#000" stroke-width="2.5"/><path class="bt" d="M32 8a14 14 0 0 0-14 14v5h14z"/><path d="M18 27h28M32 8v19" stroke="#000" stroke-width="2.5" fill="none"/></g></svg>`;
const hand=c=>`<svg class="ic ${c}" viewBox="0 0 64 64" aria-hidden="true"><g class="mv"><circle class="bt" cx="32" cy="30" r="13"/><circle cx="32" cy="30" r="20" fill="none" stroke="#000" stroke-width="2.5"/></g></svg>`;
const caps=(...k)=>`<span class="caps2">${k.map(x=>`<kbd>${x}</kbd>`).join("")}</span>`;
const IC={click:()=>TOUCH?hand("tap"):mouse("tap"),drag:()=>TOUCH?hand("drag"):mouse("drag"),keys:()=>caps("W","A","S","D"),shift:()=>TOUCH?hand("drag"):caps("Shift"),use:()=>TOUCH?hand("tap"):caps("E"),sq:()=>`<span class="sq"></span>`,btn:t=>`<span class="rb">${t}</span>`};

/* ---------- the guide ---------- */
const mk=(x,y,t,go)=>`<span class="hot ${go?"go":""}" style="left:${x}%;top:${y}%"><i></i>${t?`<b>${t}</b>`:""}</span>`;
const row=(i,h,t)=>`<li><div class="gi">${i}</div><div><b>${h}</b>${t}</div></li>`;
const PAGES=()=>[
 {h:"Your job",img:"job",fx:40,hot:mk(28.5,24,"Door 1",1),body:`<p>You work in the same department as David Carter. There is a new supplier, and it's worth a closer look.</p><ol class="gn"><li>Go through <b>five doors</b>, one after another.</li><li>In each room, <b>find the clues</b> and collect one piece of evidence.</li><li>When you have all five, <b>report it</b> at the Speak Up desk in the lobby.</li></ol><p class="k">There is no time limit, and you don't need to have played a game before.</p>`},
 {h:"Moving around",img:"move",fx:50,hot:`<span class="gring" style="left:62%;top:74%"></span><span class="gcur" style="left:62%;top:74%">${TOUCH?hand("tap"):`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 12-7 .8L8.5 21z" fill="#fff" stroke="#000" stroke-width="1.6"/></svg>`}</span>`,body:`<ul class="gl">${row(IC.click(),TOUCH?"Tap the floor":"Click the floor",`You walk there. ${TOUCH?"Tap":"Click"} far away and you run.`)}${row(IC.drag(),TOUCH?"Drag with one finger":"Hold the mouse button and drag","You look around.")}${TOUCH?row(hand("drag"),"Or use the circle on the left","Push it to walk, push it to the edge to run."):row(IC.keys(),"Or use the keyboard",`W A S D to walk. Hold <b class="in">Shift</b> as well to run.`)}</ul>`},
 {h:"Finding clues",img:"clues",fx:60,hot:mk(48.4,32,"")+mk(61.7,43,"Reception delivery log"),body:`<ul class="gl">${row(IC.sq(),"Red squares are things to look at","They appear as you come closer.")}${row(IC.click(),TOUCH?"Tap one":"Click one","You walk over and open it. Read it, then close it.")}${row(`<span class="sq go"></span>`,"The pulsing one shows where to go next","It gives the name and how far it is.")}</ul>`},
 {h:"If you get stuck",body:`<ul class="gl wide">${row(IC.btn("Look around"),"Lights up everything you can inspect","Use it as often as you like.")}${row(IC.btn("Hint"),"A pointer for the room you are in","Hints don't cost points.")}${row(IC.btn("Notebook"),"What you have found, and what is missing","It fills itself in.")}${row(IC.btn("Help"),"Opens this guide again","At any time, at the top right.")}</ul><p>Wrong answers cost a few points, so read before you choose. You pass with <b>${PASS} of ${MAXPTS}</b> points, and you see your result at the end.</p>`}];
export function guide(o){const L=PAGES(),n=o.pg||0,p=L[n],last=n===L.length-1;
 shell(`<div class="guide ${p.img?"":"nopic"}">${p.img?`<div class="gpic"><div class="gin" style="--fx:-${p.fx}%"><img src="assets/photos/how_${p.img}.webp" alt="">${p.hot}</div></div>`:""}<div class="gtx"><div class="eb">How to play · ${n+1} of ${L.length}</div><h2>${p.h}</h2>${p.body}</div></div>
 <div class="row gnav">${n?`<button id="gb">Back</button>`:o.first?`<button id="gs">I've played before, skip</button>`:""}<span class="dots" aria-hidden="true">${L.map((_,k)=>`<i class="${k===n?"on":""}"></i>`).join("")}</span>${last?o.first?`<button id="gs">Start without practice</button><button class="primary" id="gp">Start with a short practice</button>`:`<button class="primary" id="cont">Close</button>`:`<button class="primary" id="gn">Next</button>`}</div>`,o.first?0:1);
 const go=d=>{o.pg=n+d;renderOv(1);const b=$("#gn")||$("#gp")||$("#cont");b&&b.focus({preventScroll:true})};if($("#gn"))$("#gn").onclick=()=>go(1);if($("#gb"))$("#gb").onclick=()=>go(-1);if($("#cont"))$("#cont").onclick=()=>closeOv();
 for(const [id,pr] of [["#gs",0],["#gp",1]]){const b=$(id);if(b)b.onclick=()=>{$("#ovb").querySelectorAll("button").forEach(x=>x.disabled=true);b.textContent="Opening the office…";o.go(pr)}}
 if(n<L.length-1&&L[n+1].img)new Image().src=`assets/photos/how_${L[n+1].img}.webp`}

/* ---------- the practice ---------- */
const SPOT={x:1.7,z:-1.3};let cur=null,okT=0,from=null,seen0=0;
const inR1=()=>S.inside===0&&!S.solved[0],D=()=>S.learn.done;
const LESSONS={
 walk:{n:1,t:"Walk",ic:IC.click,d:()=>`${TOUCH?"Tap":"Click"} the red circle on the floor.`,alt:"You can also hold <kbd>W</kbd> to walk forward.",when:()=>!S.read,on(){const h=P.heroPos();from=[h.x,h.z];P.beacon(SPOT)},ok(){const h=P.heroPos();return Math.hypot(h.x-SPOT.x,h.z-SPOT.z)<.6||Math.hypot(h.x-from[0],h.z-from[1])>3.2}},
 look:{n:2,t:"Look around",ic:IC.drag,d:()=>TOUCH?"Drag one finger sideways across the picture.":"Hold the left mouse button and drag sideways.",alt:"The left and right arrow keys do the same.",when:()=>!S.read,on(){P.used.look=0},ok:()=>P.used.look},
 run:{n:3,t:"Run",ic:IC.shift,d:()=>TOUCH?"Push the circle on the left right to its edge, or tap somewhere far away.":"Hold <kbd>Shift</kbd> and <kbd>W</kbd> together, or click somewhere far away.",when:()=>!S.read,on(){P.used.run=0},ok:()=>P.used.run>.35},
 screen:{n:4,t:"Open something",ic:IC.use,d:()=>`Go to the big screen in the lobby. ${TOUCH?"When the red button lights up, press it.":"When a white button appears, click it or press <kbd>E</kbd>."}`,when:()=>!S.read,ok:()=>S.ov&&S.ov.k==="screen"},
 door:{t:"Go to Door 1",ic:IC.sq,d:()=>`Follow the red marker to the corridor, then ${TOUCH?"tap":"click"} the door.`,when:()=>S.read&&!S.got.length&&S.inside<0,ok:()=>S.inside===0},
 clue:{t:"Find your first clue",ic:IC.sq,d:()=>`The red squares mark things to look at. ${TOUCH?"Tap":"Click"} one and you walk over to it.`,when:()=>inR1()&&!S.opened[0].size,ok(){if(P.scan<.3&&!S.ov)P.startScan();return S.opened[0].size||S.ov&&S.ov.k==="clue"}},
 book:{t:"Check your notebook",ic:()=>IC.btn("Notebook"),at:"#nbh",d:()=>"What you find is written down here. Open it to see what is still missing.",when:()=>inR1()&&S.opened[0].size,on(){seen0=S.opened[0].size},ok:()=>$("#nb").classList.contains("open")||S.opened[0].size>seen0},
 stuck:{t:"Not sure where to look?",ic:()=>IC.btn("Look around"),at:"#scanBtn",d:()=>"This button lights up everything you can inspect. The Hint button, at the top right, doesn't cost points.",when:()=>inR1()&&S.opened[0].size&&!$("#nb").classList.contains("open"),on(){seen0=S.opened[0].size},ok:()=>P.scan>0||S.hintUsed[0]||S.opened[0].size>seen0+1}};
const point=q=>{document.querySelectorAll(".point").forEach(e=>e.classList.remove("point"));if(q)$(q).classList.add("point")};
function card(k){const l=LESSONS[k];$("#coach").innerHTML=`<div class="c"><div class="ci">${l.ic()}</div><div class="ct2"><span class="cn">${l.n?`Practice · ${l.n} of 4`:"Tip"}</span><b>${l.t}</b><p>${l.d()}</p>${l.alt&&!TOUCH?`<p class="ca">${l.alt}</p>`:""}</div><button id="cskip">Skip</button></div>`;$("#cskip").onclick=()=>{SFX.click();end(k)}}
const clear=()=>{cur=null;P.beacon(null);point(null);$("#coach").innerHTML=""};
const end=k=>{D()[k]=1;clear()};
/** Where the practice wants the player to go, or 1 when the next goal should stay out of the way. */
export const practiceSpot=()=>cur==="walk"&&!okT?SPOT:cur==="walk"||cur==="look"?1:null;
/** Called every frame, also while a panel is open. */
export function learnTick(dt){if(!S.learn||!S.learn.on){if(cur)clear();return}
 if(okT>0){okT-=dt;if(okT<=0){okT=0;end(cur)}return}
 if(cur){const l=LESSONS[cur];if(l.ok()){D()[cur]=1;P.beacon(null);point(null);if(S.ov||S.trans){clear();return}SFX.ping();const c=$("#coach .c");c&&c.classList.add("ok");const n=$("#coach .cn");if(n)n.textContent="Well done";okT=1.1}else if(!l.when())end(cur);return}
 if(S.ov||S.trans||P.inShot())return;for(const k in LESSONS)if(!D()[k]&&LESSONS[k].when()){cur=k;LESSONS[k].on&&LESSONS[k].on();card(k);if(LESSONS[k].at)point(LESSONS[k].at);return}}
