// Game state, scoring, result saving and "carry on where you left off". Scoring rules are the same as version 0.5.0 (243 points, pass 146).
import {ROOMS,HINT1} from "./content.js";
export const GAME_VER="3.1.0-preview";
export const SB={url:"https://kbcjbzujvvmntdmfqueo.supabase.co",key:"sb_publishable_0N448bKoGATSUN7txYUr-g_rcBiEyhb"};
/** Results are only written from the live address. Previews and local copies run in practice mode, so test plays never mix with real results.
 *  Add the final company address here when the game moves. */
export const SAVE_HOSTS=["the-carter-file.vercel.app"];
export const SAVING=SAVE_HOSTS.includes(location.hostname);
export const TRACK={id:null,token:null,failed:0,targets:{},savedRoom:{},finished:0};
export async function sbRpc(fn,body={}){if(!SAVING)return {ok:false,practice:true};const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),8000);try{const res=await fetch(`${SB.url}/rest/v1/rpc/${fn}`,{method:"POST",headers:{apikey:SB.key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal});if(!res.ok){console.warn("[sb]",fn,res.status);return {ok:false}}const txt=await res.text();return {ok:true,data:txt?JSON.parse(txt):null}}catch(err){console.warn("[sb]",fn,err&&err.message||err);return {ok:false}}finally{clearTimeout(tm)}}

export const fresh=()=>({linked:new Set(),dlg:{},msgs:[],unread:0,msgSent:{},awarded:new Set(),bonus:{},hintUsed:{},autoHint:{},roomPts:{},roomStart:{},roomSecs:{},wrongCnt:{},quizLog:{},lost:0,inside:-1,pend:[],fly:[],trans:0,read:0,unlocked:0,score:0,wrong:{},got:[],opened:ROOMS.map(()=>new Set()),solved:{},nudged:{},tab:"profile",approved:0,capIdx:-1,mark:-1,markOk:0,tl:[],tlDone:0,repDone:0,step:"timeline",q:0,qs:0,qa:null,done:0,ov:null,pchk:{},started:0,char:"emp_a",learn:{on:0,done:{},uses:0},met:{},dv:{},fm:{},flown:0,fly1:0,fl2:0,fly2:0});
export const S=fresh();

export const roomMax=i=>Object.keys(ROOMS[i].clues).length*3+5+10+5+(ROOMS[i].links||[]).length*5;
export const MAXPTS=ROOMS.reduce((a,r,i)=>a+roomMax(i),0)+10+10+10*5,PASS=Math.round(MAXPTS*.6);
export const allFound=i=>Object.keys(ROOMS[i].clues).every(id=>S.opened[i].has(id))&&(!ROOMS[i].video||S.markOk)&&(ROOMS[i].links||[]).every(l=>S.linked.has(i+":"+l[0]));
export const nFound=i=>Object.keys(ROOMS[i].clues).filter(id=>S.opened[i].has(id)).length;
export const rankOf=s=>s>=MAXPTS*.9?"Compliance Champion":s>=MAXPTS*.75?"Risk Spotter":s>=PASS?"Risk Aware":"Keep practising";

/** Returns a promise only when there was something to send. */
export function saveRoomResult(i){if(TRACK.savedRoom[i]||!TRACK.id||!TRACK.token||TRACK.failed)return;TRACK.savedRoom[i]=1;
 return sbRpc("save_room",{p_run_id:TRACK.id,p_token:TRACK.token,p_room:i+1,p_points:Math.max(0,Math.min(100,S.roomPts[i]||0)),p_max_points:roomMax(i),p_first_try:!S.wrong[i],p_wrong_answers:Math.min(50,S.wrongCnt[i]||0),p_hint_used:!!S.hintUsed[i],p_auto_hint:!!S.autoHint[i],p_seconds:S.roomSecs[i]!=null?S.roomSecs[i]:0}).then(r=>{if(!r.ok)TRACK.savedRoom[i]=0;keep()})}

/* Progress survives a refresh, in this browser tab only (sessionStorage). The name and employee ID are never stored on the device. */
const KEY="cc-run",SETS=["linked","awarded"];
export function keep(){if(!S.started||S.trans)return;try{if(S.done&&TRACK.finished){sessionStorage.removeItem(KEY);return}const o={...S,ov:null,trans:0,pend:[],fly:[],at:Date.now()};SETS.forEach(k=>o[k]=[...S[k]]);o.opened=S.opened.map(s=>[...s]);const now=performance.now();o.roomStart={};for(const k in S.roomStart)o.roomStart[k]=now-S.roomStart[k];
  // points that were waiting to pop up are banked so a refresh never loses them
  for(const [n,,rm] of [...S.fly,...S.pend]){o.score=Math.max(0,o.score+n);if(rm!=null)o.roomPts={...o.roomPts,[rm]:(o.roomPts[rm]||0)+n}}
  sessionStorage.setItem(KEY,JSON.stringify({v:1,S:o,T:TRACK}))}catch(_){}}
export function peek(){try{const r=JSON.parse(sessionStorage.getItem(KEY)||"null");return r&&r.v===1&&r.S.read&&!r.S.done?r:null}catch(_){return null}}
export function restore(r){Object.assign(S,r.S);SETS.forEach(k=>S[k]=new Set(r.S[k]));S.opened=r.S.opened.map(a=>new Set(a));const now=performance.now();for(const k in S.roomStart)S.roomStart[k]=now-S.roomStart[k];S.pend=[];S.fly=[];S.ov=null;if(!S.quizLog[S.q])S.qa=null; // an answered question stays answered
 Object.assign(TRACK,r.T)}
export function forget(){try{sessionStorage.removeItem(KEY)}catch(_){}}
addEventListener("pagehide",keep);

/* Finished rounds stay in this browser so players can look at their results again. Numbers and dates only: no name, no employee ID. */
const RKEY="cc-results",nums=o=>Array.isArray(o)?o.map(nums):o&&typeof o==="object"?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,nums(v)])):+o||0;
export function pastResults(){try{const l=JSON.parse(localStorage.getItem(RKEY)||"[]");return Array.isArray(l)?l.filter(r=>r&&r.at&&Array.isArray(r.rooms)&&r.rooms.length===ROOMS.length).map(nums):[]}catch(_){return []}}
export function addResult(r){try{localStorage.setItem(RKEY,JSON.stringify([r,...pastResults()].slice(0,20)));return true}catch(_){return false}}
export function clearResults(){try{localStorage.removeItem(RKEY)}catch(_){}}
