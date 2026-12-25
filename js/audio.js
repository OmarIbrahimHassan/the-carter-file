// Sound: every effect and all music are generated live (no audio files). Footsteps follow the character's real footfalls and the floor under them.
const store=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(_){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
export const SFX=(()=>{let ac=null,master=null,amb=null,muted=store("cc-mute","0")==="1",mvol=+store("cc-music",".55"),svol=+store("cc-sfx",".7");
 function init(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:svol;master.connect(ac.destination);startAmb()}catch(_){ac=null}}
 const now=()=>ac.currentTime;
 function tone(f,d,type="sine",v=.15,f2,delay=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=now()+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
 function noise(d,v=.1,f=800,q=.7,f2,delay=0,type="lowpass"){if(!ac)return;const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;n.buffer=b;
  const fl=ac.createBiquadFilter(),g=ac.createGain(),t=now()+delay;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(fl);fl.connect(g);g.connect(master);n.start(t);n.stop(t+d)}
 function startAmb(){const g=ac.createGain();g.gain.value=0;g.connect(master);const fl=ac.createBiquadFilter();fl.type="lowpass";fl.frequency.value=900;fl.connect(g);
  const hum=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),c=b.getChannelData(0);let l=0;for(let i=0;i<c.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;c[i]=l*3}hum.buffer=b;hum.loop=true;const hg=ac.createGain();hg.gain.value=.25;hum.connect(hg);hg.connect(g);hum.start();
  amb={g};g.gain.linearRampToValueAtTime(.05,now()+2);startMusic()}
 const m2f=m=>440*Math.pow(2,(m-69)/12),Q={m:[0,3,7],M:[0,4,7],m7:[0,3,7,10],maj7:[0,4,7,11],"7":[0,4,7,10]};
 let NB=null;const nbuf=()=>{if(!NB){NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}return NB};
 const mus={bus:null,theme:null,pending:null,step:0,next:0};
 function env(g,t,a,d,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 function osc(type,f,t,a,d,v,lp){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);let n=o;if(lp){const fl=ac.createBiquadFilter();fl.type="lowpass";fl.frequency.value=lp;o.connect(fl);n=fl}n.connect(g);g.connect(mus.bus);env(g,t,a,d,v);o.start(t);o.stop(t+a+d+.05)}
 const I={pad:(ns,t,d,v)=>ns.forEach(m=>{osc("triangle",m2f(m),t,.35,d,v,1100);osc("sine",m2f(m)*1.004,t,.4,d,v*.6)}),
  keys:(ns,t,d,v)=>ns.forEach(m=>{osc("sine",m2f(m),t,.008,d,v);osc("sine",m2f(m)*2,t,.005,d*.4,v*.18)}),
  bass:(m,t,d,v)=>osc("triangle",m2f(m),t,.01,d,v,600),pluck:(m,t,v)=>osc("triangle",m2f(m),t,.004,.28,v,2600),
  vib:(m,t,v)=>{osc("sine",m2f(m),t,.004,.9,v);osc("sine",m2f(m)*4,t,.002,.15,v*.15)},
  kick:(t,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);o.connect(g);g.connect(mus.bus);env(g,t,.003,.22,v);o.start(t);o.stop(t+.3)},
  hat:(t,v,f=7000,d=.04)=>{const n=ac.createBufferSource();n.buffer=nbuf();const fl=ac.createBiquadFilter();fl.type="highpass";fl.frequency.value=f;const g=ac.createGain();n.connect(fl);fl.connect(g);g.connect(mus.bus);env(g,t,.002,d,v);n.start(t,Math.random()*.5);n.stop(t+d+.05)},
  tick:(t,v)=>osc("square",2200,t,.001,.02,v)};
 const tones=(c,o=0)=>Q[c[1]].map(x=>c[0]+x+o);
 const THEMES={
  "-1":{bpm:92,chords:[[57,"m"],[53,"M"],[48,"M"],[55,"M"]],play(s,c,t,b){if(s===0)I.pad(tones(c),t,b*16,.018);if(s===0||s===8)I.bass(c[0]-24,t,b*6,.12);if(s%2===0){const tn=tones(c,12);I.pluck(tn[(s/2)%tn.length],t,.035)}if(s===0||s===8)I.kick(t,.18);if(s%4===2)I.hat(t,.025)}},
  0:{bpm:84,chords:[[50,"m7"],[46,"maj7"],[43,"m7"],[45,"7"]],play(s,c,t,b){if(s===0||s===6)I.keys(tones(c,12),t,b*5,.03);if(s===0||s===8)I.bass(c[0]-12,t,b*7,.12);if(s%4===2)I.hat(t,.015);if(s===12)I.vib(tones(c,24)[2],t,.025)}},
  1:{bpm:80,chords:[[55,"m7"],[51,"maj7"],[53,"7"],[50,"m7"]],play(s,c,t,b){if(s===0||s===10)I.keys(tones(c,12),t,b*6,.028);if(s===0||s===8)I.bass(c[0]-12,t,b*7,.11);if(s%4===2)I.hat(t,.012);if(s===0)I.pad(tones(c),t,b*16,.01)}},
  2:{bpm:104,chords:[[52,"m"],[48,"M"],[55,"M"],[50,"M"]],play(s,c,t,b){if(s===0)I.pad(tones(c),t,b*16,.012);const tn=tones(c,12).concat(tones(c,24));I.pluck(tn[s%tn.length],t,s%4===0?.04:.025);if(s===0||s===8)I.kick(t,.15);if(s%2===1)I.hat(t,.012);if(s===0)I.bass(c[0]-24,t,b*14,.1)}},
  3:{bpm:76,chords:[[48,"m"],[48,"m"],[44,"M"],[43,"M"]],play(s,c,t,b){if(s%4===0)I.tick(t,.035);if(s%2===0)I.bass(c[0]-24,t,b*1.4,.11);if(s===0)I.pad(tones(c),t,b*16,.016);if(s===0)I.vib(c[0]+24,t,.02)}},
  4:{bpm:90,chords:[[53,"m"],[49,"M"],[46,"m"],[48,"M"]],play(s,c,t,b){if(s%2===0)I.bass(c[0]-(s%4===0?24:12),t,b*1.5,.11);if(s===0)I.pad(tones(c),t,b*16,.016);if(s%4===0)I.pluck(tones(c,24)[2],t,.03);if(s===0)I.kick(t,.16);if(s%4===2)I.hat(t,.012)}}};
 /* inside the case: the music follows how fast and how far the player flies (energy 0 to 1) */
 let en=0;THEMES.d={bpm:124,chords:[[45,"m"],[41,"M"],[48,"M"],[43,"M"]],play(s,c,t,b){const n=tones(c),hi=tones(c,24).concat(tones(c,12)[1],tones(c,36)[0]);if(s===0){I.pad(tones(c,12),t,b*17,.014+.010*en);osc("sawtooth",m2f(c[0]-24),t,.02,b*16,.05*(.3+en),240+900*en)}
  if(en>.12&&s%4===0)I.kick(t,.30*Math.min(1,.4+en));else if(en<=.12&&(s===0||s===3))I.kick(t,.26);if(en>.2&&s%2===0)osc("sawtooth",m2f(c[0]-(s%4===0?24:12)),t,.004,b*1.5,.075,300+1500*en);if(en>.3)osc("square",m2f(hi[(s*3+(s>>2))%hi.length]),t,.003,b*1.6,.018+.014*en,1200+3600*en);
  if(en>.38&&s%4===2)I.hat(t,.05,7000,.06);if(en>.55){if(s%8===4){I.hat(t,.13,1600,.14);osc("triangle",190,t,.002,.09,.10)}if(s%2===1)I.hat(t,.018)}if(en>.72&&(s===0||s===6||s===12))[0,7,12].forEach(k=>osc("sawtooth",m2f(c[0]+24+k),t,.01,b*5,.018,2600))}};
 /* the city of gifts: a music box at a party. dk (0 to 1) bends it out of tune and lets the bass take over */
 let dk=0;THEMES.g={bpm:132,chords:[[60,"M"],[57,"m"],[65,"M"],[55,"M"]],play(s,c,t,b){const n=tones(c,12),f=m=>m2f(m)*(1-dk*.03*(1+Math.sin(t*2.3))),M=[0,2,1,2,3,2,1,2];const top=[...n,n[0]+12];
  if(s%2===0){const m=top[M[(s/2)%8]%top.length];osc("sine",f(m+12),t,.003,.5,.050-.018*dk);osc("sine",f(m+12)*3.01,t,.002,.12,.010);if(dk<.6)osc("triangle",f(m),t,.004,.18,.022)}
  if(s===0||s===8)I.bass(c[0]-24-(dk>.5?1:0),t,b*6,.12+.05*dk);if(s===4||s===12){n.forEach(m=>osc("triangle",f(m-12),t,.004,.14,.018*(1-dk*.5),1800))}
  if(en>.3&&s%4===0)I.kick(t,.24);if(en>.45&&s%4===2)I.hat(t,.045,8000,.05);if(en>.6&&s%8===4)I.hat(t,.12,1700,.13);if(en>.75&&s%2===1)I.hat(t,.016);if(dk>.35&&s===0)[0,1,6].forEach(k=>osc("sawtooth",m2f(c[0]-24+k),t,.3,b*15,.030*dk,420))}};
 let wd=null;function wind(v){if(!ac)return;if(!wd){if(!v)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf();s.loop=true;f.type="bandpass";f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start();wd={f,g}}wd.g.gain.setTargetAtTime(v*.085,now(),.12);wd.f.frequency.setTargetAtTime(300+1500*v,now(),.15)}
 function startMusic(){mus.bus=ac.createGain();mus.bus.gain.value=0;mus.bus.connect(master);mus.theme=THEMES[-1];mus.next=now()+.1;mus.bus.gain.linearRampToValueAtTime(mvol,now()+2.5);setInterval(sched,40)}
 function sched(){if(!ac||!mus.theme)return;const th=mus.theme,sp=60/th.bpm/4;if(mus.next<now()-.5)mus.next=now()+.05;
  while(mus.next<now()+.2){const bar=Math.floor(mus.step/16)%th.chords.length,s=mus.step%16;try{th.play(s,th.chords[bar],mus.next,sp)}catch(_){}const sw=th.swing?(s%2===0?1+th.swing:1-th.swing):1;mus.next+=sp*sw;mus.step++}}
 function setAmb(i){if(!mus.bus)return;const th=THEMES[i]||THEMES[-1];if(th===mus.theme)return;const t=now();mus.bus.gain.cancelScheduledValues(t);mus.bus.gain.setTargetAtTime(0,t,.15);
  setTimeout(()=>{mus.theme=th;mus.step=0;mus.next=now()+.05;mus.bus.gain.cancelScheduledValues(now());mus.bus.gain.setTargetAtTime(mvol,now(),.5)},550)}
 /* rain on the window of the onboarding office */
 let rn=null;function rain(on){if(!ac)return;if(!rn){if(!on)return;const s=ac.createBufferSource(),a=ac.createBiquadFilter(),b=ac.createBiquadFilter();rn=ac.createGain();rn.gain.value=0;s.buffer=nbuf();s.loop=true;a.type="highpass";a.frequency.value=900;b.type="lowpass";b.frequency.value=5200;s.connect(a);a.connect(b);b.connect(rn);rn.connect(master);s.start()}rn.gain.setTargetAtTime(on?.022:0,now(),.6)}
 const unlockGesture=()=>{init();if(ac&&ac.state==="suspended")ac.resume()};["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,unlockGesture,{passive:true}));
 return {
  step(floor="carpet",run=0,v=1){const j=.85+Math.random()*.3,g=(run?1.35:1)*v;if(floor==="stone"){noise(.045,.075*g*j,2100*j,1.4,700);noise(.09,.05*g,300,1,120,.008);tone(150*j,.05,"sine",.03*g,90)}else if(floor==="wood"){noise(.05,.06*g*j,900*j,1.2,320);tone(118*j,.08,"sine",.055*g,70)}else{noise(.08,.05*g*j,430*j,.8,150)}},
  type(v=1){noise(.018,.020*v*(.6+Math.random()*.6),3200+Math.random()*1800,1.2,1500)},
  ui(){tone(880,.05,"sine",.035);},open(){noise(.18,.03,900,.8,2600);tone(520,.12,"sine",.03,700)},close(){noise(.14,.025,2200,.8,700)},ping(){tone(1174,.28,"sine",.05);tone(1760,.35,"sine",.03,null,.07)},
  point(){tone(1046.5,.18,"triangle",.12);tone(1568,.22,"sine",.06,null,.06)},
  wrong(){tone(180,.28,"square",.05,110);tone(150,.3,"sawtooth",.03,95)},
  paper(){noise(.16,.07,2500,.6,900,0,"bandpass");tone(880,.25,"sine",.05,null,.05)},
  click(){tone(1400,.05,"square",.03);noise(.03,.04,4000)},
  pin(){noise(.05,.16,1800,1.2,300);tone(210,.09,"sine",.12,90);tone(1320,.3,"sine",.025,null,.05)},
  hint(){[784,988,1175].forEach((f,k)=>tone(f,.5,"sine",.07,null,k*.08))},
  unlock(){tone(260,.12,"square",.04,200);noise(.12,.06,1500);[523.3,659.3,784,1046.5].forEach((f,k)=>tone(f,.45,"triangle",.09,null,.12+k*.09));tone(2093,.8,"sine",.03,null,.5)},
  whoosh(){noise(.9,.12,200,1.2,3000);noise(.9,.05,3000,1.2,200,.4)},
  door(){noise(.25,.1,300,1,120);tone(90,.25,"sine",.12,60)},
  stinger(){if(!ac)return;const t=now();if(mus.bus){mus.bus.gain.cancelScheduledValues(t);mus.bus.gain.setTargetAtTime(0,t,.05);setTimeout(()=>{mus.bus.gain.cancelScheduledValues(now());mus.bus.gain.setTargetAtTime(mvol,now(),.8)},4200)}
   noise(1.4,.35,180,1,40);tone(55,1.6,"sine",.35,32);tone(41,2.2,"sine",.25,30,.05);
   [[146.8,"sawtooth"],[174.6,"sawtooth"],[207.7,"sawtooth"],[311.1,"square"]].forEach(([f,ty],k)=>{tone(f,2.6,ty,.045,f*.985,.18);tone(f*2,2.2,ty,.02,null,.2)});
   [0,.55,1.1,1.65].forEach((d,k)=>{tone(70,.35,"sine",.3-k*.04,40,.7+d);noise(.25,.12-k*.02,300,1,80,.7+d)});
   [1.9,2.15,2.4,2.65,2.9].forEach(d=>tone(1760,.12,"square",.02,null,d))},
  fanfare(){noise(.2,.25,200,1,80);tone(70,.35,"sine",.25,45);[392,523.3,659.3,784,1046.5].forEach((f,k)=>tone(f,.7,"triangle",.09,null,.25+k*.11))},
  amb(i){setAmb(i);rain(i===2)},
  gifts(){setAmb("g");rain(0)},dark(v){dk=Math.max(0,Math.min(1,v))},
  gift(n){const S=[0,2,4,7,9,12,14,16,19,21,24],f=440*Math.pow(2,(72+S[Math.min(n,99)%S.length]-69)/12);tone(f,.30,"triangle",.07);tone(f*2,.4,"sine",.03,null,.02);noise(.07,.05,5200,.8,2500)},
  snip(){noise(.05,.20,6500,1,2500,0,"highpass");tone(2300,.05,"square",.03,900);tone(196,.55,"triangle",.13,92,.02);tone(392,.3,"sine",.05,180,.02)},
  creak(){for(let i=0;i<7;i++)tone(120+Math.random()*60,.16,"sawtooth",.022,95+Math.random()*50,i*.19+Math.random()*.07)},
  lid(){noise(.5,.20,400,.8,2600,0,"bandpass");tone(150,.4,"sine",.22,320);[523,659,784,1047,1319].forEach((f,k)=>tone(f,.6,"triangle",.045,null,.18+k*.06))},
  whizz(){tone(1500,.6,"sine",.022,420);noise(.45,.03,2600,1.2,700,0,"bandpass")},
  dream(){setAmb("d");rain(0)},energy(v){en=v},wind(v){wind(v)},
  heart(){tone(58,.22,"sine",.5,38);tone(52,.26,"sine",.4,34,.19)},
  string(){tone(330,.9,"triangle",.05,334);tone(660,.6,"sine",.025,null,.02);tone(55,.5,"sine",.16,40)},
  chime(n){const S=[0,3,5,7,10,12,15,17,19,22,24],m=69+S[Math.min(n,99)%S.length]+(n>10?12:0),f=440*Math.pow(2,(m-69)/12);tone(f,.35,"triangle",.07);tone(f*2,.5,"sine",.035,null,.015);tone(f*3,.2,"sine",.012)},
  swish(){noise(.32,.12,500,1.1,3600,0,"bandpass")},
  glass(){noise(.5,.20,5200,.7,1600,0,"highpass");for(let i=0;i<16;i++)tone(1500+Math.random()*5200,.10+Math.random()*.4,"sine",.026*Math.random()+.006,null,.02+Math.random()*.5)},
  boom(v=1){tone(92,1.2,"sine",.5*v,26);noise(.7,.42*v,900,.8,50);noise(1.8,.10*v,220,.7,40,.08)},
  stab(){if(!ac)return;[55,110,164.8,220,261.6].forEach((f,k)=>{tone(f,1.7,"sawtooth",.05,f*.995);tone(f*1.006,1.5,"square",.014)});noise(.12,.25,2600,.7,400)},
  riser(d=2){noise(d,.0001,200);if(!ac)return;const t=now(),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf();s.loop=true;f.type="bandpass";f.Q.value=1.4;f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(5200,t+d);g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(.22,t+d);g.gain.linearRampToValueAtTime(0,t+d+.03);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+d+.05);[110,164.8,220].forEach(q=>{const o=ac.createOscillator(),h=ac.createGain();o.type="sawtooth";o.frequency.setValueAtTime(q,t);o.frequency.exponentialRampToValueAtTime(q*2.02,t+d);h.gain.setValueAtTime(.0004,t);h.gain.exponentialRampToValueAtTime(.035,t+d);h.gain.linearRampToValueAtTime(0,t+d+.03);o.connect(h);h.connect(master);o.start(t);o.stop(t+d+.05)})},
  rumble(d=3){noise(d,.30,90,.8,140);tone(38,d,"sine",.22,52)},
  suck(){if(!ac)return;const d=1.9,t=now(),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf();s.loop=true;f.type="lowpass";f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(6000,t+d);g.gain.setValueAtTime(.002,t);g.gain.exponentialRampToValueAtTime(.2,t+d);g.gain.linearRampToValueAtTime(0,t+d+.02);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+d+.05);tone(90,.25,"sine",.3,45,d);noise(.12,.2,700,1,200,d)},
  buzz(){tone(180,.09,"square",.05);tone(180,.09,"square",.05,null,.14)},
  duck(on){if(mus.bus&&ac){mus.bus.gain.cancelScheduledValues(now());mus.bus.gain.setTargetAtTime(on?.12:mvol,now(),.2)}},
  toggle(){muted=!muted;put("cc-mute",muted?"1":"0");if(master)master.gain.setTargetAtTime(muted?0:svol,now(),.05);return muted},
  get muted(){return muted},get music(){return mvol},get level(){return svol},setMusic(v){mvol=v;put("cc-music",v);if(mus.bus&&ac)mus.bus.gain.setTargetAtTime(v,now(),.05)},setLevel(v){svol=v;put("cc-sfx",v);if(master&&!muted)master.gain.setTargetAtTime(v,now(),.05)}}})();
