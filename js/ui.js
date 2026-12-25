// Everything the player reads and presses: score, objective, notebook, phone, markers, and the flow between rooms and panels.
import {ROOMS,DLG,HINT1,TLINE,ROOMMSG} from "./content.js";
import {S,SAVING,MAXPTS,PASS,allFound,nFound,saveRoomResult,keep} from "./state.js";
import {SFX} from "./audio.js";
import * as P from "./play.js";
import {dyn,redraw} from "./signs.js";
import {renderPanel} from "./panels.js";
import {learnTick,practiceSpot} from "./learn.js";
import {WHO,DAVID as MEET} from "./story.js";
import * as Dream from "./dream.js";
import * as Gifts from "./gifts.js";
export const $=s=>document.querySelector(s);
const ov=$("#ov"),ovb=$("#ovb"),B=document.body,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const COARSE=matchMedia("(pointer:coarse)").matches;

/* ---------- optional run timer for playtests: add ?timer to the address ---------- */
const TMR=/[?&]timer\b/.test(location.search)?{t0:performance.now(),sp:[]}:null,tfmt=x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,"0")}`,tnow=()=>Math.round((performance.now()-TMR.t0)/1000);
export function tmark(l){if(!TMR||TMR.sp.some(x=>x.startsWith(l+" ")))return;const v=`${l} ${tfmt(tnow())}`;TMR.sp.push(v);console.log("[timer]",v)}
if(TMR){const e=document.createElement("div");e.id="tmr";e.style.cssText="position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99;background:#000;color:#fff;font:600 13px/1.5 monospace;padding:6px 12px;pointer-events:none;max-width:92vw;white-space:pre-wrap;text-align:center";B.appendChild(e);setInterval(()=>{e.textContent=tfmt(tnow())+(TMR.sp.length?"\n"+TMR.sp.join(" · "):"")},1000)}

/* ---------- points ---------- */
export function pop(txt,sub,cls=""){const d=document.createElement("div");d.className="pop "+cls;d.innerHTML=(txt?`<b>${txt}</b>`:"")+(sub?`<span>${sub}</span>`:"");$("#pops").appendChild(d);setTimeout(()=>d.remove(),2300)}
/** The score never goes below 0, so what is recorded is what really changed: rooms, penalties and total always agree. */
export function award(n,why,rm){n>0?SFX.point():SFX.wrong();const d=Math.max(0,S.score+n)-S.score;if(n<0)S.lost-=d;S.score+=d;const ri=rm!=null?rm:(S.ov&&S.ov.room!=null?S.ov.room:S.inside);if(ri>=0&&ri<5)S.roomPts[ri]=(S.roomPts[ri]||0)+d;const c=$("#sc");c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump");pop((n>0?"+":"−")+Math.abs(n),why,n<0?"neg":"");hud()}
export function flush(){const l=S.pend;S.pend=[];l.forEach((e,k)=>{S.fly.push(e);setTimeout(()=>{S.fly.splice(S.fly.indexOf(e),1);award(...e)},150+k*500)});return l.length}
/** The first mistake in a room also costs its first-try bonus. Say so when it happens. */
export function wrongIn(i){if(!S.wrong[i]&&!S.solved[i])pop("","First-try bonus lost: 5 points","neg");S.wrong[i]=1;S.wrongCnt[i]=(S.wrongCnt[i]||0)+1}
export function markFound(i,id){S.opened[i].add(id);if(id==="talk")$("#phoneBtn").classList.remove("ring");setTimeout(()=>phoneNudge(i),50);const k=i+":"+id;if(!S.awarded.has(k)){S.awarded.add(k);S.pend.push([3,"Clue found",i]);const nb=$("#nb");nb.classList.remove("flash");void nb.offsetWidth;nb.classList.add("flash")}
 if(!S.bonus[i]&&Object.keys(ROOMS[i].clues).every(x=>S.opened[i].has(x))){S.bonus[i]=1;S.pend.push([5,"Room fully searched",i])}hud()}

/* ---------- hints ---------- */
export function useHint(i,auto=0){if(S.hintUsed[i])return 0;SFX.hint();S.hintUsed[i]=1;if(auto)S.autoHint[i]=1;hud();return 1}
export function showHint(t,head="Hint"){const h=$("#hintpop");h.innerHTML=`<div class="eb">${head}</div>${t}`;h.classList.add("on");clearTimeout(showHint.tm);showHint.tm=setTimeout(()=>h.classList.remove("on"),8000)}
$("#hintpop").onclick=()=>$("#hintpop").classList.remove("on");
$("#hints").onclick=()=>{const i=S.inside;if(i<0)return;if(!S.hintUsed[i])useHint(i);else SFX.hint();hud();showHint(HINT1[i])};

/* ---------- phone ---------- */
const DAVID=`<img src="assets/photos/david.webp" alt="">`;
export function phoneRender(){$("#pbadge").textContent=S.unread||"";$("#phoneBtn").setAttribute("aria-label",S.unread?`Your work phone, ${S.unread} new`:"Your work phone");const di=S.inside,dl=DLG[di];let conv="";
 if(dl&&S.msgSent[di]){const st=S.dlg[di]||(S.dlg[di]={step:0,log:[["d",dl[0].d]],nudge:""});const node=dl[st.step],fin=S.opened[di].has("talk");
  conv=`<div class="conv"><div class="ct">${DAVID}<span>David Carter<br><small style="font-weight:400;color:#b9bcc2">${st.typing?"typing…":"Facilities Procurement"}</small></span></div>${st.log.map(([w,t])=>`<div class="bub ${w}">${t}</div>`).join("")}${!fin&&node.o&&!st.typing?`<div class="copt" role="group" aria-label="Your reply">${node.o.map(([t],k)=>`<button data-c="${k}">${t}</button>`).join("")}</div>${st.nudge?`<div class="nudge">${st.nudge}</div>`:""}`:fin?`<div class="nudge ok">Clue found: ${ROOMS[di].clues.talk.key}</div>`:""}</div>`}
 $("#plist").innerHTML=conv+(S.msgs.length?S.msgs.map(m=>`<div class="pm2"><div class="f">${m.from}<span>${m.t}</span></div>${m.text}</div>`).join(""):`<div class="pm2" style="color:#b9bcc2">No messages yet.</div>`)}
function toast(html,ms){const t=$("#ptoast");t.innerHTML=html;t.classList.add("on");clearTimeout(toast.tm);toast.tm=setTimeout(()=>t.classList.remove("on"),ms)}
export function phoneMsg(from,text,ask){const d=new Date();S.msgs.unshift({from,text,t:d.getHours().toString().padStart(2,"0")+":"+d.getMinutes().toString().padStart(2,"0")});if(!$("#phone").classList.contains("on"))S.unread++;phoneRender();SFX.buzz();toast(`<div class="f">${from}</div>${text}${ask?`<div class="f" style="color:var(--redink);margin-top:6px">Tap to reply</div>`:""}`,5600)}
function phoneNudge(i){const r=ROOMS[i];if(!r.clues.talk||S.opened[i].has("talk")||S.nudged[i])return;if(!Object.keys(r.clues).filter(x=>x!=="talk").every(x=>S.opened[i].has(x)))return;S.nudged[i]=1;setTimeout(()=>{$("#phoneBtn").classList.add("ring");toast(`<div class="f">Last clue in this room</div><b>David is waiting for your reply.</b> Open your phone to answer him.`,9000);SFX.buzz();hud()},900)}
export function phoneToggle(on){const p=$("#phone"),v=on??!p.classList.contains("on");if(v&&(S.ov||!S.started))return;p.classList.toggle("on",v);if(v){S.unread=0;$("#ptoast").classList.remove("on");SFX.open()}phoneRender();if(v)setTimeout(()=>{const b=p.querySelector("[data-c]");b&&b.focus()},60)}
$("#phoneBtn").onclick=()=>phoneToggle();$("#phx").onclick=()=>phoneToggle(false);$("#ptoast").onclick=()=>{if(!S.ov)phoneToggle(true)};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#plist [data-c]");if(!b)return;const di=S.inside,dl=DLG[di],st=S.dlg[di];if(!dl||!st||st.typing)return;const node=dl[st.step],[t,good,nud]=node.o[+b.dataset.c];
 if(good){st.log.push(["me",t]);st.nudge="";st.step++;st.typing=1;SFX.click();setTimeout(()=>{st.typing=0;st.log.push(["d",dl[st.step].d]);SFX.ping();if(dl[st.step].end){markFound(di,"talk");flush();hud();setTimeout(afterClue,1600)}phoneRender()},1100);phoneRender()}else{st.nudge=nud;SFX.wrong();phoneRender()}});

/* ---------- voices ---------- */
let stopper=()=>{};export const stopSpeech=()=>stopper();
export function speakLines(lines,pitchOf,onLine,onDone){stopSpeech();let k=0,stop=false;const ss=window.speechSynthesis;SFX.duck(1);
 function next(){if(stop)return;if(k>=lines.length){SFX.duck(0);onDone();return}const txt=lines[k];onLine(k);let fired=false;const go=()=>{if(fired||stop)return;fired=true;k++;next()};const quiet=SFX.muted;
  try{if(ss&&window.SpeechSynthesisUtterance&&!quiet){const u=new SpeechSynthesisUtterance(txt);u.lang="en-GB";u.rate=.96;u.pitch=pitchOf(k);const v=pickVoice(pitchOf(k)>1.2);if(v)u.voice=v;u.onend=go;ss.speak(u)}}catch(_){}
  // if the browser has no voice or refuses to speak, the captions still run at reading pace
  setTimeout(go,quiet?900+txt.length*62:1700+txt.length*92)}
 next();stopper=()=>{stop=true;stopper=()=>{};SFX.duck(0);try{ss&&ss.cancel()}catch(_){}}}
function pickVoice(female){try{const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));const g=female?/female|samantha|sonia|libby|jenny|aria|zira|hazel|karen|moira|susan/i:/\bmale|daniel|ryan|guy|george|david|mark|alex|oliver|thomas/i;const m=v.filter(x=>g.test(x.name)&&(female||!/female/i.test(x.name)));return m.find(x=>/natural|neural|enhanced|premium/i.test(x.name))||m[0]||null}catch(_){return null}}

/* ---------- objective, score, notebook ---------- */
const missing=i=>Object.keys(ROOMS[i].clues).filter(x=>!S.opened[i].has(x));
function objective(){if(S.done)return "Case closed. Well done.";if(!S.read)return "Walk up to the big screen in the lobby and read the announcement.";
 const n=S.got.length;if(n===5)return "Go back to the lobby and report at the <b>Speak Up desk</b>.";
 const r=ROOMS[n];if(S.inside!==n)return `Go to <b>Door ${r.door} · ${r.place}</b>.`;const m=missing(n);
 if(m.length===1&&m[0]==="talk")return "Last clue: <b>reply to David on your phone</b>.";
 if(m.length)return `Find the evidence in <b>${r.place}</b>. ${nFound(n)} of ${Object.keys(r.clues).length} clues found.`;
 if((r.links||[]).some(l=>!S.linked.has(n+":"+l[0])))return "Two clues belong together. <b>Connect them</b> in your notebook.";
 if(r.video&&!S.markOk)return "Go back to the <b>TV</b> and mark the moment the call crosses the line.";
 return r.portal?"You have everything. Open the request on the <b>team workstation</b> and decide.":`You have everything. Open the <b>${r.boxName.toLowerCase()}</b>.`}
/** The thing the player should head for next (used by the marker on screen). */
export function target(){if(S.done||!S.started)return null;const f=q=>P.inter.find(q);if(!S.read)return f(i=>i.type==="screen");const n=S.got.length;if(S.inside>=0&&S.inside!==n)return f(i=>i.type==="exit"&&i.room===S.inside);if(n===5)return f(i=>i.type==="desk");if(S.inside<0)return f(i=>i.type==="enter"&&i.room===n);if(allFound(n))return f(i=>i.room===n&&(i.type==="box"||i.type==="term"));if(ROOMS[n].video&&!missing(n).length&&!S.markOk)return f(i=>i.room===n&&i.id==="tv");return null}
export function hud(){P.setDay(S.got.length);const f=Math.min(1,S.score/MAXPTS),pass=S.score>=PASS;$("#score").textContent=S.score;$("#pmax").textContent=MAXPTS;const a=$("#arc");a.style.width=f*100+"%";a.classList.toggle("go",pass);$("#tick").style.left=PASS/MAXPTS*100+"%";
 const pk=$("#pok");pk.className="st "+(pass?"go":"");pk.textContent=pass?"Passing":`${PASS-S.score} to pass`;const o=objective(),e=$("#obj");if(e.innerHTML!==o)e.innerHTML=o;
 $("#slots").innerHTML=ROOMS.map((r,i)=>`<div class="slot ${S.got.includes(i)?"on":""}" title="${S.got.includes(i)?r.card:"Evidence "+(i+1)}"></div>`).join("");
 const h=$("#hints"),i=S.inside,on=i>=0&&!S.solved[i];h.classList.toggle("on",on);h.textContent=on?(S.hintUsed[i]?"Show hint":"Hint"):"";$("#scanBtn").classList.toggle("on",i>=0&&!S.solved[i]);$("#snd").textContent=SFX.muted?"Sound off":"Sound on";notebook()}
$("#snd").onclick=()=>{SFX.toggle();hud()};
function timelineHTML(){const got=TLINE.filter(([k])=>{const [i,id]=k.split(":");return S.opened[+i].has(id)||S.awarded.has(k)});if(!got.length)return "";const ord=x=>(x[2]==="Apr"?100:0)+x[1];got.sort((a,b)=>ord(a)-ord(b));
 return `<div class="lb">Timeline</div><div class="tl2">${got.map((e,n)=>{const p=got[n-1];return (p&&p[0]==="1:cal"&&e[0]==="1:cal"?`<div class="gap">just 2 days apart</div>`:"")+`<div class="ev2"><b>${e[1]} ${e[2]}</b> ${e[3]}</div>`}).join("")}</div>`}
export function notebook(){const nb=$("#nb"),i=S.inside;$("#nbc").onclick=e=>{e.stopPropagation();openOv({k:"case"})};if(!S.read||S.ov&&S.ov.k==="closed"){nb.style.display="none";return}nb.style.display="flex";$("#nbt2").innerHTML=timelineHTML();
 $("#nbe").innerHTML=`<div class="lb">Evidence collected</div>${S.got.length?`<ol>${S.got.map((k,n)=>`<li><b>${n+1}. ${ROOMS[k].card}</b>${ROOMS[k].plain}<em>${ROOMS[k].date} · ${ROOMS[k].place}</em></li>`).join("")}</ol>`:`<div class="none">Nothing yet. Evidence you collect will appear here.</div>`}`;
 ["#nbr","#nbl","#nbf"].forEach(q=>$(q).style.display=i<0?"none":"");if(i<0){$("#nbt").textContent="Notebook";return}
 const r=ROOMS[i],op=S.opened[i];$("#nbt").textContent=`Notebook · ${nFound(i)} of ${Object.keys(r.clues).length} clues`;$("#nbq").textContent=r.note;
 $("#nbl").innerHTML=r.deduce.map(([need,t])=>need.every(n=>op.has(n))?`<li class="on">${t}</li>`:`<li class="off">${need.includes("talk")?"Reply to David on your phone.":need.some(n=>op.has(n))?"Something connects here… keep looking.":"…"}</li>`).join("")+`<li class="${S.solved[i]?"on":"off"}">${S.solved[i]?"Evidence collected: "+r.card:!allFound(i)?"Find every clue to unlock the evidence.":r.portal?"Decide: help push it through, or escalate.":"Everything found. Open: "+r.boxName+"."}</li>`+
  (r.links||[]).map(l=>S.linked.has(i+":"+l[0])?`<li class="on">${l[2]}</li>`:(op.has(l[0])&&op.has(l[1]))?`<li class="off"><button id="nbLink">Connect the evidence</button></li>`:`<li class="off">Two clues in this room connect. Find them both.</li>`).join("");
 const nl=$("#nbLink");if(nl)nl.onclick=e=>{e.stopPropagation();openOv({k:"board",room:i})};
 $("#nbf").innerHTML=`<div>Clues found: <b>${nFound(i)} of ${Object.keys(r.clues).length}</b></div>${S.hintUsed[i]?`<div class="h">${HINT1[i]}</div>`:S.solved[i]?"":`<button id="nbHint">Use a hint</button>`}`;const hb=$("#nbHint");if(hb)hb.onclick=e=>{e.stopPropagation();useHint(i)}}
export function nbToggle(on){const nb=$("#nb"),v=on??!nb.classList.contains("open");if(nb.style.display==="none")return;nb.classList.toggle("open",v);$("#nbh").setAttribute("aria-expanded",v);v?SFX.paper():SFX.close()}
$("#nbh").onclick=()=>nbToggle();

/* ---------- panels ---------- */
const LAY={start:"start",resume:"start",screen:"side",termlocked:"side",clue:"side",box:"side",video:"side",reveal:"mid",reset:"mid",menu:"mid",board:"wide",case:"wide board2",talk:"talk",portal:"wide",desk:"wide",closed:"wide",guide:"wide",scores:"mid",result:"wide"};
const layOf=o=>o.k==="desk"&&S.got.length<5?"side":o.k==="clue"&&o.c.mode==="diff"&&innerWidth>1100?"side big":LAY[o.k]||"mid";
const findIt=o=>P.inter.find(i=>o.k==="screen"?i.type==="screen":o.k==="desk"?i.type==="desk":o.k==="box"?i.type==="box"&&i.room===o.room:o.k==="termlocked"?i.type==="term"&&i.room===o.room:o.k==="video"?i.id==="tv"&&i.room===o.room:o.k==="clue"&&i.id===o.id&&i.room===o.room);
let lastFocus=null;
export function openOv(o){P.clearKeys();if(!S.ov)lastFocus=document.activeElement;phoneToggle(false);nbToggle(false);$("#prompt").classList.remove("on");S.ov=o;const L=layOf(o);ov.className="on "+L;B.classList.toggle("panel",/side/.test(L));B.classList.toggle("modal",!/side|talk/.test(L));B.classList.toggle("talking",L==="talk");
 if(/side/.test(L)){const it=findIt(o);if(it){P.focusOn(it,innerWidth<760?0:ovb.offsetWidth||Math.min(560,innerWidth*.46))}}else if(o.k==="talk")P.talkTo(o.p);else P.unfocus();
 renderOv(1);o.k==="talk"?SFX.ui():SFX.open()}
export function renderOv(first){const o=S.ov;if(!o)return;const y=ovb.scrollTop,key=document.activeElement&&ovb.contains(document.activeElement)&&actKey(document.activeElement);renderPanel(o);if(first){ovb.scrollTop=0;if(o.k!=="start")setTimeout(()=>S.ov===o&&ovb.focus({preventScroll:true}),30)}else{ovb.scrollTop=y;if(key){const e=ovb.querySelector(key);if(e&&!e.disabled)e.focus({preventScroll:true});else ovb.focus({preventScroll:true})}}}
const actKey=e=>e.id?"#"+e.id:[...e.attributes].filter(a=>/^data-/.test(a.name)).map(a=>`[${a.name}="${a.value}"]`)[0]||null;
export function shell(inner,close=1){ovb.innerHTML=(close?`<button id="ovx">Close${COARSE?"":"<kbd>Esc</kbd>"}</button>`:"")+inner;const h=ovb.querySelector("h2");if(h){h.id="ovt";ovb.setAttribute("aria-labelledby","ovt")}const x=$("#ovx");if(x)x.onclick=()=>closeOv()}
export function hideOv(){S.ov=null;ov.className="";B.classList.remove("panel","modal","talking");P.unfocus();if(lastFocus&&lastFocus.isConnected&&lastFocus!==B&&lastFocus.blur)lastFocus.blur();ovb.innerHTML=""}
export function closeOv(){const was=S.ov;if(!was||was.first||["closed","start","resume"].includes(was.k))return;stopSpeech();if(was.back){openOv(was.back);return}if(was.k==="talk"){P.talkEnd();hideOv();hud();if(was.done)was.done();keep();return}SFX.close();hideOv();hud();const n=flush();
 if(was.k==="reveal"){setTimeout(()=>{saveRoomResult(was.room);keep()},n?250+(n-1)*500:50);if(WORLD[was.room]&&!WORLD[was.room].seen())inside(was.room);else openOv({k:"case",fin:1,room:was.room})}
 else if(was.k==="case"){if(was.fin)exitRoom(was.room)}
 else if(!["board","menu","guide","scores","result"].includes(was.k))afterClue();if(was.then)was.then();keep()}
/** Rooms that open into another world once they are solved: how to get in, and whether the player has been there. */
const WORLD={0:{go:()=>Dream.breakthrough(),prep:()=>Dream.prepare(),seen:()=>S.flown,done:()=>{S.flown=1}},1:{go:()=>Gifts.run(),prep:()=>Gifts.prepare(),seen:()=>S.fl2,done:()=>{S.fl2=1}}};
async function visit(i){try{await WORLD[i].go()}catch(e){console.error("[dream]",e);Dream.abort()}WORLD[i].done()}
/** The room is solved: it opens up, the player goes through its world, then the case board opens. */
async function inside(i){keep();S.trans=1;P.clearKeys();$("#prompt").classList.remove("on");await wait(1300);await visit(i);S.trans=0;SFX.amb(S.inside);keep();if(!S.ov)openOv({k:"case",fin:1,room:i})}
/** From the menu, as often as they like. */
export async function flyAgain(n=0){const p=P.heroPos().clone(),i=S.inside,y=P.hero.root.rotation.y;hideOv();S.trans=1;P.clearKeys();SFX.whoosh();$("#fadeT").innerHTML="";$("#fade").classList.add("on");await wait(460);await P.ready("r"+(n+1));await WORLD[n].prep();setTimeout(()=>$("#fade").classList.remove("on"),300);await visit(n);S.inside=i;P.place(p.x,p.z,y);S.trans=0;SFX.amb(i);hud();keep()}
/** When every clue is found but two still belong together, offer the board. */
function afterClue(){const i=S.inside;if(i<0||S.solved[i])return;const r=ROOMS[i];if((r.links||[]).some(l=>!S.linked.has(i+":"+l[0]))&&!missing(i).length&&(!r.video||S.markOk))setTimeout(()=>{if(!S.ov&&S.inside===i)openOv({k:"board",room:i})},900)}
ov.addEventListener("click",e=>{if(e.target===ov)closeOv()});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#ovb button"))SFX.click()},true);
ovb.addEventListener("keydown",e=>{if(e.key!=="Tab"||!ov.classList.contains("on"))return;const f=[...ovb.querySelectorAll("button,input,select,[tabindex='0']")].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===ovb)){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}});

/* ---------- moving between places ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function fadeTo(title,sub,fn){S.trans=1;P.clearKeys();$("#prompt").classList.remove("on");SFX.whoosh();$("#fadeT").innerHTML=title+(sub?`<small>${sub}</small>`:"");$("#fade").classList.add("on");await wait(460);await fn();SFX.amb(S.inside);await wait(420);$("#fade").classList.remove("on");S.trans=0;keep()}
export function openDoor(n){dyn["open"+n]=true;redraw("sign"+n);S.unlocked=Math.max(S.unlocked,n)}
export function enterRoom(i,quiet){const r=ROOMS[i];SFX.door();return fadeTo(`Door ${r.door} · ${r.place}`,r.date,async()=>{const Z=await P.ready("r"+(i+1));if(WORLD[i]&&!WORLD[i].seen())await WORLD[i].prep().catch(e=>console.warn("[dream]",e));S.inside=i;P.spawnIn(i);hud();if(!S.roomStart[i])S.roomStart[i]=performance.now();const first=!S.msgSent[i]&&!quiet;S.msgSent[i]=1;if(i<4)setTimeout(()=>P.ready("r"+(i+2)).catch(()=>{}),4000);
  if(first){tmark("In R"+(i+1));B.classList.add("cine");const t=$("#title3");t.innerHTML=`<div class="eb">${r.date}</div><h1>${r.place}</h1><p>${r.note}</p>`;const tm=setTimeout(()=>t.classList.add("on"),700);P.roomShot(i,()=>{clearTimeout(tm);t.classList.remove("on");B.classList.remove("cine");setTimeout(()=>{phoneMsg(...ROOMMSG[i],!!DLG[i])},900);hud()})}else phoneRender()})}
export function exitRoom(i){const r=ROOMS[i],done=S.solved[i],last=done&&i===4&&S.got.length===5;const next=S.got.length<5?ROOMS[S.got.length]:null;return fadeTo(last?"Back to the lobby":done&&next?`On to Door ${next.door}`:"Corridor",last?"Report what you found at the Speak Up desk":done&&next?next.place:"",async()=>{S.inside=-1;if(done){dyn["open"+(i+1)]="done";redraw("sign"+(i+1))}if(last)P.place(13.2,5,-Math.PI/2);else P.spawnOut(i,done?1:0);hud();phoneRender()}).then(()=>{if(done&&i<4&&!S.dv[i])davidStops(i)})}
/** David is waiting in the corridor. The player stands still for the two seconds it takes him to walk up. */
function davidStops(i){S.dv[i]=1;S.trans=1;P.clearKeys();let over=0;const go=p=>{if(over)return;over=1;S.trans=0;if(p&&!S.ov)openOv({k:"talk",p,who:"david",line:MEET[i],done:P.davidWalksOn});else if(p)P.davidWalksOn();keep()};P.meetDavid(go);setTimeout(()=>go(null),6000)}

/* ---------- using things ---------- */
function label(it){const g=t=>`<span>${t}</span>`;if(it.type==="clue"){const s=S.opened[it.room].has(it.id);return g(`${s?"Look again:":"Examine:"} ${it.clue.obj}`)}
 if(it.type==="box")return g(S.solved[it.room]?ROOMS[it.room].boxName+" (open)":"Try to open: "+ROOMS[it.room].boxName);if(it.type==="term")return g(S.solved[it.room]?"Team workstation (done)":allFound(it.room)?"Open the onboarding request":"Team workstation (find the other evidence first)");
 if(it.type==="talk")return g("Talk to "+WHO[it.who][0]);if(it.type==="screen")return g(S.done?"See your results":S.read?"Read the announcement again":"Read the announcement");if(it.type==="enter")return it.room<S.unlocked?g(`Enter Door ${it.room+1} · ${ROOMS[it.room].place}`):g(`Door ${it.room+1} is locked. ${it.room?"Solve Door "+it.room+" to unlock it.":"Read the lobby screen first."}`);if(it.type==="exit")return g("Leave the room");return g("Speak Up desk")}
export function use(it=P.near){if(P.inShot()){P.endShot();return}if(!it||S.trans||S.ov||!S.started)return;const i=it.room;S.learn.uses++;
 if(it.type==="clue"){const c=it.clue;it.id==="tv"?SFX.click():SFX.paper();if(it.id==="tv")return openOv({k:"video",room:i});if(!c.mode)markFound(i,it.id);openOv({k:"clue",room:i,c,id:it.id,pg:0,pick:null,heard:[]})}
 else if(it.type==="talk")openOv({k:"talk",p:it.person,who:it.who})
 else if(it.type==="term"){SFX.click();openOv(allFound(i)||S.solved[i]?{k:"portal",room:i}:{k:"termlocked",room:i})}
 else if(it.type==="enter"){if(i<S.unlocked)enterRoom(i);else SFX.wrong()}else if(it.type==="exit")exitRoom(i);else if(it.type==="box")openOv({k:"box",room:i});else if(it.type==="screen")openOv({k:S.done?"closed":"screen"});else if(!S.done)openOv({k:"desk"})}
$("#prompt").onclick=()=>use();$("#act").onclick=()=>use();$("#scanBtn").onclick=()=>scan();$("#menuBtn").onclick=()=>openOv({k:"menu"});$("#helpBtn").onclick=()=>openGuide();
export const openGuide=back=>openOv({k:"guide",pg:0,back});
export function scan(){if(S.ov||S.trans)return;SFX.ui&&SFX.ui();P.startScan()}
function key(k,e){const typing=e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
 if(S.ov){if(k==="escape"){e.preventDefault();closeOv()}else if(S.ov.k==="talk"&&/^[1-9]$/.test(k)&&!e.repeat){const b=ovb.querySelectorAll("[data-t]")[k-1];b&&b.click()}return true}if(typing)return true;if(!S.started||S.trans)return true;
 if(k==="escape"){if(P.inShot())P.endShot();else if($("#phone").classList.contains("on"))phoneToggle(false);else if($("#nb").classList.contains("open"))nbToggle(false);else openOv({k:"menu"});return true}
 if(e.repeat)return false;if(k==="n"){nbToggle();return true}if(k==="p"){phoneToggle();return true}if(k==="f"){scan();return true}if(k==="b"&&S.read){openOv({k:"case"});return true}if(k==="h"){openGuide();return true}return false}
const spot=it=>it.type==="talk"?P.headOf(it.person):it.c||(it.c=P.centerOf(it));
/** Click or tap: an object is walked to and opened, the floor is walked to. */
function tap(e){let b=null,bd=70;for(const it of P.inter){if(!P.vis(it))continue;const c=spot(it);if(!c)continue;const s=P.project(c.x,c.y,c.z);if(s.back)continue;const d=Math.hypot(s.x-e.clientX,s.y-e.clientY),h=P.heroPos();if(d<bd&&Math.hypot(h.x-it.x,h.z-it.z)<14){bd=d;b=it}}if(!S.started||S.trans||P.inShot())return;const h=P.heroPos();if(b){if(Math.hypot(h.x-b.x,h.z-b.z)<1.5||!P.walkTo(b.x,b.z,()=>use(b)))use(b);return}const f=P.floorAt(e.clientX,e.clientY);if(f)P.walkTo(f.x,f.z)}

/* ---------- every frame ---------- */
const mks=new Map();function mark(it,cls,txt,c,edge){let e=mks.get(it);if(!e){e=document.createElement("div");e.className="mk";e.innerHTML="<i></i><span></span>";$("#marks").appendChild(e);mks.set(it,e)}const s=P.project(c.x,c.y,c.z);let x=s.x,y=s.y;const w=innerWidth,h=innerHeight;if(e.txt!==txt){e.txt=txt;e.lastChild.textContent=txt;e.w=e.offsetWidth/2+16}const m=edge?e.w:30,hi=x<400&&w>760?176:x>w-280?190:70,out=s.back||x<m||x>w-m||y<(edge?hi:70)||y>h-90;if(out&&!edge){e.style.opacity=0;return}
 if(out){if(s.back){x=w-x;y=h*.6}if(s.back&&x>m&&x<w-m)x=x<w/2?m:w-m;x=clamp(x,m,w-m);y=clamp(y,x<400||x>w-280?204:130,h-150)}const cn="mk "+cls;if(e.className!==cn)e.className=cn;e.style.opacity=1;e.style.transform=`translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.on=1}
