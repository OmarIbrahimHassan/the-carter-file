// The private case board (key B): who is linked to whom, and the five incidents, filled in as the player finds things out.
// Also the closing film and the badges. Facts shown here are the same ones the notebook already gives.
import {ROOMS,ACTIONS} from "./content.js";
import {S} from "./state.js";
import {SFX} from "./audio.js";
import {BADGES} from "./story.js";
import {$,shell,closeOv} from "./ui.js";
const has=k=>{const [i,id]=k.split(":");return S.opened[+i].has(id)||S.awarded.has(k)};
/* people: key, name, role, photo, x, y, known when */
const MEN=[["david","David Carter","Facilities Procurement","david",500,106,()=>S.read],["sara","Sara Carter","Owner, Carter Solutions","sara",770,106,()=>has("0:mon")||S.got.length>0],["m","“M.”","Intermediary","",200,106,()=>has("3:req")||has("3:vn")],["omar","Omar","NileServ, a competitor","omar",922,285,()=>has("4:invite")||has("4:tv")]];
/* strings between people: from, to, label, known when */
const ROPE=[["david","sara","Brother and sister",()=>S.linked.has("0:mon")||S.solved[0],0],["david","sara","Dinner and a gift, EGP 6,500",()=>has("1:bill")&&has("1:inv"),1],["david","m","EGP 3,000 in cash",()=>has("3:req"),0],["sara","omar","Supplies both companies",()=>has("4:invite")||has("4:tv"),0],["david","omar","The call on 2 April",()=>has("4:tv"),0]];
const name=k=>({david:"David",sara:"Sara",m:"“M.”",omar:"Omar"})[k];
const CX=[104,302,500,698,896];
export function board(o){const kn=Object.fromEntries(MEN.map(m=>[m[0],!!m[6]()])),pos=Object.fromEntries(MEN.map(m=>[m[0],[m[4],m[5]]]));let sv="",tags="";
 ROPE.forEach(([a,b,t,ok,bend],n)=>{if(!ok()||!kn[a]||!kn[b])return;let [x1,y1]=pos[a],[x2,y2]=pos[b];const dx=Math.sign(x2-x1)*46;if(dx){x1+=dx;x2-=dx;y1-=8;y2-=8}else{y1+=76;y2-=48}const k=bend?54:a==="david"&&b==="omar"?66:a==="sara"?26:-14,mx=(x1+x2)/2,my=(y1+y2)/2+k*2;sv+=`<path class="rp" pathLength="1" style="animation-delay:${.15+n*.12}s" d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}"/>`;const lx=(x1+x2)/2,ly=(y1+y2)/2+k;tags+=`<div class="rt" style="left:${lx/10}%;top:${ly/6.4}%"><i>${name(a)} and ${name(b)}: </i>${t}</div>`});
 ROOMS.forEach((r,i)=>{if(!S.solved[i])return;const x=CX[i];sv+=`<path class="rp thin" pathLength="1" style="animation-delay:${o.fin&&i===o.room?.9:.3}s" d="M500 186Q${(500+x)/2} ${380} ${x} 432"/>`});
 const left=5-S.got.length;
 shell(`<div class="cb"><div class="cbh"><div><div class="eb">Your private notes</div><h2>Case board</h2></div><p>${S.got.length===5?"The picture is complete. Take it to the Speak Up desk.":o.fin?`One more piece in place. ${left} to go.`:S.got.length?`${S.got.length} of 5 incidents understood. Lines appear as you connect people.`:"Nothing is certain yet. Lines appear as you connect people."}</p></div>
 <div class="cbw"><svg viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true">${sv}</svg>
 ${MEN.map(([k,n,r,p,x,y])=>kn[k]?`<figure class="pp" style="left:${x/10}%;top:${y/6.4}%">${p?`<img src="assets/photos/${p}.webp" alt="">`:`<span class="nop">M.</span>`}<figcaption><b>${n}</b>${r}</figcaption></figure>`:`<figure class="pp un" style="left:${x/10}%;top:${y/6.4}%"><span class="nop">?</span><figcaption>Unknown</figcaption></figure>`).join("")}${tags}
 ${ROOMS.map((r,i)=>S.solved[i]?`<div class="cc ${o.fin&&i===o.room?"new":""}" style="left:${CX[i]/10}%"><i>${r.date}</i><b>${r.card}</b><span>${r.plain}</span></div>`:`<div class="cc un" style="left:${CX[i]/10}%"><i>Door ${r.door}</i><b>${i===S.got.length&&S.read?"Looking into it":"Not opened yet"}</b></div>`).join("")}</div>
 <div class="row"><button class="primary" id="cont">${o.fin?(o.room<4?`On to Door ${o.room+2}`:"Back to the lobby"):"Back"}</button></div></div>`,o.fin?0:1);
 if(o.fin&&!o.seen){o.seen=1;setTimeout(()=>SFX.pin(),850)}}

/* ---------- badges: for pride only, they never touch the score ---------- */
export function badgesOf(T){const r=T.rooms;return {eyes:r.every(x=>x.n>=x.T),first:r.every(x=>x.first),own:r.every(x=>!x.hint),report:T.rep===20,quiz:T.wrongQ===0,people:(T.met||0)>=5}}
export function badgesHTML(T){const h=badgesOf(T),n=Object.values(h).filter(Boolean).length;return `<h3>Badges <span class="k">${n} of ${BADGES.length}, just for fun: they don't change your score</span></h3><div class="bdg">${BADGES.map(([k,t,d],i)=>`<div class="${h[k]?"on":""}" style="animation-delay:${.5+i*.12}s">${ICON[k]}<b>${t}</b><span>${d}</span></div>`).join("")}</div>`}
const ic=d=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path class="bg" d="M24 2l19 11v22L24 46 5 35V13z"/><g fill="none" stroke-width="3" stroke-linecap="square">${d}</g></svg>`;
const ICON={eyes:ic('<circle cx="22" cy="22" r="8"/><path d="M28 28l7 7"/>'),first:ic('<path d="M14 25l7 7 13-15"/>'),own:ic('<circle cx="24" cy="17" r="5"/><path d="M14 35c0-7 4-10 10-10s10 3 10 10"/>'),report:ic('<path d="M16 12h16v24H16zM20 19h8M20 25h8"/>'),quiz:ic('<path d="M24 12l3.6 7.6 8.4 1-6.200 5.700 1.700 8.300L24 30.500l-7.500 4.100 1.700-8.300L12 20.600l8.400-1z"/>'),people:ic('<path d="M12 14h24v15H25l-6 6v-6h-7z"/>')};
