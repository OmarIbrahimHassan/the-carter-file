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
  buzz(){tone(180,.09,"square",.05);tone(180,.09,"square",.05,null,.14)},
  duck(on){if(mus.bus&&ac){mus.bus.gain.cancelScheduledValues(now());mus.bus.gain.setTargetAtTime(on?.12:mvol,now(),.2)}},
  toggle(){muted=!muted;put("cc-mute",muted?"1":"0");if(master)master.gain.setTargetAtTime(muted?0:svol,now(),.05);return muted},
  get muted(){return muted},get music(){return mvol},get level(){return svol},setMusic(v){mvol=v;put("cc-music",v);if(mus.bus&&ac)mus.bus.gain.setTargetAtTime(v,now(),.05)},setLevel(v){svol=v;put("cc-sfx",v);if(master&&!muted)master.gain.setTargetAtTime(v,now(),.05)}}})();