let pk="";const v={x:0,y:0,z:0};
function markers(){for(const e of mks.values())e.on=0;if(S.started&&!S.ov&&!S.trans&&!P.inShot()){const sp=practiceSpot(),T=sp?null:target(),h=P.heroPos();if(sp&&sp.x!=null){v.x=sp.x;v.y=.5;v.z=sp.z;mark(sp,"go",COARSE?"Tap here":"Click here",v,1)}for(const it of P.inter){if(!P.vis(it))continue;if(it.type==="talk"){const d=Math.hypot(h.x-it.x,h.z-it.z);if(it!==P.near&&d<6&&!S.met[it.who]&&!practiceSpot()){const q=P.headOf(it.person);q.y+=.3;mark(it,"say",d<3.4?WHO[it.who][0]:"",q,0)}continue}const c=it.c||(it.c=P.centerOf(it));if(!c)continue;const d=Math.hypot(h.x-it.x,h.z-it.z);
   if(it===T){if(d>1.4||it.type==="enter"){v.x=c.x;v.z=c.z;v.y=it.type==="enter"?2.45:it.type==="screen"?3.4:Math.max(c.y+.45,1.25);const nm=it.type==="enter"?"Door "+(it.room+1):it.type==="desk"?"Speak Up desk":it.type==="screen"?"Announcement":it.type==="exit"?"Leave the room":it.type==="box"?"Evidence box":it.type==="term"?"Workstation":it.clue.obj;mark(it,"go",d>3?`${nm} · ${Math.round(d)} m`:nm,v,1)}}
   else if(it.type==="clue"&&it!==P.near){const f=S.opened[it.room].has(it.id);if(P.scan>0||(!f&&d<3.4))mark(it,f?"done":"",P.scan>0?(f?"Seen":it.clue.obj):"",c,0)}
   else if(P.scan>0&&(it.type==="box"||it.type==="term"))mark(it,"",it.type==="box"?"Evidence box":"Team workstation",c,0)}}
 for(const e of mks.values())if(!e.on)e.style.opacity=0}
let far=0;function tick(dt,t){const n=!S.ov&&!S.trans&&S.started&&!P.inShot()?P.near:null;const lb=n?(n.type==="enter"&&n.room>=S.unlocked?"L":"")+label(n):"";if(lb!==pk){pk=lb;const p=$("#prompt");if(n){const lock=n.type==="enter"&&n.room>=S.unlocked;p.innerHTML=(lock?"":"<kbd>E</kbd>")+label(n)+(lock||S.learn.uses>3?"":"<small>or click here</small>");p.classList.remove("on");void p.offsetWidth;p.classList.add("on");if(n.type==="screen")far=1}else p.classList.remove("on");$("#act").classList.toggle("on",!!n)}
 if(S.started)learnTick(dt);Dream.tick(dt);markers();if(!S.started||S.ov||S.trans)return;
 // walking into an unlocked door goes through it
 if(S.inside<0){const i=S.got.length;if(i<5&&i<S.unlocked&&P.hero.speed>.4){const [x,z]=ROOMS[i].L(0,-.42),h=P.heroPos();if(Math.hypot(h.x-x,h.z-z)<.42)enterRoom(i)}}
 const ri=S.inside;if(ri>=0&&!S.solved[ri]&&!S.hintUsed[ri]){const tg=TRACK.targets[ri],t0=S.roomStart[ri];if(tg>0&&t0&&(performance.now()-t0)/1000>=tg){useHint(ri,1);showHint(HINT1[ri],"Taking a while? Here's a hint")}}}
import {TRACK} from "./state.js";
export function bind(){P.bindInput({key,use:()=>use(),tap});P.ui.cut=()=>{};P.ui.lost=()=>openOv({k:"lost"});P.startLoop(tick)}
/** The photo that breaks the case open. */
export function drama(img,cap,after){const d=$("#drama");d.innerHTML=`<div class="tag">Evidence found</div><div class="fr"><img src="${img}" alt=""><div class="cap2">${cap}</div></div>`;d.classList.add("on");SFX.stinger();let done=0;const end=()=>{if(done)return;done=1;d.classList.remove("on");d.innerHTML="";after&&after()};setTimeout(end,3800);d.onclick=()=>setTimeout(end,50)}
export function solve(i){S.solved[i]=1;tmark("Box R"+(i+1));if(S.roomSecs[i]==null)S.roomSecs[i]=S.roomStart[i]?Math.max(0,Math.min(86400,Math.round((performance.now()-S.roomStart[i])/1000))):0;if(!S.got.includes(i))S.got.push(i);if(i<4)openDoor(i+2);S.pend.push([10,"Evidence collected",i]);if(!S.wrong[i])S.pend.push([5,"First-try bonus",i]);SFX.unlock();openOv({k:"reveal",room:i})}
export function bad(m){const e=$("#msg");if(e){e.className="msg bad";e.textContent=m}if(S.ov&&S.ov.room!=null)wrongIn(S.ov.room);award(-3,"Wrong answer")}
export const practice=!SAVING;
