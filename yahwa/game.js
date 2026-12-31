(()=>{'use strict';
/* =====================================================================
   야화(夜花): 귀신 베는 밤 — 실시간 서바이벌 + 로그라이크 + RPG
   ===================================================================== */
const $=id=>document.getElementById(id);
const R=Math.random,rr=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const TAU=Math.PI*2,hyp=Math.hypot;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function seeded(s){let a=s>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const toast=t=>{const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)};
let QL=0;const IMG={};const img=n=>{if(!IMG[n]){const i=new Image();i.src='img/'+n+'.webp';IMG[n]=i}return IMG[n]};
const fmt=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};

/* ================= 소리: 일본 전통 악기풍 합성 ================= */
const AU={on:true,bv:.5,sv:.7,vv:.8,ctx:null,cur:null,step:0,next:0,tm:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext,c=AU.ctx=new C();smpLoad();
 AU.m=c.createGain();const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;AU.m.connect(comp);comp.connect(c.destination);
 AU.b=c.createGain();AU.s=c.createGain();AU.v=c.createGain();[AU.b,AU.s,AU.v].forEach(g=>g.connect(AU.m));
 const d=c.createDelay(1);d.delayTime.value=.33;const fb=c.createGain();fb.gain.value=.32;const lp=c.createBiquadFilter();lp.frequency.value=2400;const wet=c.createGain();wet.gain.value=.5;
 AU.b.connect(d);AU.v.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(AU.m);
 const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),ch=nb.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=R()*2-1;AU.nb=nb;
 auVol();if(AU.cur){const n=AU.cur;AU.cur=null;bgm(n)}}catch(e){AU.ctx=null}}
function auVol(){if(!AU.ctx)return;AU.m.gain.value=AU.on?1:0;AU.b.gain.value=AU.bv*.42;AU.s.gain.value=AU.sv*.55;AU.v.gain.value=AU.vv*.6}
const mf=m=>440*Math.pow(2,(m-69)/12);
function osc(t,type,f,dur,vol,dest,att=.005,f2){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+att+dur+.05);return o}
function noise(t,dur,vol,f,type,dest,q=1){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.nb;s.playbackRate.value=.5+R();const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,R());s.stop(t+dur+.02)}
// 악기
function koto(t,m,v=.12,d=AU.b){const f=mf(m);osc(t,'triangle',f,1.1,v,d,.002);osc(t,'sine',f*2,.5,v*.4,d,.002);osc(t,'sine',f*3.01,.25,v*.18,d,.002);noise(t,.03,v*.6,f*2,'bandpass',d,8)}
function shami(t,m,v=.1,d=AU.b){const f=mf(m),c=AU.ctx,o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.01,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);lp.type='lowpass';lp.frequency.setValueAtTime(f*8,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+.25);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(lp);lp.connect(g);g.connect(d);o.start(t);o.stop(t+.4);noise(t,.02,v,3000,'highpass',d)}
function shaku(t,m,dur,v=.09,d=AU.b){const c=AU.ctx,f=mf(m),o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sine';o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.12);l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+dur*.6);l.connect(lg);lg.connect(o.frequency);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.setValueAtTime(v,t+dur*.75);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(d);o.start(t);l.start(t);o.stop(t+dur+.05);l.stop(t+dur+.05);noise(t,dur*.9,v*.35,f*1.5,'bandpass',d,3)}
function taiko(t,v=.5,lo){if(SMB['cinematic-drum-big']){smp('cinematic-drum-big',t,v*(lo?.55:.3),lo?.85+R()*.05:1.7+R()*.2,AU.b);return}osc(t,'sine',lo?55:80,lo?.6:.35,v,AU.b,.003,lo?38:48);noise(t,.12,v*.5,lo?250:600,'lowpass',AU.b)}
function clack(t,v=.12){noise(t,.04,v,2600,'bandpass',AU.b,5);osc(t,'square',1700,.03,v*.3,AU.b)}
function kane(t,v=.1,f=220){[1,2.76,5.4,8.93].forEach((h,i)=>osc(t,'sine',f*h,2.2/(i+1),v/(i+1),AU.b,.003))}
const SCL={in:[0,1,5,7,8],hira:[0,2,3,7,8],yo:[0,2,5,7,9],min:[0,2,3,7,10]};
const deg=(T,d)=>{const s=SCL[T.sc],o=Math.floor(d/5);return T.root+s[((d%5)+5)%5]+12*o};
// 트랙: 선율은 시드로 생성(곡마다 다름)
const TR={
 title:{bpm:62,root:57,sc:'in',lead:'shaku',dr:0,bass:1,seed:3,dens:.35,bell:1},
 hub:{bpm:76,root:55,sc:'yo',lead:'koto',dr:0,bass:1,seed:7,dens:.55},
 s1:{bpm:118,root:52,sc:'hira',lead:'shami',dr:1,bass:2,seed:11,dens:.6},
 s2:{bpm:108,root:50,sc:'in',lead:'shaku',dr:1,bass:2,seed:19,dens:.45},
 s3:{bpm:138,root:57,sc:'yo',lead:'shami',dr:2,bass:2,seed:23,dens:.7,clk:1},
 s4:{bpm:146,root:52,sc:'in',lead:'koto',dr:2,bass:2,seed:31,dens:.6},
 s5:{bpm:100,root:59,sc:'hira',lead:'koto',dr:1,bass:1,seed:37,dens:.5,bell:1},
 s6:{bpm:156,root:50,sc:'in',lead:'shami',dr:3,bass:2,seed:41,dens:.7},
 s7:{bpm:162,root:48,sc:'in',lead:'shaku',dr:3,bass:2,seed:43,dens:.55,bell:1},
 s8:{bpm:150,root:53,sc:'min',lead:'shami',dr:3,bass:2,seed:47,dens:.7},
 boss:{bpm:172,root:50,sc:'in',lead:'shami',dr:3,bass:2,seed:53,dens:.8,bell:1},
 win:{bpm:92,root:55,sc:'yo',lead:'koto',dr:1,bass:1,seed:61,dens:.6,bell:1},
 lose:{bpm:56,root:52,sc:'in',lead:'shaku',dr:0,bass:1,seed:67,dens:.3,bell:1},
 scene:{bpm:70,root:57,sc:'in',lead:'koto',dr:0,bass:1,seed:71,dens:.35}
};
Object.values(TR).forEach(T=>{const r=seeded(T.seed*977);let d=5+Math.floor(r()*3);T.mel=[];for(let i=0;i<64;i++){if(r()>T.dens||(i%16===15)){T.mel.push(-99);continue}d=clamp(d+Math.round((r()-.5)*4),2,10);T.mel.push(d)}T.prog=[0,0,3,2].map(x=>Math.floor(r()*4)===0?x+1:x);T.mel2=[];d=6+Math.floor(r()*3);for(let i=0;i<64;i++){if(r()>T.dens*.9||(i%16===15)||(i%32===30)){T.mel2.push(-99);continue}d=clamp(d+Math.round((r()-.5)*3),3,11);T.mel2.push(d)}T.prog2=[3,2,0,4].map(x=>Math.floor(r()*3)===0?(x+1)%5:x)});
function bgm(n){if(AU.cur===n)return;AU.cur=n;AU.step=0;if(!AU.ctx)return;AU.next=AU.ctx.currentTime+.1;if(!AU.tm)AU.tm=setInterval(sched,30)}
const MU={i:0,n:0,hold:0,rate:1};
function sched(){const c=AU.ctx;if(!c||!AU.cur)return;const T=TR[AU.cur],real=MB.koto&&MB.cb&&MB.taiko,sp=60/T.bpm/2/(real?MU.rate:1);if(AU.next<c.currentTime-.4)AU.next=c.currentTime+.05;while(AU.next<c.currentTime+.16){(real?musStep:step)(T,AU.step,AU.next,sp);AU.next+=sp;AU.step++}}
function auMood(){try{if(!G||G.over||G.paused||!AU.cur||AU.cur[0]!=='s'&&AU.cur!=='boss')return[0,0];let n=0;for(const e of G.en)if(!e.dead&&Math.abs(e.x-G.px)<520&&Math.abs(e.y-G.py)<360)n++;return[Math.min(1,n/70),G.hp<P.maxhp*.3?1:0]}catch(e){return[0,0]}}
function step(T,s,t,sp){if(!T.prog||!T.prog2)return;const b=s%16,sec=Math.floor(s/64)%4,B2=sec%2===1,bar=Math.floor(s/16)%4,root=deg(T,(B2?T.prog2:T.prog)[bar]),last=bar===3&&(sec===3||sec===1),md=b===0?(AU.md=auMood()):(AU.md||[0,0]);
 if(md[1]&&(b===0||b===3))osc(t,'sine',b===0?52:46,.22,.32,AU.b,.004,36);
 if(md[0]>.55&&T.dr>=1&&(b===3||b===13))taiko(t,.22+.15*md[0]);
 if(md[0]>.8&&T.dr>=2&&b%2===1)clack(t,.04);
 if(last&&T.dr>=1&&b>=12)taiko(t,.16+(b-12)*.07,b===15);
 if(T.bass===1&&(b===0||b===8))koto(t,root-12,.11);
 if(T.bass===2&&b%4===0)shami(t,root-12+(b===8?7:0),.08);
 if(b===0&&bar===0)osc(t,'sawtooth',mf(root-24),sp*30,.012,AU.b,1.2);
 if(T.dr===1){if(b===0||b===10)taiko(t,.4,1);if(b===4||b===12)taiko(t,.18)}
 if(T.dr>=2){if(b===0||b===6||b===8||(T.dr===3&&(b===11||b===14)))taiko(t,.5,1);if(b%4===2)taiko(t,.16);if(T.dr===3&&b%2===1)clack(t,.05)}
 if(T.clk&&b%4===3)clack(t,.08);
 if(T.bell&&b===0&&bar%2===0)kane(t,.05,mf(root+12));
 const m=(B2?T.mel2:T.mel)[s%64];if(m>-99){const n=deg(T,m)+12+(sec===2&&b%8===4?12:0);if(sec===2&&T.lead!=='koto'&&b%4===0)koto(t,deg(T,m)+5,.035);if(T.lead==='shaku'){if(b%2===0)shaku(t,n,sp*3.2,.075)}else if(T.lead==='koto')koto(t,n,.1);else shami(t,n,.07)}
 if(T.lead!=='koto'&&s%8===4&&T.dens>.5)koto(t,deg(T,(s>>3)%5+5)+12,.04);
}
// 기합 음성 (포먼트 합성)
const VOW={a:[800,1200,2600],e:[500,1900,2600],o:[500,850,2500],u:[350,700,2400],i:[300,2300,3000]};
function kiai(f0,vow='a',dur=.32,v=.5,rise=1.15){if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*rise,t+dur*.3);o.frequency.exponentialRampToValueAtTime(f0*.75,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+dur*.5);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);
 VOW[vow].forEach((F,i)=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=F*(f0>200?1.15:1);bp.Q.value=8;const gg=c.createGain();gg.gain.value=[1,.6,.25][i];g.connect(bp);bp.connect(gg);gg.connect(AU.v)});
 o.start(t);o.stop(t+dur+.05);noise(t,.07,v*.5,1600,'bandpass',AU.v,2)}
// 캐릭터 기합 (성별 포먼트 + 자음 + 억양 곡선)
const VPF={kaede:{f0:300,g:1.18,v:'a',br:.5},ren:{f0:138,g:.9,v:'a',br:.35,gr:1},shizuku:{f0:270,g:1.14,v:'e',br:.7},akane:{f0:255,g:1.1,v:'a',br:.3},genzo:{f0:285,g:1.16,v:'a',br:.45},
 yuki:{f0:320,g:1.2,v:'e',br:.6},haru:{f0:370,g:1.24,v:'a',br:.4},kage:{f0:235,g:1.08,v:'u',br:.8},tsubaki:{f0:345,g:1.22,v:'o',br:.5}};
let vGate=0;
function vox(hk,kind){if(!AU.ctx||!AU.on)return;try{if(!META.opt.vox)return}catch(e){return}const c=AU.ctx,t=c.currentTime;if(kind!=='big'&&kind!=='hurt'&&t-vGate<.22)return;vGate=t;const V=VPF[hk]||VPF.kaede;
 const K={atk:{d:.17,c0:1.12,c1:.86,v:V.v,cons:'h',vol:.42},skill:{d:.26,c0:1.05,c1:1.2,v:'a',cons:'y',vol:.5},big:{d:.75,c0:1,c1:1.3,v:'a',cons:'h',vol:.62,vib:1},hurt:{d:.2,c0:1.25,c1:.9,v:'u',cons:'',vol:.4,creak:1},dash:{d:.12,c0:1.2,c1:1.1,v:'u',cons:'h',vol:.25},tiny:{d:.09,c0:1,c1:1.05,v:'e',cons:'',vol:.12},start:{d:.4,c0:1,c1:1.15,v:'a',cons:'y',vol:.45}}[kind]||{};
 const f0=V.f0*rr(.96,1.04),d=K.d,g=c.createGain(),src=[];
 for(const det of[0,7]){const o=c.createOscillator();o.type='sawtooth';o.detune.value=det;o.frequency.setValueAtTime(f0*K.c0,t+.03);o.frequency.linearRampToValueAtTime(f0*K.c1,t+d*.35);o.frequency.exponentialRampToValueAtTime(f0*.78,t+d);src.push(o)}
 if(K.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f0*.03,t+d*.6);l.connect(lg);src.forEach(o=>lg.connect(o.frequency));l.start(t);l.stop(t+d+.05)}
 if(V.gr){const o=c.createOscillator();o.type='square';o.frequency.setValueAtTime(f0*K.c0/2,t+.03);o.frequency.exponentialRampToValueAtTime(f0*.39,t+d);src.push(o)}
 g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+.025);g.gain.linearRampToValueAtTime(K.vol,t+.05);g.gain.setValueAtTime(K.vol*.9,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(K.creak){const am=c.createOscillator(),ag=c.createGain();am.frequency.value=28;ag.gain.value=K.vol*.5;am.connect(ag);ag.connect(g.gain);am.start(t);am.stop(t+d)}
 src.forEach(o=>{o.connect(g);o.start(t);o.stop(t+d+.05)});
 const F=VOW[K.v],F0=K.cons==='y'?VOW.i:F;F.forEach((fq,i)=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=i?10:6;bp.frequency.setValueAtTime(F0[i]*V.g,t);bp.frequency.linearRampToValueAtTime(fq*V.g,t+.07);const gg=c.createGain();gg.gain.value=[1,.7,.3][i];g.connect(bp);bp.connect(gg);gg.connect(AU.v)});
 if(K.cons==='h'||V.br)noise(t,.05+V.br*.05,K.vol*(.25+V.br*.5),1800*V.g,'bandpass',AU.v,1.5);
 noise(t+.03,d*.8,K.vol*V.br*.12,2600*V.g,'bandpass',AU.v,2)}
function growl(f=55,dur=.8,v=.5){if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime;for(let k=0;k<3;k++){const o=c.createOscillator(),g=c.createGain(),bp=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*(1+k*.013),t);o.frequency.linearRampToValueAtTime(f*.8,t+dur);bp.type='bandpass';bp.frequency.value=[400,700,1100][k];bp.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+.1);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(bp);bp.connect(g);g.connect(AU.v);o.start(t);o.stop(t+dur+.05)}noise(t,dur,v*.3,300,'lowpass',AU.v)}
let sfxGate={};
// ---------- 실제 녹음 효과음 (CC0, @fastmotion/sfx) ----------
const SMB={},SMF=['whoosh-fast-hard','whoosh-fast-medium','swish-hard','swish-medium','whoosh-medium-hard','whoosh-slow-medium','boom-hit-soft','boom-hit-medium','boom-hit-strong','cinematic-slam-big','cinematic-slam-massive','cinematic-thunder-big','cinematic-thunder-massive','cinematic-drum-big','cinematic-drum-massive','cinematic-metal-big','bass-sub-drop-medium','appear-poof','appear-burst','appear-materialise','props-splash','money-coin-drop','notification-success-sparkle','sting-bold-short','props-box-open','mechanical-ratchet-light','click-tap-soft','reverse-whoosh-short-strong'];
function smpLoad(){if(smpLoad.on)return;smpLoad.on=1;for(const f of SMF)fetch('snd/'+f+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&AU.ctx.decodeAudioData(b)).then(buf=>{if(buf)SMB[f]=buf}).catch(()=>{})}
function smp(f,t,v,rate,dest){const b=SMB[f];if(!b||!AU.ctx)return false;const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=v*(!dest||dest===AU.s?AU.k||1:1);s.connect(g);g.connect(dest||AU.s);s.start(t);return true}
// 이름 → [파일들, 음량, 재생속도 범위]
const SMAP={slash:[['whoosh-fast-hard','whoosh-fast-medium','swish-hard'],.55,[.9,1.15]],hit:[['boom-hit-soft'],.22,[1.3,1.6]],crit:[['boom-hit-strong'],.45,[1.15,1.3]],
 boom:[['cinematic-slam-big'],.6,[.95,1.1]],heavy:[['cinematic-slam-massive'],.6,[.95,1.05]],thunder:[['cinematic-thunder-big'],.45,[.95,1.15]],ult:[['cinematic-thunder-massive'],.7,[1,1]],
 boss:[['cinematic-drum-massive'],.8,[1,1]],elite:[['cinematic-slam-big'],.7,[.8,.9]],kill:[['appear-poof'],.16,[1.1,1.5]],dash:[['reverse-whoosh-short-strong','whoosh-medium-hard'],.45,[1,1.2]],
 throw:[['swish-medium','swish-hard'],.4,[1,1.3]],wind:[['whoosh-slow-medium'],.4,[1,1.2]],fan:[['whoosh-slow-medium'],.45,[.9,1]],water:[['props-splash'],.4,[.9,1.2]],
 coin:[['money-coin-drop'],.25,[1,1.2]],gem:[['money-coin-drop'],.12,[1.4,1.8]],lvl:[['notification-success-sparkle'],.5,[1,1]],evo:[['sting-bold-short'],.6,[1,1]],chest:[['props-box-open'],.5,[1,1]],
 parry:[['cinematic-metal-big'],.35,[1.3,1.5]],chain:[['mechanical-ratchet-light','swish-hard'],.45,[1,1.2]],click:[['click-tap-soft'],.5,[1,1.1]],hurt:[['boom-hit-medium'],.45,[.75,.85]],
 ice:[['appear-materialise'],.35,[1.1,1.3]],gong:[['cinematic-metal-big'],.45,[.6,.7]],react:[['appear-burst'],.3,[1.1,1.3]],fire:[['whoosh-medium-hard'],.4,[.8,.9]]};
const SMIX={crit:1,ult:1,gong:1,react:1,boss:1};// 녹음 + 합성 같이
function smpSfx(n,t,d){const m=SMAP[n];if(!m)return false;const f=m[0][Math.floor(R()*m[0].length)];return smp(f,t,m[1],m[2][0]+R()*(m[2][1]-m[2][0]),d)}
function sfx(n,force){if(!AU.ctx||!AU.on)return;const now=AU.ctx.currentTime;if(!force&&sfxGate[n]&&now-sfxGate[n]<({kill:.09,hit:.07,gem:.06,coin:.06}[n]||.045))return;sfxGate[n]=now;const t=now,d=AU.s;if(smpSfx(n,t,d)&&!SMIX[n]){if(n==='ult')smp('bass-sub-drop-medium',t,.5,1,d);return}
 switch(n){
  case'slash':noise(t,.16,.35,3200,'bandpass',d,1.5);osc(t,'sine',900,.12,.05,d,.002,300);break;
  case'hit':noise(t,.06,.22,1200,'bandpass',d,2);osc(t,'sine',140,.06,.12,d,.002,70);break;
  case'kill':noise(t,.1,.15,600,'lowpass',d);break;
  case'crit':noise(t,.08,.4,5200,'highpass',d);osc(t,'triangle',1500,.1,.12,d,.001,700);osc(t,'sine',220,.12,.18,d,.002,110);break;
  case'react':osc(t,'sine',660,.18,.1,d,.003,990);osc(t,'triangle',1320,.14,.05,d,.003);noise(t,.1,.12,2400,'bandpass',d,3);break;
  case'elite':osc(t,'sine',70,.7,.55,d,.003,30);noise(t,.5,.35,380,'lowpass',d);osc(t,'triangle',440,.5,.08,d,.01,220);break;
  case'chain':for(let i=0;i<4;i++)noise(t+i*.025,.03,.18,3800+i*400,'bandpass',d,6);noise(t+.08,.18,.3,2600,'bandpass',d,1.5);break;
  case'heavy':osc(t,'sine',60,.45,.6,d,.002,32);noise(t,.25,.45,900,'lowpass',d);noise(t,.06,.25,3000,'bandpass',d,2);break;
  case'bow':osc(t,'triangle',180,.18,.14,d,.002,120);noise(t+.02,.12,.12,5000,'highpass',d);break;
  case'hiss':noise(t,.6,.12,1800,'bandpass',d,.8);noise(t+.1,.4,.06,700,'lowpass',d);break;
  case'caw':osc(t,'sawtooth',620,.14,.06,d,.005,420);osc(t+.16,'sawtooth',580,.12,.05,d,.005,400);break;
  case'gong':[1,2.76,5.4].forEach((h,i)=>osc(t,'sine',150*h,1.6/(i+1),.16/(i+1),d,.002));noise(t,.05,.2,1200,'bandpass',d,4);break;
  case'fan':noise(t,.28,.22,1400,'bandpass',d,.7);osc(t,'sine',300,.22,.03,d,.03,600);break;
  case'parry':osc(t,'square',2400,.05,.06,d,.001);osc(t,'sine',3200,.25,.08,d,.001);noise(t,.04,.2,6000,'highpass',d);break;
  case'fire':noise(t,.35,.25,900,'lowpass',d);noise(t,.2,.12,3000,'bandpass',d,2);break;
  case'water':noise(t,.3,.18,1800,'bandpass',d,4);osc(t,'sine',600,.2,.04,d,.01,1200);break;
  case'thunder':noise(t,.5,.5,2200,'highpass',d);osc(t,'sawtooth',90,.35,.2,d,.002,40);break;
  case'throw':noise(t,.08,.15,4500,'bandpass',d,3);break;
  case'wind':noise(t,.4,.22,1400,'bandpass',d,1);break;
  case'ice':[2000,2600,3300].forEach((f,i)=>osc(t+i*.03,'sine',f,.25,.04,d));noise(t,.2,.12,6000,'highpass',d);break;
  case'boom':osc(t,'sine',90,.5,.5,d,.003,35);noise(t,.4,.4,500,'lowpass',d);break;
  case'gem':osc(t,'sine',1500+R()*600,.06,.03,d);break;
  case'coin':osc(t,'square',1900,.05,.04,d);osc(t+.05,'square',2500,.08,.04,d);break;
  case'lvl':[0,4,7,12].forEach((k,i)=>koto(t+i*.06,72+k,.14,d));kane(t,.06,880);break;
  case'chest':[0,5,7,12,17].forEach((k,i)=>koto(t+i*.09,64+k,.14,d));kane(t+.3,.08,660);break;
  case'hurt':noise(t,.15,.3,800,'bandpass',d,2);osc(t,'square',180,.12,.08,d,.002,90);break;
  case'dash':noise(t,.22,.25,2500,'bandpass',d,1);break;
  case'ult':kane(t,.2,110);taiko(t,.9,1);noise(t,.8,.3,1200,'bandpass',d,1);break;
  case'click':clack(t,.12);break;
  case'evo':kane(t,.18,220);[0,7,12,19,24].forEach((k,i)=>koto(t+i*.07,60+k,.15,d));break;
  case'boss':kane(t,.25,73);taiko(t,.9,1);taiko(t+.35,.9,1);break;
  case'heal':[0,5,9].forEach((k,i)=>osc(t+i*.07,'sine',mf(79+k),.3,.06,d));break;
  case'warn':[0,.2].forEach(o=>osc(t+o,'square',440,.12,.06,d));break;
 }}
['pointerdown','keydown','touchstart'].forEach(e=>document.addEventListener(e,auInit,{capture:true}));
// TTS (아티팩트 기능, 없으면 조용히 생략)
let TTS=null;setTimeout(async()=>{try{if(window.claude&&window.claude.use)TTS=await window.claude.use('tts')}catch(e){}},0);
let DLS=null;setTimeout(async()=>{try{if(window.claude&&window.claude.use)DLS=await window.claude.use('downloads')}catch(e){}},0);
function say(text,voice,lang='ja',rate=1.12){if(!TTS||!META||!META.opt.voice||!text)return;try{TTS.speak(text,{voice:voice||'buttery',language:lang,rate}).catch(()=>{})}catch(e){}}

/* ================= 데이터 ================= */
// 검사(플레이어블). w: 시작 무기, b: 고유 보너스, ult: 오의, vo: 목소리, f0: 기합 음높이
const HU={
 kaede:{n:'카에데',t:'화염검의 계승자',img:'h_kaede',col:'#e0502a',w:'flame',b:{might:.1},bd:'공격력 +10%',ult:['화염검 · 오의','홍련 수레바퀴'],u:'fire',vo:'airy',rt:1.16,f0:300,
  bio:'불탄 마을에서 홀로 살아남은 소녀. 아버지의 붉은 검을 들고 야경단 문을 두드렸다.',un:'처음부터'},
 ren:{n:'렌',t:'뇌명검의 쾌검사',img:'h_ren',col:'#e8c040',w:'thunder',b:{speed:.12},bd:'이동 속도 +12%',ult:['뇌명검 · 오의','백뢰 일섬'],u:'thunder',vo:'buttery',rt:1.1,f0:150,
  bio:'말수가 적은 청년. 번개처럼 베고 사라진다는 소문만 남긴다.',un:'1막 「등불 마을」 정화'},
 shizuku:{n:'시즈쿠',t:'물결검의 수호자',img:'h_shizuku',col:'#3fb6b0',w:'water',b:{duration:.15,regen:.3},bd:'지속 시간 +15%, 초당 회복 0.3',ult:['물결검 · 오의','천류 회귀'],u:'water',vo:'glassy',rt:1.04,f0:280,
  bio:'산사에서 자란 검사. 누구도 다치지 않는 싸움을 꿈꾼다.',un:'2막 「대나무 숲」 정화'},
 akane:{n:'아카네',t:'갑주 무사',img:'h_akane',col:'#c8282e',w:'blade',b:{armor:2,maxhp:.2},bd:'방어 +2, 최대 체력 +20%',ult:['대검 · 오의','산 가르기'],u:'blade',vo:'rounded',rt:1.12,f0:260,
  bio:'무가의 막내딸. 가문의 갑옷을 입고 귀신의 목을 쫓는다.',un:'3막 「꽃등 거리」 정화'},
 genzo:{n:'이부키',t:'바람검의 검객',img:'h_genzo',col:'#8fb07a',w:'wind',b:{cooldown:.08},bd:'재사용 대기 -8%',ult:['바람검 · 오의','질풍 천인참'],u:'wind',vo:'rounded',rt:1.12,f0:285,
  bio:'야경단 교관의 수제자. 바람보다 먼저 베고, 베고 나서야 머리꽃을 고쳐 꽂는다.',un:'4막 「붉은 도리이」 정화'},
 yuki:{n:'유키',t:'서리검의 무녀',img:'h_yuki',col:'#9ad8f0',w:'frost',b:{area:.12},bd:'공격 범위 +12%',ult:['서리검 · 오의','빙화 만개'],u:'frost',vo:'glassy',rt:1.0,f0:290,
  bio:'붉은 달이 뜬 밤마다 눈을 부르는 무녀. 그녀의 마을은 얼음 속에 잠들어 있다.',un:'5막 「설산 사찰」 정화'},
 haru:{n:'하루',t:'부적 약사',img:'h_haru',col:'#e8a0c0',w:'talisman',b:{luck:.2,regen:.5},bd:'행운 +20%, 초당 회복 0.5',ult:['부적술 · 오의','백약 부적진'],u:'talisman',vo:'airy',rt:1.22,f0:340,
  bio:'고양이 귀를 숨기지 않는 약사. 부적과 약초로 동료를 살린다.',un:'누적 처치 5,000'},
 kage:{n:'카게',t:'그림자 쿠노이치',img:'h_kage',col:'#6a6a8a',w:'kunai',b:{amount:1},bd:'투사체 수 +1',ult:['인법 · 오의','그림자 분신난무'],u:'kunai',vo:'rounded',rt:0.98,f0:240,
  bio:'붉은 달 아래 그림자처럼 움직이는 쿠노이치. 이름도 고향도 말하지 않는다.',un:'한 판에서 15분 생존'},
 tsubaki:{n:'츠바키',t:'등불 무녀',img:'h_tsubaki',col:'#ffb060',w:'lantern',b:{magnet:.4,greed:.15},bd:'획득 범위 +40%, 금화 +15%',ult:['등롱술 · 오의','백귀 등롱'],u:'lantern',vo:'airy',rt:1.15,f0:320,
  bio:'제등 축제의 아이. 그녀가 든 등불은 귀신만 태운다.',un:'6막 「만귀의 문」 정화'}
};
const HK=Object.keys(HU);
// 무기. k: 문장 한자, p: 짝 패시브(진화), ev: 진화명
const WP={
 flame:{n:'화염 베기',k:'炎',d:'바라보는 방향으로 불꽃 초승달을 그어 태운다.',p:'ember',ev:'홍련 대회전',cd:.95,dmg:22},
 water:{n:'물결 칼날',k:'水',d:'물의 칼날이 몸 주위를 돈다.',p:'spring',ev:'만류 소용돌이',cd:3,dmg:20},
 thunder:{n:'번개 일섬',k:'雷',d:'화면 안 적에게 번개가 떨어진다.',p:'drum',ev:'천둥 신위',cd:1.6,dmg:21},
 kunai:{n:'쿠나이',k:'刃',d:'가장 가까운 적에게 쿠나이를 던진다.',p:'shadow',ev:'천본 쿠나이',cd:.75,dmg:11},
 wind:{n:'바람 칼날',k:'風',d:'움직이는 방향으로 꿰뚫는 바람을 날린다.',p:'feather',ev:'질풍 난무',cd:1.1,dmg:15},
 frost:{n:'서리 파문',k:'氷',d:'얼음 파문이 퍼지며 적을 느리게 만든다.',p:'mirror',ev:'빙화 만개',cd:2.4,dmg:16},
 lantern:{n:'영혼 등불',k:'灯',d:'멀리 도는 등불이 닿는 적을 태운다.',p:'incense',ev:'백귀 등롱',cd:4,dmg:18},
 talisman:{n:'추적 부적',k:'符',d:'적을 쫓아가 터지는 부적.',p:'beads',ev:'천수 부적진',cd:1.2,dmg:16},
 blade:{n:'대검 내려치기',k:'剣',d:'주변 전체를 크게 내려친다.',p:'armorP',ev:'산 가르기',cd:2.2,dmg:34},
 petal:{n:'꽃잎 결계',k:'花',d:'몸 주위에 벚꽃 결계를 펼쳐 계속 벤다.',p:'pin',ev:'천본앵',cd:.5,dmg:12},
 blood:{n:'혈인 진',k:'印',d:'땅에 핏빛 인장을 새겨 위의 적을 녹인다.',p:'life',ev:'혈해',cd:2.6,dmg:9},
 moon:{n:'월륜',k:'月',d:'초승달 칼이 날아갔다 돌아온다.',p:'lightP',ev:'만월 회선',cd:1.5,dmg:18}
};
const WK=Object.keys(WP);
const PS={
 ember:{n:'불씨 부적',k:'焔',d:'공격력 +8%'},spring:{n:'정화수',k:'泉',d:'지속 시간 +10%'},drum:{n:'뇌신 북',k:'鼓',d:'재사용 대기 -6%'},shadow:{n:'그림자 두건',k:'影',d:'투사체 수 +1 (1·3·5단계)'},
 feather:{n:'깃털 짚신',k:'羽',d:'이동 속도 +8%'},mirror:{n:'얼음 거울',k:'鏡',d:'공격 범위 +8%'},incense:{n:'향로',k:'香',d:'획득 범위 +30%'},beads:{n:'염주',k:'珠',d:'치명타 +5%, 행운 +10%'},
 armorP:{n:'철갑',k:'鎧',d:'방어 +1'},pin:{n:'벚꽃 비녀',k:'櫻',d:'초당 회복 +0.3'},life:{n:'생명의 끈',k:'命',d:'최대 체력 +15%'},lightP:{n:'달빛 거울',k:'光',d:'투사체 속도 +12%'}
};
const PK=Object.keys(PS);
// 적. s: 모양, hp, sp: 속도, dmg, r: 반지름, xp
const EN={
 lesser:{n:'하급귀',s:'lesser',hp:9,sp:62,dmg:6,r:13,xp:1,c:'#6a5a5a'},
 crawler:{n:'기는 귀신',s:'crawler',hp:7,sp:96,dmg:5,r:12,xp:1,c:'#5a4a4a'},
 bat:{n:'박쥐귀',s:'bat',hp:5,sp:120,dmg:4,r:10,xp:1,c:'#4a3a4a'},
 caster:{n:'원귀 술사',s:'lesser',hp:12,sp:66,dmg:7,r:14,xp:2,c:'#8a5aff'},
 ghost:{n:'등불 유령',s:'ghost',hp:14,sp:54,dmg:7,r:15,xp:2,c:'#b8d8e0'},
 oni:{n:'혈귀',s:'oni',hp:42,sp:52,dmg:11,r:20,xp:3,c:'#9a2a2a'},
 spider:{n:'거미귀',s:'spider',hp:26,sp:80,dmg:9,r:17,xp:2,c:'#3a3040'},
 fox:{n:'여우불',s:'fox',hp:12,sp:140,dmg:6,r:11,xp:2,c:'#ff9a3a'},
 husk:{n:'목없는 무사',s:'husk',hp:80,sp:46,dmg:14,r:22,xp:5,c:'#5a5a6a'},
 snow:{n:'눈귀신',s:'ghost',hp:22,sp:70,dmg:8,r:14,xp:2,c:'#e8f4ff'},
 giant:{n:'거구귀',s:'oni',hp:220,sp:40,dmg:20,r:32,xp:12,c:'#6a2a3a'},
 charger:{n:'돌진 귀신',s:'oni',hp:34,sp:58,dmg:12,r:18,xp:3,c:'#d86a2a'},
 splitter:{n:'분열 원령',s:'oni',hp:30,sp:56,dmg:8,r:17,xp:2,c:'#5ad0a0'},
 wisp:{n:'작은 원령',s:'oni',hp:8,sp:92,dmg:5,r:11,xp:1,c:'#7af0c0'}
};
// 막(스테이지). w: 분(0~9)별 출현 [종류, 생성 간격 배수]
const ST=[
 {id:'s1',n:'1막 · 등불 마을',bg:'b_village',mus:'s1',boss:'red',g:['#1a1412','#2a1f18'],fx:'ember',w:[['lesser'],['lesser','crawler'],['lesser','bat'],['crawler','bat','lesser'],['oni','lesser'],['bat','oni'],['lesser','crawler','oni'],['oni','bat','crawler'],['oni','lesser','bat'],['oni','crawler']],d:'등불이 꺼진 집부터 사람이 사라진다. 첫 번째 밤.'},
 {id:'s2',n:'2막 · 대나무 숲',bg:'b_bamboo',mus:'s2',boss:'white',g:['#0e1610','#1a2a18'],fx:'fly',w:[['crawler','lesser'],['spider','lesser'],['bat','spider'],['ghost','crawler'],['spider','oni'],['ghost','bat','spider'],['oni','spider'],['husk','crawler'],['spider','ghost','oni'],['husk','spider']],d:'숲길에 놓인 등롱이 하나씩 꺼진다. 그 아래 무언가 기어 다닌다.'},
 {id:'s3',n:'3막 · 꽃등 거리',bg:'b_town',mus:'s3',boss:'flower',g:['#1c1010','#2e1814'],fx:'petal',w:[['fox','lesser'],['fox','bat'],['ghost','fox'],['oni','fox'],['ghost','bat','fox'],['husk','fox'],['oni','ghost'],['spider','fox','oni'],['husk','ghost','fox'],['giant','fox']],d:'축제의 밤. 웃음소리 사이로 꽃을 든 여인이 손짓한다.'},
 {id:'s4',n:'4막 · 붉은 도리이',bg:'b_torii',mus:'s4',boss:'armor',g:['#180c0c','#2a1010'],fx:'ember',w:[['husk','lesser'],['oni','crawler'],['husk','bat'],['oni','spider'],['giant','lesser'],['husk','oni','fox'],['giant','bat'],['husk','spider','oni'],['giant','oni'],['giant','husk']],d:'붉은 달 아래 도리이가 끝없이 늘어선 신사. 갑옷 소리가 들린다.'},
 {id:'s5',n:'5막 · 설산 사찰',bg:'b_temple2',mus:'s5',boss:'snow',g:['#c8d0d8','#9aa8b8'],fx:'snow',w:[['snow','lesser'],['snow','bat'],['snow','crawler'],['ghost','snow'],['oni','snow'],['husk','snow'],['giant','snow'],['snow','spider','ghost'],['giant','husk','snow'],['giant','snow','oni']],d:'눈보라 속의 사찰. 종을 울리면 얼어붙은 자들이 깨어난다.'},
 {id:'s6',n:'6막 · 만귀의 문',bg:'b_pagoda',mus:'s6',boss:'many',g:['#120c18','#1e1428'],fx:'spark',w:[['bat','ghost','fox'],['spider','oni'],['husk','ghost'],['giant','fox'],['oni','spider','bat'],['giant','husk'],['ghost','giant','fox'],['husk','oni','spider'],['giant','giant','fox'],['giant','husk','oni']],d:'수천의 귀신이 한 몸에 깃든 괴물이 문을 연다.'},
 {id:'s7',n:'7막 · 흑월성',bg:'b_castle',mus:'s7',boss:'moon',g:['#0c0a12','#18141e'],fx:'ember',w:[['husk','oni'],['giant','bat'],['husk','spider','fox'],['giant','ghost'],['giant','husk','oni'],['giant','spider','bat'],['husk','giant','fox'],['giant','oni','ghost'],['giant','husk','spider'],['giant','giant','husk']],d:'모든 귀신의 시조, 흑월이 기다리는 성.'},
 {id:'s8',n:'끝없는 밤',bg:'b_torii2',mus:'s8',boss:'neon',g:['#0e0a10','#1a1018'],fx:'ember',endless:1,w:[['lesser','bat'],['crawler','spider'],['oni','fox'],['ghost','husk'],['giant','bat'],['husk','oni','fox'],['giant','spider'],['giant','husk'],['giant','oni','ghost'],['giant','giant','husk']],d:'밤이 끝나지 않는 곳. 얼마나 버틸 수 있을까. 9분마다 청염귀가 나타난다.'}
];
const BOSS={
 red:{n:'적귀 · 아카마루',img:'x_red',hp:2600,sp:70,r:46,c:'#c8282e',atk:['charge','ring']},
 white:{n:'백귀 · 시라하',img:'x_white',hp:5200,sp:64,r:48,c:'#d8d8d8',atk:['ring','summon','charge']},
 flower:{n:'요화 · 츠유카',img:'x_flower',hp:9000,sp:80,r:44,c:'#e85a7a',atk:['spiral','charge','summon']},
 armor:{n:'갑주귀 · 쿠로가네',img:'x_armor',hp:15000,sp:60,r:52,c:'#8a2a2a',atk:['charge','ring','spiral']},
 snow:{n:'설녀귀 · 히사메',img:'x_snow',hp:23000,sp:76,r:46,c:'#d0f0ff',atk:['spiral','ring','freeze']},
 many:{n:'만화귀 · 센가오',img:'x_many',hp:34000,sp:58,r:58,c:'#c04ad0',atk:['summon','spiral','ring','charge']},
 moon:{n:'시조귀 · 흑월',img:'x_moon',hp:52000,sp:84,r:54,c:'#ff3a3a',atk:['charge','spiral','ring','summon','freeze']},
 neon:{n:'청염귀 · 아오비',img:'x_neon',hp:20000,sp:90,r:46,c:'#3affd0',atk:['charge','spiral','ring']}
};
// 이야기 (who: 검사 키 / 'boss' / 'narr' / 'chief')
const STORY={
 s1:{pre:[['narr','다이쇼 칠년, 가을. 제도 변두리 등불 마을에서 일곱 명이 사라졌다.'],['chief','야경단 단주 시라누이다. 신입, 오늘 밤이 첫 임무다. 등불이 꺼진 골목은 들어가지 마라. 귀신이 들어오는 문이니까.'],['kaede','…저는 그 골목에서 살아남았어요. 이번엔 제가 들어갑니다.']],
  post:[['kaede','붉은 뿔이 재가 되어 흩어졌다. 그런데 이상해. 저 귀신, 누군가에게 명령받는 것처럼 움직였어.'],['chief','칠야귀(七夜鬼). 일곱 귀신 장수가 있다는 소문은 진짜였군. 대나무 숲으로 가라. 다음 놈이 거기 있다.']]},
 s2:{pre:[['ren','대나무 숲은 바람 소리가 너무 많아. 발소리가 묻힌다.'],['kaede','그럼 불을 켜고 가요. 숨을 곳을 없애면 되니까.']],post:[['ren','…빠르군. 다음 길은 내가 앞장서지.'],['narr','숲 끝에서 꽃등 축제의 북소리가 들려왔다.']]},
 s3:{pre:[['shizuku','축제 한가운데에서 싸우면 사람들이 다쳐요. 조용히 끝내야 해요.'],['boss','어머, 귀여운 검사님들. 꽃 한 송이 받아 가실래요? 받으면 영원히 잠들지만.']],post:[['shizuku','모두 무사해요. 다행이다… 정말 다행이야.']]},
 s4:{pre:[['akane','갑옷 소리. 우리 가문의 갑옷이야. 저 안에 든 게 누구든, 내가 벗겨 내겠어.']],post:[['akane','할아버지의 갑옷이었어. 귀신이 그걸 껍데기로 쓰고 있었던 거야. …이제 쉬세요.']]},
 s5:{pre:[['yuki','눈이 내리면 그 귀신이 와. 내 마을을 얼린 귀신.'],['genzo','숨을 길게 쉬어라. 추위는 마음부터 얼린다.']],post:[['yuki','얼음이 녹았어. 마을 사람들 목소리가 들려. 고마워, 모두.']]},
 s6:{pre:[['tsubaki','저 문 너머에 수천 개의 얼굴이 있어요. 전부 원래는 사람이었대요.'],['kaede','그럼 전부 돌려보내 줘야지. 사람으로.']],post:[['tsubaki','등불 하나에 얼굴 하나. 다 꺼졌어요. 편히 가세요.']]},
 s7:{pre:[['boss','천 년을 살았다. 너희 같은 검사는 백 번도 넘게 보았지. 모두 아침을 보지 못했다.'],['kaede','오늘은 달라. 우리 뒤엔 꺼지지 않은 등불이 너무 많거든.']],post:[['narr','흑월이 무너지자 하늘의 붉은 달이 천천히 하얗게 바래 갔다.'],['kaede','아침이다. …모두, 아침이야.'],['chief','야경단은 오늘 처음으로 해 뜨는 걸 함께 본다. 수고했다, 검사들.']]},
 s8:{pre:[['narr','끝없는 밤. 누구도 끝까지 가 본 적 없는 길.']],post:[['narr','새벽빛이 잠깐 비쳤다가 다시 사라졌다. 밤은 아직 끝나지 않는다.']]}
};
const NPC={chief:['단주 시라누이','i_mask'],narr:['',null],boss:['',null]};
// 본부 수련 (영구 강화)
const TRN=[['might','완력','공격력 +5%',5,200],['armor','단련된 몸','방어 +1',3,600],['maxhp','기혈','최대 체력 +10%',3,200],['regen','호흡 조절','초당 회복 +0.2',5,200],
 ['cooldown','발검술','재사용 대기 -2.5%',2,900],['area','검기','범위 +5%',2,300],['speed','신발 끈','이동 속도 +5%',2,300],['duration','집중','지속 시간 +10%',2,300],
 ['amount','분신의 묘','투사체 수 +1',1,5000],['magnet','영기 감지','획득 범위 +25%',2,300],['luck','길조','행운 +10%',3,600],['growth','깨달음','경험치 +3%',5,900],
 ['greed','상인의 눈','금화 +10%',5,200],['revival','불사의 맹세','한 판에 한 번 부활',1,10000],['reroll','다시 보기','선택지 새로 고침 +1',5,1000],['skip','지나치기','선택 건너뛰기 +1',5,200],['banish','봉인','선택지 봉인 +1',5,100],['ultc','오의 수련','오의 충전 +10%',5,500]];
// 무구 (장비)
const RAR=['하급','중급','상급','명품','신품'];
const GEAR_N={sword:['타치','우치가타나','와키자시','노다치','쌍검'],charm:['여우 방울','수호 부적','염주 팔찌','등롱 열쇠','붉은 매듭']};
const GEAR_P=[['낡은','녹슨'],['단단한','곧은'],['달빛','서리꽃'],['붉은 달','흑요'],['천귀살','야화']];
const AFX=[['might','공격력',.04,'%'],['area','범위',.04,'%'],['cooldown','재사용 대기 감소',.03,'%'],['maxhp','최대 체력',.06,'%'],['speed','이동 속도',.03,'%'],['magnet','획득 범위',.1,'%'],['crit','치명타',.03,'%'],['regen','초당 회복',.15,''],['armor','방어',.5,''],['greed','금화',.06,'%'],['duration','지속 시간',.05,'%'],['luck','행운',.06,'%']];
// 업적: [id, 이름, 설명, 조건, 보상 금화, 해금]
const ACH=[
 ['k100','첫 사냥','누적 처치 100',m=>m.st.kills>=100,100],['k1k','귀신 사냥꾼','누적 처치 1,000',m=>m.st.kills>=1000,300],['k5k','야경단 정예','누적 처치 5,000 (하루 해금)',m=>m.st.kills>=5000,800,'haru'],['k20k','천귀살','누적 처치 20,000',m=>m.st.kills>=20000,2000],['k100k','만귀살','누적 처치 100,000',m=>m.st.kills>=100000,6000],
 ['c1','등불을 지킨 밤','1막 정화 (렌 해금)',m=>m.clr.s1,300,'ren'],['c2','숲의 바람','2막 정화 (시즈쿠 해금)',m=>m.clr.s2,500,'shizuku'],['c3','축제의 끝','3막 정화 (아카네 해금)',m=>m.clr.s3,800,'akane'],['c4','도리이 너머','4막 정화 (이부키 해금)',m=>m.clr.s4,1200,'genzo'],
 ['c5','눈이 녹다','5막 정화 (유키 해금)',m=>m.clr.s5,1600,'yuki'],['c6','천 개의 얼굴','6막 정화 (츠바키 해금)',m=>m.clr.s6,2200,'tsubaki'],['c7','아침','7막 정화 (끝없는 밤 해금)',m=>m.clr.s7,4000],
 ['t15','버티는 자','한 판에서 15분 생존 (카게 해금)',m=>m.st.best>=900,1000,'kage'],['t30','밤의 끝자락','끝없는 밤 30분 생존',m=>m.st.endless>=1800,5000],
 ['ev1','첫 오의 진화','무기 진화 1회',m=>m.st.evo>=1,500],['ev12','모든 오의','무기 12종 모두 진화',m=>Object.keys(m.evos||{}).length>=12,8000],
 ['lv50','깨달음','한 판에서 Lv 50',m=>m.st.maxlv>=50,800],['lv100','검의 극','한 판에서 Lv 100',m=>m.st.maxlv>=100,3000],
 ['g10k','군자금','누적 금화 10,000',m=>m.st.gold>=10000,500],['g100k','야경단의 금고','누적 금화 100,000',m=>m.st.gold>=100000,3000],
 ['m10','숙련','검사 하나 숙련 10',m=>HK.some(k=>(m.hu[k]||{}).lv>=10),800],['m30','달인','검사 하나 숙련 30',m=>HK.some(k=>(m.hu[k]||{}).lv>=30),3000],
 ['all9','야경단 전원','검사 아홉 모두 해금',m=>HK.every(k=>(m.hu[k]||{}).have),3000],['leg','신품','신품 무구 얻기',m=>m.st.leg>=1,1000],
 ['nm1','악몽을 베다','악몽 난이도로 아무 막 정화',m=>m.st.nm>=1,3000],['ab1','나락을 걷다','나락 난이도로 아무 막 정화',m=>Object.values(m.clrD||{}).some(v=>v>=5),12000],['nm7','악몽의 아침','악몽 난이도로 7막 정화',m=>m.nmclr&&m.nmclr.s7,10000],
 ['ult100','오의의 달인','오의 100회 사용',m=>m.st.ult>=100,1500],['boss50','칠야귀 사냥','보스 50회 처치',m=>m.st.boss>=50,3000],
 ['w_petal','꽃잎 결계 해금','회복량 누적 3,000 (꽃잎 결계 해금)',m=>m.st.heal>=3000,500],['w_blood','혈인 진 해금','누적 처치 10,000 (혈인 진 해금)',m=>m.st.kills>=10000,500],['w_moon','월륜 해금','7막 정화 (월륜 해금)',m=>m.clr.s7,0],['w_lantern','영혼 등불 해금','6막 정화 (영혼 등불 해금)',m=>m.clr.s6,0]
];
const WLOCK={petal:'w_petal',blood:'w_blood',moon:'w_moon',lantern:'w_lantern'};

/* ================= 일본어 음성 대본 (화면에는 한국어 자막) ================= */
const JPN={kaede:['カエデ','炎剣・奥義、紅蓮車！'],ren:['レン','雷鳴剣・奥義、百雷一閃！'],shizuku:['シズク','水流剣・奥義、天流回帰！'],akane:['アカネ','大剣・奥義、山割り！'],genzo:['イブキ','風剣・奥義、疾風千人斬り！'],
 yuki:['ユキ','霜剣・奥義、氷華満開！'],haru:['ハル','符術・奥義、百薬符陣！'],kage:['カゲ','忍法・奥義、影分身乱舞！'],tsubaki:['ツバキ','灯籠術・奥義、百鬼灯籠！']};
HK.forEach(k=>{HU[k].jn=JPN[k][0];HU[k].uj=JPN[k][1]});
const BOSSJ={red:'赤鬼、赤丸',white:'白鬼、白羽',flower:'妖花、露香',armor:'甲冑鬼、黒鉄',snow:'雪女鬼、氷雨',many:'万貌鬼、千顔',moon:'始祖鬼、黒月',neon:'青炎鬼、青火'};
const SJ={
 s1:{pre:['大正七年、秋。帝都の外れ、灯の村で七人が消えた。','夜警団団主、不知火だ。新入り、今夜が初任務だ。灯の消えた路地には入るな。鬼が入ってくる門だからな。','…私はあの路地で生き残ったんです。今度は、私が入ります。'],
  post:['赤い角が灰になって散った。でも変だよ。あの鬼、誰かに命令されてるみたいに動いてた。','七夜鬼。七体の鬼の将がいるという噂は本当だったか。竹林へ行け。次の奴はそこにいる。']},
 s2:{pre:['竹林は風の音が多すぎる。足音が消されるんだ。','じゃあ灯をつけて行きましょう。隠れる場所をなくせばいいんだから！'],post:['…速いな。次の道は俺が先に行く。','竹林の果てから、花灯祭りの太鼓の音が聞こえてきた。']},
 s3:{pre:['お祭りの真ん中で戦ったら、みんなが怪我をします。静かに終わらせないと。','あら、可愛い剣士さんたち。お花を一輪いかが？受け取ったら、永遠に眠るけれど。'],post:['みんな無事です。よかった…本当によかった。']},
 s4:{pre:['甲冑の音…うちの家の甲冑だ。中に入っているのが誰だろうと、私が剥がしてやる！'],post:['お爺様の甲冑だった。鬼が抜け殻として使ってたんだ。…もう、休んでください。']},
 s5:{pre:['雪が降ると、あの鬼が来る。私の村を凍らせた鬼が。','息を長く吸え。寒さは心から凍らせる。'],post:['氷が溶けた。村のみんなの声が聞こえる。ありがとう、みんな。']},
 s6:{pre:['あの門の向こうに、何千もの顔があるんです。全部、元は人間だったって。','なら全部帰してあげなきゃ。人間として！'],post:['灯ひとつに、顔ひとつ。全部消えました。安らかに。']},
 s7:{pre:['千年生きた。貴様らのような剣士は百人以上見てきた。誰一人、朝を見なかった。','今日は違う。私たちの後ろには、消えていない灯がたくさんあるから！'],post:['黒月が崩れると、空の赤い月がゆっくりと白く褪せていった。','朝だ。…みんな、朝だよ！','夜警団は今日初めて、日の出を共に見る。ご苦労だった、剣士たち。']},
 s8:{pre:['終わらない夜。誰も最後まで行ったことのない道。'],post:['夜明けの光が一瞬差して、また消えた。夜はまだ終わらない。']}
};
for(const id in SJ)['pre','post'].forEach(w=>SJ[id][w].forEach((t,i)=>{if(STORY[id][w][i])STORY[id][w][i][2]=t}));
// 전투 외침 [일본어, 한국어 자막]
const BARK={start:[['行くよ！','간다!'],['夜は、私たちが守る！','밤은 우리가 지킨다!'],['さあ、始めようか。','자, 시작해 볼까.']],
 boss:[['来たな…！','왔구나…!'],['お前が七夜鬼か！','네가 칠야귀냐!']],bossdown:[['終わりだ！','끝이다!'],['安らかに眠れ。','편히 잠들어라.']],
 low:[['まだ…倒れない！','아직… 쓰러지지 않아!'],['こんなところで！','이런 데서!']],evo:[['刃が…目覚めた！','칼날이… 깨어났어!'],['これが、本当の力！','이게 진짜 힘!']],
 lv:[['もっと強く！','더 강하게!'],['まだまだ！','아직이야!'],['見えた！','보였다!']]};

/* ================= 확장 데이터: 융합·연계·비전·각성·무구 도감·세트·도전·난이도 ================= */
// 융합 오의: 진화한 무기 둘 → 하나의 합체 기술 (슬롯이 하나 빈다)
const FUSE=[
 ['flame','wind','화염 선풍','불꽃 회오리가 적을 쫓으며 태운다'],['water','thunder','뇌우','따라다니는 먹구름에서 번개비가 쏟아진다'],['frost','water','빙결 해일','거대한 물결이 지나간 자리를 얼린다'],
 ['blade','moon','월하 참월','초승달 대검이 원을 그리며 베어 나간다'],['kunai','talisman','봉인 쿠나이','표식을 새기고 터지는 쿠나이 폭우'],['lantern','petal','야앵 등롱','등불이 지나간 자리에 벚꽃 결계가 핀다'],
 ['blood','flame','혈염','불타는 피의 인장이 땅을 뒤덮는다'],['thunder','blade','뇌신 대검','번개를 두른 대검이 땅을 가른다'],['wind','kunai','질풍 수리검','돌아오는 수리검이 폭풍처럼 돈다'],
 ['frost','moon','빙월','얼음 달이 돌며 닿는 것을 얼린다'],['petal','water','화우','꽃비가 내려 적을 베고 아군을 치유한다'],['talisman','lantern','백귀야행 부적','등불 부적이 끝없이 적을 쫓는다']
];
const ELEM={flame:'fire',water:'water',thunder:'thunder',kunai:'phys',wind:'wind',frost:'frost',lantern:'fire',talisman:'mark',blade:'phys',petal:'phys',blood:'blood',moon:'mark'};
// 연계 반응 (도감용 설명)
const REACT=[['증발','불 + 물','피해 2배'],['융해','불 + 서리','피해 1.8배'],['과부하','불 + 번개','폭발 범위 피해'],['감전','물 + 번개','주변 4명에게 연쇄 번개'],['빙결','물 + 서리','1.6초 동안 얼어붙음'],['쇄빙','얼어붙은 적 + 베기','피해 2.5배'],['확산','바람 + 불·물·번개','상태를 주변으로 퍼뜨림'],['혈폭','출혈 5중첩 + 치명타','출혈을 한꺼번에 터뜨림'],['각인','표식','받는 모든 피해 +25%']];
// 비전 두루마리 (출진 전 하나 선택)
const ARC={
 fire:['화염의 서','불 속성 피해 +40%'],water:['물의 서','젖음 지속 2배, 반응 시 체력 1 회복'],thun:['번개의 서','감전 연쇄 +3명'],wind:['바람의 서','투사체 속도 +40%, 넉백 강화'],
 frost:['서리의 서','둔화된 적 20% 확률로 빙결'],blood:['피의 서','출혈 피해 2배'],flower:['꽃의 서','초당 회복 2배'],moon:['달의 서','치명타 피해 +50%'],
 shadow:['그림자의 서','투사체 +1, 피해 -10%'],lamp:['등불의 서','획득 범위 2배, 경험치 +20%'],link:['연계의 서','연계 반응 피해 +50%'],combo:['연격의 서','연격이 천천히 끊기고 연격 보너스 2배'],
 greed:['탐욕의 서','금화 +50%, 적 +20%'],asura:['수라의 서','공격력 +40%, 최대 체력 -30%'],wall:['철벽의 서','방어 +5, 이동 속도 -10%'],time:['시간의 서','재사용 대기 -15%'],
 ult:['오의의 서','오의 충전 +60%'],dash:['질주의 서','질주 대기 -50%, 질주 경로에 참격'],luck:['길운의 서','행운 +50%, 상자 보상 증가'],hundred:['백귀의 서','정예 출현 2배, 정예 무구 +2개']
};
const AK=Object.keys(ARC);
// 검사 각성 (각성석 + 금화). 3단계
const AWK=[['오의 개안','오의 피해 +60%, 충전 +15%'],['검의 기억','시작 기술 +2레벨, 고유 보너스 1.5배'],['진명 해방','두 번째 기술을 들고 시작 (짝 무기)']];
const AWK2={kaede:'wind',ren:'water',shizuku:'frost',akane:'moon',genzo:'kunai',yuki:'water',haru:'lantern',kage:'talisman',tsubaki:'petal'};
// 무구 세트
const SETS={
 hong:['홍련','불 속성 피해 +20%','화상 피해 2배, 적 처치 시 5% 확률 폭발'],suryu:['수류','젖음 지속 +50%','반응 시 체력 2 회복'],noesin:['뇌신','번개 피해 +20%','감전 연쇄 +2'],jilpung:['질풍','이동 속도 +10%','질주 대기 -30%'],
 seolhwa:['설화','서리 피해 +20%','빙결 시간 +1초'],yaaeng:['야앵','초당 회복 +0.5','체력 50% 이하에서 회복 2배'],hyeolwol:['혈월','공격력 +12%','처치 시 1% 회복'],wolgwang:['월광','치명타 +8%','치명타 피해 +40%'],
 baekgwi:['백귀','획득 범위 +30%','정예 처치 시 상자 보상 +1'],yagyeong:['야경','최대 체력 +15%','부활 +1회']
};
const SK=Object.keys(SETS);
// 무구 특수 효과
const PROC={heal2:'처치 시 2% 확률로 체력 3 회복',critburn:'치명타가 불을 붙임',dashfire:'질주 경로에 불길',hurtfrost:'피격 시 서리 파문',lvheal:'레벨 업 시 체력 20% 회복',boss20:'보스 피해 +20%',ultbuff:'오의 후 8초간 공격 +30%',
 gemboom:'젬 획득 시 1% 확률 폭발',lowatk:'체력 50% 이하 공격 +25%',react30:'연계 반응 피해 +30%',combo50:'연격 50 이상 이속 +15%',killgold:'처치 시 8% 확률 금화',wet20:'젖은 적 피해 +20%',mark20:'표식 적 피해 +20%',startlv:'시작 무기 +1레벨',revfull:'부활 시 체력 100%'};
const PRK=Object.keys(PROC);
// 무구 도감 120종 (결정적으로 생성: 매번 같은 목록)
const SLOTS=['sword','haori','charm'],SLOTN={sword:'검',haori:'하오리',charm:'부적'};
const GBASE={sword:['타치','우치가타나','와키자시','노다치','쌍검','나기나타','단도','대태도'],haori:['하오리','도복','갑주','망토','가사','두건 하오리','쇄자갑','무녀복'],charm:['여우 방울','수호 부적','염주','등롱 열쇠','붉은 매듭','오마모리','거울 부적','방울 비녀']};
const GPRE=['낡은','곧은','달빛','서리꽃','붉은 달','흑요','천귀살','야화','먹물','등불','벚꽃','뇌운','바람결','혈귀','청염','백야','숯불','이슬','백호','현무'];
const CAT=(()=>{const r=seeded(20261205),out=[];
 SK.forEach((s,si)=>SLOTS.forEach(sl=>out.push({slot:sl,set:s,rar:3,name:`${SETS[s][0]}의 ${pick2(GBASE[sl],r)}`})));
 let n=0;while(out.length<120){const sl=SLOTS[n%3],rar=[0,0,1,1,1,2,2,2,3,4][Math.floor(r()*10)];out.push({slot:sl,rar,name:`${GPRE[Math.floor(r()*GPRE.length)]} ${pick2(GBASE[sl],r)}`});n++}
 out.forEach((it,i)=>{it.i=i;const na=[1,2,2,3,4][it.rar];it.af=[];const pool=AFX.map((a,j)=>j).sort(()=>r()-.5);for(let k=0;k<na;k++)it.af.push([pool[k],+(AFX[pool[k]][2]*(1+it.rar*.35)*(.8+r()*.4)).toFixed(3)]);
  if(it.rar>=3||it.set)it.proc=PRK[Math.floor(r()*PRK.length)];if(it.rar===4)it.name='신품 · '+it.name});
 const seen={};out.forEach(it=>{if(seen[it.name]){seen[it.name]++;it.name+=' '+'壱弐参肆伍'[seen[it.name]-2]}else seen[it.name]=1});
 return out})();
function pick2(a,r){return a[Math.floor(r()*a.length)]}
// 난이도
const DIF=[
 {n:'보통',hp:1,dmg:1,gold:1,col:'#8fd08a',sp:1,at:1,heal:1,eb:0,d:'기본 난이도'},
 {n:'어려움',hp:1.8,dmg:1.3,gold:1.7,col:'#f0c060',sp:1.08,at:.94,heal:1,eb:2,d:'귀신이 빨라진다'},
 {n:'악몽',hp:3,dmg:1.7,gold:3,col:'#ff6a5a',sp:1.14,at:.85,heal:.85,eb:4,d:'정예가 한 마리 더 · 보스가 자주 공격'},
 {n:'지옥',hp:5,dmg:2.2,gold:5,col:'#d04aff',sp:1.2,at:.74,heal:.6,eb:6,d:'정예 특성 둘 · 회복 40% 감소'},
 {n:'나락',hp:6,dmg:2.6,gold:9,col:'#ff2a4a',sp:1.28,at:.62,heal:.4,eb:9,d:'처음부터 분노한 보스 · 부활 없음 · 회복 60% 감소'}];
// 도전 의뢰 (변칙 규칙)
const CHAL=[
 ['noheal','단식 수행','회복 불가',{noheal:1},1500],['swift','폭주하는 밤','적 이동 속도 +35%',{espd:1.35},1200],['solo','외검','무기 슬롯 1칸',{wslot:1},2000],['glass','유리 검사','최대 체력 30%',{hpm:.3},1800],
 ['dark','칠흑','시야가 매우 좁다',{dark:1},1500],['horde','백귀야행','적 수 2배',{horde:2},2500],['twin','쌍귀','보스가 둘',{twin:1},3000],['fast','속전','시간이 1.5배 빠르게 흐른다',{tspd:1.5},1500],
 ['elite','정예 사냥','모든 적이 정예일 확률 10%',{elite:.1},2500],['nolv','무수련','레벨 업 선택지 2개',{choices:2},1800],['curse','저주','받는 피해 2배, 금화 3배',{edmg:2,gold:3},3000],['pure','순검','패시브 사용 불가',{nopas:1},2000]
];
/* 화면 표시용 한글 짧은 이름 (한자 대신) */
const SNW={flame:'화염',water:'물결',thunder:'번개',kunai:'쿠나이',wind:'바람',frost:'서리',lantern:'등불',talisman:'부적',blade:'대검',petal:'꽃잎',blood:'혈인',moon:'월륜'};
const SNP={ember:'불씨',spring:'정화수',drum:'북',shadow:'두건',feather:'짚신',mirror:'거울',incense:'향로',beads:'염주',armorP:'철갑',pin:'비녀',life:'생명',lightP:'달빛'};
for(const k in SNW)if(WP[k])WP[k].k=SNW[k];for(const k in SNP)if(PS[k])PS[k].k=SNP[k];
const FS=f=>(f[2]||'').split(' ').pop().slice(0,3);

/* ================= 그림: 땅·소품·귀신·검사 ================= */
const SPR={};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function shade(hex,a){let h=hex.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);let r=n>>16,g=n>>8&255,b=n&255;const f=a<0?0:255,k=Math.abs(a);r=Math.round(r+(f-r)*k);g=Math.round(g+(f-g)*k);b=Math.round(b+(f-b)*k);return`rgb(${r},${g},${b})`}
// 땅 무늬
function groundPat(st){const k='g'+st.id;if(SPR[k])return SPR[k];const c=mk(512,512),x=c.getContext('2d'),r=seeded(st.id.charCodeAt(1)*131);
 x.fillStyle=st.g[0];x.fillRect(0,0,512,512);
 for(let i=0;i<90;i++){const px=r()*512,py=r()*512,rad=20+r()*80;const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,st.g[1]);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.35;x.fillStyle=g;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){x.setTransform(1,0,0,1,ox,oy);x.fillRect(px-rad,py-rad,rad*2,rad*2)}x.setTransform(1,0,0,1,0,0)}
 x.globalAlpha=1;const snow=st.id==='s5',stone=['s3','s4','s7','s6'].includes(st.id);
 if(stone){x.strokeStyle=snow?'rgba(0,0,0,.15)':'rgba(0,0,0,.35)';x.lineWidth=2;for(let yy=0;yy<512;yy+=64){x.beginPath();x.moveTo(0,yy);x.lineTo(512,yy);x.stroke();for(let xx=(yy/64%2)*48;xx<512;xx+=96){x.beginPath();x.moveTo(xx,yy);x.lineTo(xx,yy+64);x.stroke()}}
  x.fillStyle='rgba(255,255,255,.03)';for(let i=0;i<300;i++)x.fillRect(r()*512,r()*512,2,2)}
 for(let i=0;i<220;i++){const px=r()*512,py=r()*512;
  if(snow){x.fillStyle=`rgba(255,255,255,${.3+r()*.5})`;x.fillRect(px,py,2,2)}
  else if(!stone){x.strokeStyle=`rgba(${st.id==='s2'?'60,110,60':'70,80,50'},${.25+r()*.35})`;x.lineWidth=1.4;x.beginPath();x.moveTo(px,py);x.lineTo(px+rr(-3,3),py-rr(4,10));x.moveTo(px+3,py);x.lineTo(px+rr(0,6),py-rr(3,8));x.stroke()}
  else{x.fillStyle=`rgba(0,0,0,${r()*.25})`;x.beginPath();x.arc(px,py,r()*3+1,0,TAU);x.fill()}}
 if(st.id==='s3'||st.id==='s5')for(let i=0;i<40;i++){x.fillStyle=st.id==='s3'?`rgba(255,170,190,${.25+r()*.4})`:'rgba(220,235,255,.4)';x.beginPath();x.ellipse(r()*512,r()*512,3,1.8,r()*3,0,TAU);x.fill()}
 return SPR[k]=c}
// 소품
function propSpr(kind){if(SPR['p'+kind])return SPR['p'+kind];let c,x;
 switch(kind){
  case'lantern':c=mk(60,110);x=c.getContext('2d');x.fillStyle='#2a2626';x.fillRect(22,70,16,36);x.fillRect(12,100,36,8);x.fillRect(14,60,32,10);x.fillStyle='#3a3434';x.beginPath();x.moveTo(6,32);x.lineTo(30,14);x.lineTo(54,32);x.fill();x.fillRect(16,32,28,28);x.fillStyle='#ffcf7a';x.fillRect(22,38,16,16);break;
  case'rock':c=mk(70,50);x=c.getContext('2d');x.fillStyle='#2a2628';x.beginPath();x.moveTo(4,46);x.quadraticCurveTo(10,10,36,8);x.quadraticCurveTo(64,10,66,46);x.fill();x.fillStyle='rgba(255,255,255,.08)';x.beginPath();x.moveTo(14,30);x.quadraticCurveTo(24,14,40,14);x.lineTo(36,22);x.fill();break;
  case'torii':c=mk(160,150);x=c.getContext('2d');x.fillStyle='#a8201e';x.fillRect(28,30,14,118);x.fillRect(118,30,14,118);x.fillRect(16,52,128,10);x.fillStyle='#1a0a0a';x.beginPath();x.moveTo(0,20);x.quadraticCurveTo(80,32,160,20);x.lineTo(160,32);x.quadraticCurveTo(80,42,0,32);x.fill();x.fillStyle='#c82a28';x.fillRect(6,32,148,8);break;
  case'bamboo':c=mk(40,240);x=c.getContext('2d');for(let i=0;i<3;i++){const bx=6+i*12;x.fillStyle=['#2c4a2a','#365a30','#22401f'][i];x.fillRect(bx,0,8,240);x.fillStyle='rgba(0,0,0,.35)';for(let y=20+i*13;y<240;y+=46)x.fillRect(bx-1,y,10,3)}break;
  case'tree':c=mk(180,200);x=c.getContext('2d');x.fillStyle='#2a1a18';x.fillRect(82,110,16,90);x.fillStyle='#e8a0b8';for(let i=0;i<40;i++){x.globalAlpha=.55;x.beginPath();x.arc(90+rr(-70,70),70+rr(-55,45),rr(12,26),0,TAU);x.fill()}x.globalAlpha=1;break;
  case'grave':c=mk(40,60);x=c.getContext('2d');x.fillStyle='#4a4848';x.fillRect(8,10,24,48);x.fillStyle='#5a5858';x.fillRect(6,6,28,8);x.fillStyle='#222';x.font='16px serif';x.fillText('墓',12,40);break;
  case'pine':c=mk(110,160);x=c.getContext('2d');x.fillStyle='#2a1a18';x.fillRect(50,120,10,40);for(let i=0;i<4;i++){x.fillStyle=i%2?'#1e3a2e':'#244436';x.beginPath();x.moveTo(55,10+i*24);x.lineTo(10+i*2,70+i*22);x.lineTo(100-i*2,70+i*22);x.fill();x.fillStyle='#f4f8fb';x.beginPath();x.moveTo(55,10+i*24);x.lineTo(35,36+i*24);x.lineTo(75,36+i*24);x.fill()}break;
 }
 return SPR['p'+kind]=c}
const PROPS={s1:['lantern','rock','grave','lantern'],s2:['bamboo','bamboo','rock','lantern'],s3:['tree','lantern','lantern','rock'],s4:['torii','lantern','rock','grave'],s5:['pine','pine','lantern','rock'],s6:['grave','torii','rock','lantern'],s7:['torii','lantern','grave','rock'],s8:['torii','grave','lantern','rock']};
// 귀신 스프라이트 (먹선 실루엣 + 빛나는 눈)
function enemySpr(type,col,elite,flash){const key=`e${type}${col}${elite?1:0}${flash?1:0}`;if(SPR[key])return SPR[key];const E=EN[type],r=E.r*(elite?1.6:1),S=Math.ceil(r*3.2),c=mk(S,S),x=c.getContext('2d');x.translate(S/2,S/2);const u=r/14;x.scale(u,u);
 const body=flash?'#fff':col,dark=flash?'#ddd':shade(col,-.55),eye=flash?'#fff':(elite?'#ffe066':'#ff3a2a');
 const grad=y=>{const g=x.createLinearGradient(0,-18,0,18);g.addColorStop(0,flash?'#fff':shade(col,.15));g.addColorStop(1,dark);return g};
 x.lineJoin='round';x.lineWidth=1.6;x.strokeStyle=flash?'#fff':'#0a0606';
 const eyes=(ex,ey,sp,s=1.6)=>{x.shadowColor=eye;x.shadowBlur=8;x.fillStyle=eye;x.beginPath();x.ellipse(ex-sp,ey,s,s*.7,.3,0,TAU);x.ellipse(ex+sp,ey,s,s*.7,-.3,0,TAU);x.fill();x.shadowBlur=0};
 if(elite&&!flash){x.shadowColor='#ffcc33';x.shadowBlur=18}
 switch(E.s){
  case'lesser':x.fillStyle=grad();x.beginPath();x.moveTo(-9,16);x.quadraticCurveTo(-12,-2,-4,-6);x.quadraticCurveTo(0,-8,6,-5);x.quadraticCurveTo(12,0,9,16);x.closePath();x.fill();x.stroke();
   x.beginPath();x.arc(1,-10,6.5,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(3,-16);x.lineTo(5,-22);x.lineTo(6,-15);x.fill();
   x.beginPath();x.moveTo(-8,0);x.quadraticCurveTo(-16,8,-13,16);x.moveTo(8,0);x.quadraticCurveTo(15,6,14,15);x.lineWidth=3;x.strokeStyle=dark;x.stroke();eyes(1,-10,2.6,1.4);break;
  case'crawler':x.fillStyle=grad();x.beginPath();x.ellipse(0,4,14,7,0,0,TAU);x.fill();x.stroke();x.strokeStyle=dark;x.lineWidth=2.4;for(const s of[-1,1])for(const k of[-8,0,8]){x.beginPath();x.moveTo(k,4);x.quadraticCurveTo(k+s*3,12,k+s*6,15);x.stroke()}
   x.fillStyle=grad();x.strokeStyle='#0a0606';x.lineWidth=1.6;x.beginPath();x.arc(11,-1,6,0,TAU);x.fill();x.stroke();eyes(12,-2,2.2,1.3);x.fillStyle='#eee';for(let k=0;k<4;k++)x.fillRect(8+k*2,2,1,2.5);break;
  case'bat':x.fillStyle=grad();x.beginPath();x.moveTo(0,-3);x.lineTo(-17,-9);x.lineTo(-12,0);x.lineTo(-16,6);x.lineTo(-5,3);x.lineTo(0,8);x.lineTo(5,3);x.lineTo(16,6);x.lineTo(12,0);x.lineTo(17,-9);x.closePath();x.fill();x.stroke();eyes(0,-1,2.2,1.2);break;
  case'ghost':{x.globalAlpha=flash?1:.86;const g=x.createLinearGradient(0,-16,0,18);g.addColorStop(0,flash?'#fff':shade(col,.3));g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(-11,4);x.quadraticCurveTo(-12,-16,0,-16);x.quadraticCurveTo(12,-16,11,4);x.quadraticCurveTo(8,10,10,18);x.quadraticCurveTo(4,12,0,18);x.quadraticCurveTo(-4,12,-10,18);x.quadraticCurveTo(-8,10,-11,4);x.fill();
   x.globalAlpha=1;x.fillStyle='#111';x.beginPath();x.ellipse(-4,-6,2.4,3.4,0,0,TAU);x.ellipse(4,-6,2.4,3.4,0,0,TAU);x.ellipse(0,2,2,3,0,0,TAU);x.fill();eyes(0,-6,4,.9);break}
  case'oni':x.fillStyle=grad();x.beginPath();x.moveTo(-12,17);x.quadraticCurveTo(-15,-4,-7,-8);x.lineTo(7,-8);x.quadraticCurveTo(15,-4,12,17);x.closePath();x.fill();x.stroke();
   x.beginPath();x.arc(0,-11,7.5,0,TAU);x.fill();x.stroke();x.fillStyle=flash?'#fff':'#e8dcc0';x.beginPath();x.moveTo(-5,-16);x.lineTo(-8,-25);x.lineTo(-2,-17);x.moveTo(5,-16);x.lineTo(8,-25);x.lineTo(2,-17);x.fill();
   x.fillStyle='#eee';x.fillRect(-3.5,-7,1.6,3);x.fillRect(2,-7,1.6,3);eyes(0,-12,3.2,1.6);x.strokeStyle='#3a2a1a';x.lineWidth=4;x.beginPath();x.moveTo(12,4);x.lineTo(19,-12);x.stroke();break;
  case'spider':x.strokeStyle=dark;x.lineWidth=2;for(const s of[-1,1])for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*10,-8+k*5,s*17,-2+k*6);x.stroke()}x.fillStyle=grad();x.strokeStyle='#0a0606';x.lineWidth=1.6;x.beginPath();x.ellipse(0,5,9,10,0,0,TAU);x.fill();x.stroke();
   x.beginPath();x.arc(0,-7,6,0,TAU);x.fill();x.stroke();x.fillStyle='#c8282e';x.beginPath();x.moveTo(0,1);x.lineTo(-3,6);x.lineTo(0,11);x.lineTo(3,6);x.fill();eyes(0,-8,2.4,1.2);eyes(0,-5,1.2,.8);break;
  case'fox':{const g=x.createRadialGradient(0,0,0,0,0,16);g.addColorStop(0,flash?'#fff':'#fff0c0');g.addColorStop(.4,flash?'#fff':col);g.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,16,0,TAU);x.fill();
   x.fillStyle=flash?'#fff':shade(col,-.2);x.beginPath();x.moveTo(-7,-6);x.lineTo(-9,-15);x.lineTo(-2,-8);x.moveTo(7,-6);x.lineTo(9,-15);x.lineTo(2,-8);x.fill();for(const s of[-1,0,1]){x.beginPath();x.moveTo(0,6);x.quadraticCurveTo(s*12,14,s*8,20);x.lineTo(s*4,12);x.fill()}x.fillStyle='#1a0a00';x.beginPath();x.ellipse(-3,-2,1.6,.9,.4,0,TAU);x.ellipse(3,-2,1.6,.9,-.4,0,TAU);x.fill();break}
  case'husk':x.fillStyle=grad();x.beginPath();x.moveTo(-13,17);x.lineTo(-14,-6);x.lineTo(-7,-12);x.lineTo(7,-12);x.lineTo(14,-6);x.lineTo(13,17);x.closePath();x.fill();x.stroke();
   x.fillStyle=flash?'#fff':shade(col,.25);for(let k=0;k<3;k++)x.fillRect(-12,-3+k*6,24,3);x.fillStyle=flash?'#fff':'#8a1a1a';x.beginPath();x.ellipse(0,-12,5,2.4,0,0,TAU);x.fill();
   x.strokeStyle=flash?'#fff':'#c8ccd8';x.lineWidth=2.4;x.beginPath();x.moveTo(13,10);x.lineTo(20,-20);x.stroke();x.shadowColor='#ff3a2a';x.shadowBlur=10;x.fillStyle='#ff3a2a';x.beginPath();x.arc(0,-12,1.6,0,TAU);x.fill();x.shadowBlur=0;break;
 }
 return SPR[key]=c}
// 원형 초상 토큰
function tokenSpr(imgName,size,ring){const key='t'+imgName+size;if(SPR[key])return SPR[key];const im=img(imgName);if(!im.complete||!im.naturalWidth)return null;
 const c=mk(size,size),x=c.getContext('2d');x.save();x.beginPath();x.arc(size/2,size/2,size/2-3,0,TAU);x.clip();const s=size/(im.naturalWidth*.62);x.drawImage(im,size/2-im.naturalWidth*s/2,-im.naturalHeight*s*.03,im.naturalWidth*s,im.naturalHeight*s);x.restore();
 x.lineWidth=3;x.strokeStyle=ring;x.beginPath();x.arc(size/2,size/2,size/2-2,0,TAU);x.stroke();return SPR[key]=c}
// 그림에서 잘라 낸 전투용 스프라이트 (가장자리를 부드럽게 지운 타원)
function cutSpr(name,W,H,fx,fy,fw,fh,flash){const key=`c${name}${W}${H}${flash?1:0}`;if(SPR[key])return SPR[key];const im=img(name);if(!im.complete||!im.naturalWidth)return null;
 W=Math.round(W);H=Math.round(H);const c=mk(W,H),x=c.getContext('2d'),sw=im.naturalWidth*fw,sh=im.naturalHeight*fh,s=Math.max(W/sw,H/sh);
 x.drawImage(im,im.naturalWidth*fx,im.naturalHeight*fy,sw,sh,(W-sw*s)/2,0,sw*s,sh*s);
 x.globalCompositeOperation='destination-in';x.save();x.translate(W/2,H*.48);x.scale(1,H/W);const g=x.createRadialGradient(0,0,W*.26,0,0,W*.5);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.7,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-W,-W,W*2,W*2);x.restore();
 x.globalCompositeOperation='source-atop';if(flash){x.fillStyle='rgba(255,255,255,.75)';x.fillRect(0,0,W,H)}else{const rg=x.createLinearGradient(0,0,W,H);rg.addColorStop(0,'rgba(255,240,210,.12)');rg.addColorStop(.5,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=rg;x.fillRect(0,0,W,H)}
 return SPR[key]=c}
const IMGE={lesser:['i_mask',.12,.04,.76,.78],oni:['i_oni',.08,.04,.84,.82],husk:['x_armor',.24,.06,.52,.56],giant:['x_white',.12,.08,.76,.74],snow:['x_snow',.28,.04,.44,.46],ghost:['x_flower',.26,.02,.46,.46]};
// 드롭 아이템 (도깨비불 영혼석·엽전·주먹밥·보물함·방울·부적·모래시계)
function itemSpr(kind,tier=0){const key=`i${kind}${tier}`;if(SPR[key])return SPR[key];let c,x;
 switch(kind){
  case'soul':{const col=['#4af0e0','#8a7aff','#ff4a6a','#ffd24a'][tier],S=[30,36,44,60][tier];c=mk(S,S*1.4);x=c.getContext('2d');const cxp=S/2,cyp=S*.85,r=S*.28;
   const g=x.createRadialGradient(cxp,cyp,0,cxp,cyp,S*.5);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.55;x.fillStyle=g;x.fillRect(0,0,S,S*1.4);x.globalAlpha=1;
   const fg=x.createLinearGradient(0,cyp-S*.75,0,cyp+r);fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(.35,col);fg.addColorStop(1,'#ffffff');x.fillStyle=fg;
   x.beginPath();x.moveTo(cxp,cyp-S*.78);x.bezierCurveTo(cxp+r*.3,cyp-S*.4,cxp+r*1.25,cyp-r*.4,cxp+r,cyp+r*.2);x.arc(cxp,cyp+r*.2,r,0,Math.PI);x.bezierCurveTo(cxp-r*1.2,cyp-r*.6,cxp-r*.1,cyp-S*.35,cxp,cyp-S*.78);x.fill();
   x.fillStyle='#fff';x.globalAlpha=.9;x.beginPath();x.ellipse(cxp,cyp+r*.25,r*.45,r*.55,0,0,TAU);x.fill();break}
  case'coin':{c=mk(30,30);x=c.getContext('2d');const g=x.createRadialGradient(11,10,2,15,15,15);g.addColorStop(0,'#fff2b0');g.addColorStop(.5,'#e0b040');g.addColorStop(1,'#8a5a10');x.fillStyle=g;x.beginPath();x.arc(15,15,13,0,TAU);x.fill();
   x.strokeStyle='#6a4008';x.lineWidth=1.5;x.beginPath();x.arc(15,15,10.5,0,TAU);x.stroke();x.fillStyle='#3a2408';x.fillRect(12,12,6,6);x.fillStyle='#6a4008';x.font='bold 7px serif';x.textAlign='center';x.fillText('寶',15,10);x.fillText('通',15,25);break}
  case'food':{c=mk(36,34);x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(18,30,13,3,0,0,TAU);x.fill();const g=x.createLinearGradient(0,2,0,30);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d8d0c0');x.fillStyle=g;
   x.beginPath();x.moveTo(18,3);x.quadraticCurveTo(22,3,31,22);x.quadraticCurveTo(34,29,27,29);x.lineTo(9,29);x.quadraticCurveTo(2,29,5,22);x.quadraticCurveTo(14,3,18,3);x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.stroke();
   x.fillStyle='#1a2a1a';x.fillRect(11,18,14,11);x.fillStyle='rgba(120,180,120,.25)';x.fillRect(11,18,14,2);x.fillStyle='#2a2a2a';[[14,9],[20,12],[17,14]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,1,.6,.5,0,TAU);x.fill()});break}
  case'chest':{const big=tier,W=big?64:46,H=big?50:36;c=mk(W+20,H+24);x=c.getContext('2d');x.translate(10,14);const g=x.createRadialGradient(W/2,H/2,4,W/2,H/2,W);g.addColorStop(0,'rgba(255,210,120,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-10,-14,W+20,H+24);
   const lg=x.createLinearGradient(0,0,0,H);lg.addColorStop(0,'#b02a20');lg.addColorStop(1,'#4a0c08');x.fillStyle=lg;x.fillRect(0,H*.32,W,H*.68);x.fillStyle='#8a1a14';x.beginPath();x.moveTo(0,H*.34);x.quadraticCurveTo(W/2,-H*.12,W,H*.34);x.fill();
   x.fillStyle='#e0b040';x.fillRect(0,H*.3,W,3);x.fillRect(0,H-3,W,3);[0,W-5].forEach(a=>x.fillRect(a,H*.3,5,H*.7));x.fillRect(W/2-6,H*.38,12,14);x.fillStyle='#3a1a08';x.fillRect(W/2-2,H*.44,4,6);
   if(big){x.fillStyle='#ffe08a';x.font=`bold ${H*.3}px serif`;x.textAlign='center';x.fillText('鬼',W/2,H*.92)}break}
  case'bell':{c=mk(30,36);x=c.getContext('2d');x.strokeStyle='#c8282e';x.lineWidth=3;x.beginPath();x.moveTo(15,2);x.lineTo(15,9);x.stroke();const g=x.createRadialGradient(11,15,2,15,20,14);g.addColorStop(0,'#fff2b0');g.addColorStop(.5,'#e0b040');g.addColorStop(1,'#7a4a10');x.fillStyle=g;x.beginPath();x.arc(15,21,12,0,TAU);x.fill();x.fillStyle='#3a2408';x.fillRect(9,23,12,2.5);x.beginPath();x.arc(15,27,2.4,0,TAU);x.fill();break}
  case'ofuda':{c=mk(26,44);x=c.getContext('2d');x.fillStyle='#f4ecd0';x.beginPath();x.moveTo(3,2);x.lineTo(23,2);x.quadraticCurveTo(25,22,22,42);x.lineTo(4,42);x.quadraticCurveTo(1,22,3,2);x.fill();x.strokeStyle='#c8282e';x.lineWidth=1.5;x.strokeRect(6,5,14,34);
   x.fillStyle='#1a1010';x.font='bold 10px serif';x.textAlign='center';x.fillText('急',13,17);x.fillText('滅',13,29);x.fillStyle='#c8282e';x.beginPath();x.arc(13,36,2.6,0,TAU);x.fill();break}
  case'clock':{c=mk(30,40);x=c.getContext('2d');x.fillStyle='#5a3a1a';x.fillRect(3,2,24,4);x.fillRect(3,34,24,4);x.fillRect(4,6,3,28);x.fillRect(23,6,3,28);x.fillStyle='rgba(190,240,255,.35)';x.beginPath();x.moveTo(8,7);x.lineTo(22,7);x.lineTo(15,20);x.lineTo(22,33);x.lineTo(8,33);x.lineTo(15,20);x.fill();
   x.fillStyle='#9ad8f0';x.beginPath();x.moveTo(10,33);x.lineTo(20,33);x.lineTo(15,26);x.fill();x.beginPath();x.moveTo(12,11);x.lineTo(18,11);x.lineTo(15,17);x.fill();break}
 }
 return SPR[key]=c}

/* ================= 고품질 스프라이트: 선정 이미지 기반 ================= */
// 이미지 준비 여부
const ready=n=>{const i=img(n);return i.complete&&i.naturalWidth>0};
// 검사 전투 스프라이트: 상반신을 오려 내고 가장자리를 먹번짐처럼 흐리게, 테두리 빛
function heroSpr(hk,flash){const key='H'+hk+(flash?1:0);if(SPR[key])return SPR[key];const h=HU[hk];if(!ready(h.img))return null;const im=img(h.img);
 const W=120,H=150,c=mk(W+24,H+24),x=c.getContext('2d');
 // 몸 뒤 오라
 const g0=x.createRadialGradient(c.width/2,c.height*.55,10,c.width/2,c.height*.55,c.width*.6);g0.addColorStop(0,h.col+'cc');g0.addColorStop(1,'rgba(0,0,0,0)');
 const t=mk(W,H),tx=t.getContext('2d');const sw=im.naturalWidth*.78,sh=sw*H/W,sx=(im.naturalWidth-sw)/2,sy=im.naturalHeight*.02;tx.drawImage(im,sx,sy,sw,sh,0,0,W,H);
 tx.globalCompositeOperation='destination-in';tx.save();tx.translate(W/2,H*.44);tx.scale(1,1.3);const m=tx.createRadialGradient(0,0,W*.2,0,0,W*.5);m.addColorStop(0,'#000');m.addColorStop(.7,'rgba(0,0,0,.9)');m.addColorStop(1,'rgba(0,0,0,0)');tx.fillStyle=m;tx.fillRect(-W,-H,W*2,H*2);tx.restore();
 if(flash){tx.globalCompositeOperation='source-atop';tx.fillStyle='rgba(255,255,255,.75)';tx.fillRect(0,0,W,H)}
 x.fillStyle=g0;x.fillRect(0,0,c.width,c.height);x.shadowColor=h.col;x.shadowBlur=14;x.drawImage(t,12,12);x.shadowBlur=0;
 return SPR[key]=c}
// 귀신 스프라이트: 오니 탈·귀신 그림을 잘라 연기 테두리와 붉은 기운을 입힌다
const EIMG={lesser:['i_mask',.18,.12,.64,.64,'grayscale(.6) brightness(.85)'],crawler:['i_oni',.12,.14,.76,.62,'hue-rotate(250deg) brightness(.7)'],bat:['i_oni',.12,.14,.76,.62,'hue-rotate(190deg) saturate(1.4) brightness(.75)'],
 ghost:['i_fox',.18,.06,.64,.6,'grayscale(.4) brightness(1.1)'],oni:['i_oni',.12,.14,.76,.62,''],spider:['x_neon',.28,.12,.44,.4,'hue-rotate(80deg) saturate(.8)'],fox:['i_fox',.18,.06,.64,.6,'sepia(.6) saturate(3) hue-rotate(-20deg)'],
 husk:['x_armor',.24,.18,.52,.52,'brightness(.9)'],snow:['i_mask',.18,.12,.64,.64,'sepia(1) hue-rotate(170deg) saturate(1.6) brightness(1.15)'],giant:['x_white',.16,.08,.68,.62,'sepia(.5) hue-rotate(-30deg) saturate(2) brightness(.8)']};
function enemyImgSpr(type,elite,flash){const key=`E${type}${elite?1:0}${flash?1:0}`;if(SPR[key])return SPR[key];const d=EIMG[type];if(!d||!ready(d[0]))return null;const im=img(d[0]),E=EN[type];
 const r=E.r*(elite?1.6:1)*1.7,S=Math.ceil(r*2.9),c=mk(S,S),x=c.getContext('2d'),cxp=S/2;
 // 연기 오라
 const aura=elite?'rgba(255,200,40,':type==='snow'||type==='ghost'?'rgba(160,220,255,':'rgba(200,20,30,';
 for(let i=0;i<14;i++){const a=i/14*TAU,rr2=r*(1.05+((i*37)%7)/14),g=x.createRadialGradient(cxp+Math.cos(a)*r*.35,cxp+Math.sin(a)*r*.35,0,cxp+Math.cos(a)*r*.35,cxp+Math.sin(a)*r*.35,rr2*.75);g.addColorStop(0,aura+'.35)');g.addColorStop(1,aura+'0)');x.fillStyle=g;x.fillRect(0,0,S,S)}
 const t=mk(Math.ceil(r*2),Math.ceil(r*2)),tx=t.getContext('2d'),w=t.width;if(d[5])tx.filter=d[5];tx.drawImage(im,im.naturalWidth*d[1],im.naturalHeight*d[2],im.naturalWidth*d[3],im.naturalHeight*d[4],0,0,w,w);tx.filter='none';
 tx.globalCompositeOperation='destination-in';const m=tx.createRadialGradient(w/2,w/2,w*.22,w/2,w/2,w*.5);m.addColorStop(0,'#000');m.addColorStop(.75,'rgba(0,0,0,.8)');m.addColorStop(1,'rgba(0,0,0,0)');tx.fillStyle=m;tx.fillRect(0,0,w,w);
 if(flash){tx.globalCompositeOperation='source-atop';tx.fillStyle='rgba(255,255,255,.8)';tx.fillRect(0,0,w,w)}
 x.globalAlpha=type==='ghost'?.85:1;x.drawImage(t,cxp-w/2,cxp-w/2);x.globalAlpha=1;
 if(elite){x.strokeStyle='rgba(255,210,80,.8)';x.lineWidth=2.5;x.beginPath();x.arc(cxp,cxp,r*.98,0,TAU);x.stroke()}
 return SPR[key]=c}
// 보스 몸체: 원형이 아닌 일그러진 영기 테두리
function bossSpr(name,r,col){const key='B'+name+r;if(SPR[key])return SPR[key];if(!ready(name))return null;const im=img(name),S=Math.ceil(r*3.2),c=mk(S,S),x=c.getContext('2d'),w=Math.ceil(r*2.5),t=mk(w,w),tx=t.getContext('2d');
 const sw=im.naturalWidth*.8;tx.drawImage(im,(im.naturalWidth-sw)/2,im.naturalHeight*.04,sw,sw,0,0,w,w);tx.globalCompositeOperation='destination-in';const m=tx.createRadialGradient(w/2,w/2,w*.25,w/2,w/2,w*.5);m.addColorStop(0,'#000');m.addColorStop(.8,'rgba(0,0,0,.85)');m.addColorStop(1,'rgba(0,0,0,0)');tx.fillStyle=m;tx.fillRect(0,0,w,w);
 x.shadowColor=col;x.shadowBlur=30;x.drawImage(t,(S-w)/2,(S-w)/2);return SPR[key]=c}
// 빛 텍스처
function glowSpr(col,n=64){const key='G'+col+n;if(SPR[key])return SPR[key];const c=mk(n,n),x=c.getContext('2d'),g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n);return SPR[key]=c}
// 영혼 결정 (경험치)
const GEMC=[['#3fe6d0','#0a5a60'],['#8a7aff','#2a1a7a'],['#ff4a6a','#6a0a1a'],['#ffd24a','#7a4a0a']];
function gemSpr(t){const key='J'+t;if(SPR[key])return SPR[key];const[c1,c2]=GEMC[t],s=[14,17,21,26][t],S=s*4,c=mk(S,S),x=c.getContext('2d'),m=S/2;
 const g=x.createRadialGradient(m,m,0,m,m,S/2);g.addColorStop(0,c1+'aa');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S);
 const P=[[0,-s],[s*.62,-s*.25],[s*.45,s*.75],[-s*.45,s*.75],[-s*.62,-s*.25]];x.translate(m,m);
 const fg=x.createLinearGradient(-s,-s,s,s);fg.addColorStop(0,'#ffffff');fg.addColorStop(.35,c1);fg.addColorStop(1,c2);x.fillStyle=fg;x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(0,-s);x.lineTo(s*.62,-s*.25);x.lineTo(0,s*.1);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.moveTo(0,s*.1);x.lineTo(s*.45,s*.75);x.lineTo(-s*.45,s*.75);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1;x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(-s*.2,-s*.45,s*.12,0,TAU);x.fill();return SPR[key]=c}
// 아이템
function itemSpr(k){const key='I'+k;if(SPR[key])return SPR[key];const S=64,c=mk(S,S),x=c.getContext('2d');x.translate(32,34);
 const sh=()=>{x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,20,16,5,0,0,TAU);x.fill()};
 switch(k){
  case'food':sh();{const g=x.createLinearGradient(0,-18,0,16);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d8d0c0');x.fillStyle=g;x.beginPath();x.moveTo(0,-18);x.quadraticCurveTo(6,-18,17,4);x.quadraticCurveTo(22,15,10,16);x.lineTo(-10,16);x.quadraticCurveTo(-22,15,-17,4);x.quadraticCurveTo(-6,-18,0,-18);x.fill();
   x.fillStyle='rgba(170,160,140,.5)';for(let i=0;i<26;i++){x.beginPath();x.ellipse(rr(-12,12),rr(-10,10),1.6,.8,R()*3,0,TAU);x.fill()}const n=x.createLinearGradient(-10,0,10,0);n.addColorStop(0,'#0e2a14');n.addColorStop(.5,'#2a4a2a');n.addColorStop(1,'#0e2a14');x.fillStyle=n;x.fillRect(-11,3,22,13);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(-11,4,22,2);x.fillStyle='#e0402a';x.beginPath();x.arc(0,-4,3,0,TAU);x.fill()}break;
  case'coin':sh();{const g=x.createRadialGradient(-5,-6,2,0,0,16);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#e0b040');g.addColorStop(1,'#8a5a10');x.fillStyle=g;x.beginPath();x.arc(0,0,15,0,TAU);x.fill();x.strokeStyle='#6a4008';x.lineWidth=2;x.beginPath();x.arc(0,0,12,0,TAU);x.stroke();x.fillStyle='#3a2408';x.fillRect(-3.5,-3.5,7,7);x.fillStyle='#6a4008';x.font='bold 8px serif';x.textAlign='center';x.fillText('寛',0,-6);x.fillText('永',0,12);x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(-6,-8,4,2,-.6,0,TAU);x.fill()}break;
  case'chest':x.translate(0,-2);sh();{const g=x.createLinearGradient(0,-14,0,16);g.addColorStop(0,'#3a1010');g.addColorStop(1,'#120404');x.fillStyle=g;x.fillRect(-20,-6,40,22);x.fillStyle='#2a0808';x.beginPath();x.moveTo(-21,-6);x.quadraticCurveTo(0,-22,21,-6);x.fill();x.fillStyle='rgba(255,255,255,.12)';x.fillRect(-18,-4,36,3);
   x.fillStyle='#d9a441';[[-21,-8],[15,-8],[-21,12],[15,12]].forEach(([a,b])=>x.fillRect(a,b,6,6));x.fillRect(-21,-7,42,2.5);x.fillRect(-4,-3,8,9);x.fillStyle='#3a2408';x.fillRect(-1.5,0,3,4);x.strokeStyle='#c8282e';x.lineWidth=2;x.beginPath();x.moveTo(0,6);x.quadraticCurveTo(4,14,2,20);x.moveTo(0,6);x.quadraticCurveTo(-4,14,-2,20);x.stroke()}break;
  case'bell':sh();{x.strokeStyle='#c8282e';x.lineWidth=3;x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(-6,-26,0,-30);x.stroke();const g=x.createRadialGradient(-5,-7,2,0,0,15);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#e8b84a');g.addColorStop(1,'#7a4a0a');x.fillStyle=g;x.beginPath();x.arc(0,-2,14,0,TAU);x.fill();x.fillStyle='#3a2008';x.fillRect(-11,1,22,2.5);x.beginPath();x.arc(0,7,3,0,TAU);x.fill()}break;
  case'ofuda':sh();{x.rotate(-.12);const g=x.createLinearGradient(0,-20,0,20);g.addColorStop(0,'#fbf4dc');g.addColorStop(1,'#e2d4ae');x.fillStyle=g;x.fillRect(-10,-22,20,42);x.strokeStyle='#c8282e';x.lineWidth=1.5;x.strokeRect(-8,-20,16,38);x.fillStyle='#c8282e';x.font='bold 13px serif';x.textAlign='center';x.fillText('封',0,-4);x.fillStyle='#1a1010';x.font='9px serif';x.fillText('急急如律令',0,10)}break;
  case'clock':sh();{x.fillStyle='#5a3a1a';x.fillRect(-13,-20,26,4);x.fillRect(-13,16,26,4);x.fillRect(-12,-17,3,34);x.fillRect(9,-17,3,34);x.fillStyle='rgba(200,240,255,.35)';x.beginPath();x.moveTo(-8,-16);x.lineTo(8,-16);x.lineTo(1,0);x.lineTo(8,16);x.lineTo(-8,16);x.lineTo(-1,0);x.closePath();x.fill();x.fillStyle='#e8d090';x.beginPath();x.moveTo(-5,-12);x.lineTo(5,-12);x.lineTo(0,-3);x.fill();x.beginPath();x.moveTo(-7,15);x.lineTo(7,15);x.lineTo(0,8);x.fill()}break;
  case'lantern':{const g=x.createRadialGradient(0,0,2,0,0,30);g.addColorStop(0,'rgba(255,220,140,.9)');g.addColorStop(1,'rgba(255,120,0,0)');x.fillStyle=g;x.fillRect(-32,-32,64,64);x.fillStyle='#1a0a06';x.fillRect(-7,-16,14,3);x.fillRect(-7,13,14,3);const b=x.createLinearGradient(-10,0,10,0);b.addColorStop(0,'#c83a1a');b.addColorStop(.5,'#ffb060');b.addColorStop(1,'#c83a1a');x.fillStyle=b;x.beginPath();x.ellipse(0,0,10,14,0,0,TAU);x.fill();x.strokeStyle='rgba(80,20,0,.5)';for(let i=-9;i<12;i+=5){x.beginPath();x.moveTo(-9,i);x.quadraticCurveTo(0,i+1.5,9,i);x.stroke()}x.fillStyle='#3a0a00';x.font='bold 9px serif';x.textAlign='center';x.fillText('灯',0,3)}break;
  case'kunai':x.rotate(Math.PI/2);{const g=x.createLinearGradient(-4,0,4,0);g.addColorStop(0,'#6a7080');g.addColorStop(.5,'#f4f6ff');g.addColorStop(1,'#5a6070');x.fillStyle=g;x.beginPath();x.moveTo(0,-22);x.lineTo(6,-4);x.lineTo(0,0);x.lineTo(-6,-4);x.closePath();x.fill();x.fillStyle='#2a1a14';x.fillRect(-2,0,4,14);x.strokeStyle='#d9a441';x.lineWidth=2;x.beginPath();x.arc(0,18,4,0,TAU);x.stroke()}break;
  case'tal':{x.rotate(-.2);x.fillStyle='#f6eed4';x.fillRect(-7,-15,14,30);x.fillStyle='#c8282e';x.font='bold 11px serif';x.textAlign='center';x.fillText('滅',0,4);x.strokeStyle='#c8282e';x.strokeRect(-5,-13,10,26)}break;
 }
 return SPR[key]=c}
// 반응 한자 도장
const RKJ={'증발':'蒸','융해':'融','과부하':'爆','감전':'雷','빙결':'凍','쇄빙':'砕','확산':'散','혈폭':'血'};

/* ================= 전투 애니메이션 리그: 검사 ================= */
// 검사 외형 (초상 그림과 맞춘 색·머리·무기)
const RIG={
 kaede:{skin:'#f3d6c0',hair:'#24161a',hs:'pony',haori:'#b8282e',hp:'sakura',hp2:'#ffd0dc',kimono:'#1e2340',obi:'#d9a441',hakama:'#2a2632',wp:'katana',acc:['flower'],ac:'#ff6a8a',edge:'#ffb08a'},
 ren:{skin:'#f1d8c6',hair:'#eceef6',hs:'spiky',haori:'#eef2fa',hp:'wave',hp2:'#5a7ab0',kimono:'#20283a',obi:'#c8a040',hakama:'#2a3040',wp:'katana',acc:['pauldron'],ac:'#d9a441',edge:'#fff6a0'},
 shizuku:{skin:'#f0d8ca',hair:'#1a1c26',hs:'long',haori:'#5a8088',hp:'wave',hp2:'#cfeff0',kimono:'#2a3a40',obi:'#9ad8d8',hakama:'#3a4048',wp:'katana',acc:[],edge:'#a8f0ff'},
 akane:{skin:'#f2d2bc',hair:'#1c1418',hs:'bun',haori:'#2a4a8a',hp:'plain',hp2:'#fff',kimono:'#eef0f6',obi:'#c8282e',hakama:'#1e2a4a',wp:'odachi',acc:['pauldron','ribbon'],ac:'#c8282e',edge:'#ffd2a0'},
 genzo:{skin:'#f4dccc',hair:'#14121a',hs:'bob',haori:'#8a1a22',hp:'kanji',hp2:'#d9a441',kimono:'#16141c',obi:'#f0e8d8',hakama:'#1a1820',wp:'katana',acc:['flower'],ac:'#e8283a',edge:'#c8ffe0'},
 yuki:{skin:'#f6e2d8',hair:'#20141a',hs:'long',haori:'#8e1a24',hp:'snow',hp2:'#ffffff',kimono:'#f4f0f0',obi:'#3a1418',hakama:'#5a1a20',wp:'katana',acc:['fur'],edge:'#d8f6ff'},
 haru:{skin:'#f6dccc',hair:'#6a4030',hs:'bob',haori:'#e8a0b8',hp:'sakura',hp2:'#fff0f4',kimono:'#c86a80',obi:'#ffe0a0',hakama:'#8a4a5a',wp:'talisman',acc:['cat'],edge:'#ffb0c8'},
 kage:{skin:'#f0d4c2',hair:'#2a1a16',hs:'bob',haori:'#6a1a1e',hp:'plain',hp2:'#000',kimono:'#1a1416',obi:'#3a3a40',hakama:'#141216',wp:'kunai',acc:['scarf'],ac:'#2a2a30',edge:'#ffd0d0'},
 tsubaki:{skin:'#f6dccc',hair:'#24161a',hs:'twin',haori:'#e88a3a',hp:'sakura',hp2:'#fff2c8',kimono:'#a8302a',obi:'#f6d27a',hakama:'#5a1a1a',wp:'lantern',acc:['flower'],ac:'#ffb0c0',edge:'#ffd090'}
};
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function drawHunterV1(c,hk,A){const C=RIG[hk],t=A.t,run=A.run,ph=A.ph,act=A.act,p=A.p;
 c.save();c.scale(A.face,1);
 const by=-Math.abs(Math.sin(ph))*2.4*run+Math.sin(t*2.2)*.6;let lean=run*.12+(A.lean||0);
 if(act==='dash')lean=.5;else if(act==='hurt')lean=-.35*(1-p);else if(act==='slash'||act==='slash2')lean+=.18*Math.sin(p*Math.PI);
 c.translate(0,by);c.rotate(lean);
 const L=(x0,y0,a,l)=>[x0+Math.sin(a)*l,y0+Math.cos(a)*l];
 // 팔 각도 (0=아래, 양수=앞쪽)
 let fa=.55,fe=.5,ba=-.25+Math.sin(ph)*.6*run,swd=-.2;
 if(run>.2&&act==='idle'){fa=2.3;fe=.3;swd=.4}
 if(act==='slash'){const e=ease(p);fa=-2.3+e*3.7;fe=.2;swd=.1}
 if(act==='slash2'){const e=ease(p);fa=1.6-e*3.6;fe=.2;swd=.1}
 if(act==='thrust'){fa=1.55;fe=-.1+(1-p)*.8;swd=0}
 if(act==='cast'){fa=-.9-Math.sin(p*Math.PI)*.5;fe=.3;ba=-1.1-Math.sin(p*Math.PI)*.4;swd=.3}
 if(act==='throw'){const e=ease(p);fa=-2.4+e*3.9;fe=.1;swd=.2}
 if(act==='dash'){fa=2.6;fe=.2;ba=-2.4;swd=.5}
 if(act==='ult'){fa=-2.9;fe=.1;ba=-2.2;swd=.0}
 // 뒤쪽 소품: 스카프·머리
 const fl=-run*6+Math.sin(t*9)*1.5;
 if(C.acc.includes('scarf')){c.fillStyle=C.ac;c.beginPath();c.moveTo(-3,-56);c.quadraticCurveTo(-20+fl,-58+Math.sin(t*7)*3,-30+fl*1.5,-50+Math.sin(t*8)*4);c.lineTo(-28+fl*1.5,-46+Math.sin(t*8)*4);c.quadraticCurveTo(-16+fl,-52,-3,-52);c.fill()}
 // 뒷머리
 c.fillStyle=C.hair;
 if(C.hs==='long'){c.beginPath();c.moveTo(-8,-70);c.quadraticCurveTo(-14+fl*.6,-50,-10+fl,-34+Math.sin(t*5)*2);c.lineTo(2,-40);c.lineTo(4,-66);c.fill()}
 if(C.hs==='pony'){c.beginPath();c.moveTo(-7,-70);c.quadraticCurveTo(-20+fl,-66+Math.sin(ph)*2,-22+fl*1.2,-46+Math.sin(t*6)*2);c.quadraticCurveTo(-14+fl*.6,-58,-4,-64);c.fill()}
 if(C.hs==='twin'){for(const s of[-1,1]){c.beginPath();c.arc(-2+s*7,-73,4.5,0,TAU);c.fill()}c.beginPath();c.moveTo(-9,-70);c.quadraticCurveTo(-15+fl*.5,-56,-12+fl*.8,-46);c.lineTo(-5,-60);c.fill()}
 // 뒷다리
 const leg=(a,col)=>{c.save();c.translate(0,-30);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(-5.5,0);c.lineTo(5.5,0);c.lineTo(8.5,29);c.lineTo(-7.5,29);c.closePath();c.fill();c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-1,4,2,24);c.fillStyle='#1a1210';c.beginPath();c.ellipse(1.5,30,6.5,2.4,0,0,TAU);c.fill();c.restore()};
 let la=Math.sin(ph)*.65*run;if(act==='dash')la=.7;
 leg(-la,shade(C.hakama,-.25));
 // 하오리 뒷자락
 c.fillStyle=shade(C.haori,-.2);c.beginPath();c.moveTo(-11,-52);c.lineTo(-16+fl,-14+Math.sin(t*8)*1.5);c.lineTo(4+fl*.4,-14);c.lineTo(6,-50);c.fill();
 // 뒷팔
 const sh=[-5,-50];const be=L(sh[0],sh[1],-ba,10),bh=L(be[0],be[1],-ba-.4,9);c.strokeStyle=shade(C.haori,-.3);c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(...sh);c.lineTo(...be);c.lineTo(...bh);c.stroke();c.fillStyle=C.skin;c.beginPath();c.arc(bh[0],bh[1],2.6,0,TAU);c.fill();
 if(act==='cast'){c.globalCompositeOperation='lighter';c.drawImage(glowSpr(C.edge+'',48),bh[0]-14,bh[1]-14,28,28);c.globalCompositeOperation='source-over'}
 // 앞다리
 leg(la,C.hakama);
 // 몸통
 c.fillStyle=C.kimono;c.beginPath();c.moveTo(-9,-53);c.lineTo(9,-53);c.lineTo(8,-29);c.lineTo(-8,-29);c.closePath();c.fill();
 c.fillStyle='#f4efe6';c.beginPath();c.moveTo(-2,-53);c.lineTo(3,-42);c.lineTo(5,-53);c.fill();c.fillStyle=C.obi;c.fillRect(-8.5,-37,17,6);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(-8.5,-32,17,1.4);
 // 하오리 앞
 c.save();c.beginPath();c.moveTo(-10,-54);c.lineTo(-3,-54);c.lineTo(-1,-14);c.lineTo(-14+fl*.5,-15+Math.sin(t*8)*1.2);c.closePath();c.moveTo(4,-54);c.lineTo(11,-54);c.lineTo(13+fl*.2,-15);c.lineTo(6,-14);c.closePath();c.fillStyle=C.haori;c.fill();c.clip();
 c.globalAlpha=.6;c.fillStyle=c.strokeStyle=C.hp2;c.lineWidth=1;
 if(C.hp==='wave'){for(let y=-50;y<-10;y+=6)for(let x=-16;x<16;x+=6){c.beginPath();c.arc(x+(y/6%2?3:0),y,3,Math.PI,0);c.stroke()}}
 else if(C.hp==='sakura'){for(let i=0;i<9;i++){const x=-12+(i*7)%26,y=-48+(i*11)%34;for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+Math.cos(k*1.26)*1.6,y+Math.sin(k*1.26)*1.6,1.3,.8,k*1.26,0,TAU);c.fill()}}}
 else if(C.hp==='snow'){for(let i=0;i<14;i++){c.beginPath();c.arc(-13+(i*5)%26,-50+(i*7)%36,.9,0,TAU);c.fill()}c.globalAlpha=.9;c.fillRect(-14,-20,30,4)}
 else if(C.hp==='kanji'){c.font='9px "Yuji Syuku",serif';c.fillText('風',-10,-30);c.fillText('刃',6,-24)}
 c.globalAlpha=1;c.restore();
 if(C.acc.includes('fur')){c.fillStyle='#f6f4f2';c.beginPath();c.ellipse(0,-53,11,3.6,0,0,TAU);c.fill()}
 if(C.acc.includes('pauldron')){c.fillStyle=C.ac;c.beginPath();c.ellipse(-8,-50,5,3.6,-.3,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-11,-52,6,1.2)}
 // 머리
 c.fillStyle=C.skin;c.fillRect(-2.5,-57,5,5);
 c.save();c.translate(1,-64);
 c.fillStyle=C.hair;c.beginPath();c.ellipse(-1,-2,10,10.5,0,0,TAU);c.fill();
 c.fillStyle=C.skin;c.beginPath();c.moveTo(-3,-4);c.quadraticCurveTo(-4,7,3,9.5);c.quadraticCurveTo(9,8,9.2,0);c.quadraticCurveTo(8,-6,2,-7);c.fill();
 // 눈
 const blink=(Math.floor(t*1.7)%5===0&&(t*1.7)%1<.12)||act==='hurt';c.fillStyle='#1a1012';
 if(blink){c.fillRect(1.2,1,3,1);c.fillRect(6,1,2.4,1)}else{c.beginPath();c.ellipse(2.8,1,1.3,2,0,0,TAU);c.ellipse(7.2,1,1.1,1.9,0,0,TAU);c.fill();c.fillStyle='#fff';c.fillRect(2.6,-.3,.7,.7);c.fillRect(7,-.4,.6,.6)}
 c.strokeStyle='#1a1012';c.lineWidth=.9;c.beginPath();c.moveTo(1,-2.4);c.lineTo(4.4,-2.8);c.moveTo(6,-2.8);c.lineTo(8.6,-2.2);c.stroke();
 c.strokeStyle='#a0505a';c.beginPath();act==='slash'||act==='ult'||act==='throw'?c.ellipse(5.6,5.8,1.2,1,0,0,TAU):(c.moveTo(4.6,5.8),c.lineTo(6.6,5.6));c.stroke();
 // 앞머리
 c.fillStyle=C.hair;c.beginPath();
 if(C.hs==='spiky'){c.moveTo(-11,-2);for(let i=0;i<7;i++){const a=Math.PI+i*.45;c.lineTo(Math.cos(a)*13,Math.sin(a)*13-1);c.lineTo(Math.cos(a+.22)*8,Math.sin(a+.22)*8)}c.lineTo(10,2);c.lineTo(9,-3);}
 else{c.moveTo(-10,0);c.quadraticCurveTo(-9,-12,1,-11);c.quadraticCurveTo(11,-10,10,1);c.lineTo(8,-1);c.lineTo(6,2.5);c.lineTo(4.5,-1.5);c.lineTo(2,2);c.lineTo(0,-3);c.lineTo(-3,1)}
 c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(-2,-7,4,1.4,-.4,0,TAU);c.fill();
 if(C.hs==='bun'){c.fillStyle=C.hair;c.beginPath();c.arc(-4,-11,4.5,0,TAU);c.fill()}
 if(C.acc.includes('cat')){c.fillStyle=C.hair;for(const x of[-6,4]){c.beginPath();c.moveTo(x,-8);c.lineTo(x+2,-17);c.lineTo(x+6,-8);c.fill()}c.fillStyle='#f6b0c0';c.beginPath();c.moveTo(5,-9);c.lineTo(6,-14);c.lineTo(8,-9);c.fill()}
 if(C.acc.includes('flower')){c.fillStyle=C.ac;for(let k=0;k<5;k++){c.beginPath();c.arc(-6+Math.cos(k*1.26)*2,-7+Math.sin(k*1.26)*2,1.6,0,TAU);c.fill()}c.fillStyle='#ffe08a';c.beginPath();c.arc(-6,-7,1,0,TAU);c.fill()}
 if(C.acc.includes('ribbon')){c.fillStyle=C.ac;c.beginPath();c.moveTo(-4,-13);c.lineTo(-11+fl*.4,-17);c.lineTo(-10+fl*.4,-10);c.fill()}
 if(C.acc.includes('scarf')){c.fillStyle=C.ac;c.fillRect(-1,4.5,11,5)}
 c.restore();
 // 앞팔 + 무기
 const fs=[5,-50],fe2=L(fs[0],fs[1],fa,10),fh=L(fe2[0],fe2[1],fa+fe,9);c.strokeStyle=C.haori;c.lineWidth=6.5;c.beginPath();c.moveTo(...fs);c.lineTo(...fe2);c.lineTo(...fh);c.stroke();
 const wa=fa+fe+swd;drawWeapon(c,C,fh,wa,act,p,t);
 c.fillStyle=C.skin;c.beginPath();c.arc(fh[0],fh[1],2.8,0,TAU);c.fill();
 c.restore();
 // 칼끝 위치 (궤적용, 월드 기준은 호출자가 변환)
 return{tip:[(fh[0]+Math.sin(wa)*34)*A.face,fh[1]+Math.cos(wa)*34+by]}}
function drawWeaponV1(c,C,h,a,act,p,t){c.save();c.translate(h[0],h[1]);c.rotate(-a+Math.PI/2);
 const w=C.wp;
 if(w==='katana'||w==='odachi'){const Lb=w==='odachi'?50:36;c.fillStyle='#2a1a14';c.fillRect(-9,-1.6,10,3.2);c.fillStyle='#d9a441';c.beginPath();c.ellipse(1.5,0,1.4,3.6,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,-2,0,2);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#b8c0d0');g.addColorStop(1,'#6a7080');c.fillStyle=g;c.beginPath();c.moveTo(2,-1.6);c.quadraticCurveTo(Lb*.6,-3.2,Lb,-.6);c.lineTo(Lb-3,1.4);c.quadraticCurveTo(Lb*.6,.6,2,1.6);c.closePath();c.fill();
  if(act==='slash'||act==='slash2'||act==='ult'||act==='thrust'){c.globalCompositeOperation='lighter';c.strokeStyle=C.edge;c.globalAlpha=.8;c.lineWidth=2.4;c.shadowColor=C.edge;c.shadowBlur=10;c.beginPath();c.moveTo(4,-1.5);c.quadraticCurveTo(Lb*.6,-3,Lb,-.6);c.stroke();c.shadowBlur=0}}
 else if(w==='kunai'){c.fillStyle='#2a1a14';c.fillRect(-6,-1.2,7,2.4);c.fillStyle='#c8ccd8';c.beginPath();c.moveTo(1,-2.6);c.lineTo(16,0);c.lineTo(1,2.6);c.fill();c.strokeStyle='#d9a441';c.lineWidth=1.2;c.beginPath();c.arc(-8,0,2.2,0,TAU);c.stroke()}
 else if(w==='talisman'){c.rotate(-Math.PI/2+.3);c.fillStyle='#f6eed4';c.fillRect(-4,-14,8,14);c.fillStyle='#c8282e';c.font='7px serif';c.fillText('符',-3.5,-4);if(act==='cast'||act==='throw'){c.globalCompositeOperation='lighter';c.drawImage(glowSpr('rgba(255,120,140,.8)',48),-14,-22,28,28)}}
 else if(w==='lantern'){c.strokeStyle='#4a2a14';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(22,0);c.stroke();c.rotate(-Math.PI/2+Math.sin(t*3)*.15);c.translate(0,-22);c.strokeStyle='#2a1a10';c.beginPath();c.moveTo(0,0);c.lineTo(0,-6);c.stroke();c.drawImage(itemSpr('lantern'),-12,-30,24,24)}
 c.restore()}
// 오려 낸 탈 머리 (귀신용)
function headSpr(name,filter,size,crop=[.15,.1,.7,.62]){const key='HD'+name+filter+size;if(SPR[key])return SPR[key];if(!ready(name))return null;const im=img(name),c=mk(size,size),x=c.getContext('2d');if(filter)x.filter=filter;
 x.drawImage(im,im.naturalWidth*crop[0],im.naturalHeight*crop[1],im.naturalWidth*crop[2],im.naturalHeight*crop[3],0,0,size,size);x.filter='none';x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(size/2,size/2,size*.28,size/2,size/2,size*.5);g.addColorStop(0,'#000');g.addColorStop(.8,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,size,size);return SPR[key]=c}
/* ================= 귀신 애니메이션 프레임 ================= */
const EHEAD={lesser:['i_mask','grayscale(.5) brightness(.9)'],crawler:['i_oni','hue-rotate(250deg) brightness(.75)'],bat:['i_oni','hue-rotate(190deg) saturate(1.3) brightness(.8)'],ghost:['i_fox','grayscale(.3) brightness(1.1)'],oni:['i_oni',''],spider:['i_mask','sepia(1) hue-rotate(230deg) saturate(2) brightness(.8)'],fox:['i_fox','sepia(.7) saturate(3) hue-rotate(-15deg)'],husk:null,snow:['i_mask','sepia(1) hue-rotate(170deg) saturate(1.5) brightness(1.2)'],giant:['x_white','sepia(.5) hue-rotate(-30deg) saturate(2) brightness(.8)']};
function enemyFrame(type,elite,fr,flash){const key=`F${type}${elite?1:0}${fr}${flash?1:0}`;if(SPR[key])return SPR[key];const E=EN[type],h=EHEAD[type];if(h&&!ready(h[0]))return null;
 const r=E.r*(elite?1.6:1)*1.5,S=Math.ceil(r*4),c=mk(S,S),x=c.getContext('2d'),u=r/14,ph=fr/8*TAU,sn=Math.sin(ph),cs=Math.cos(ph);x.translate(S/2,S/2+r*.2);x.scale(u,u);x.lineCap='round';x.lineJoin='round';
 const body=E.c,dk=shade(body,-.55),hd=(hx,hy,sz)=>{if(!h)return;const sp=headSpr(h[0],h[1],64,type==='giant'?[.16,.08,.68,.62]:type==='ghost'||type==='fox'?[.2,.08,.6,.55]:[.15,.1,.7,.62]);x.drawImage(sp,hx-sz/2,hy-sz/2,sz,sz)};
 const glow=(col,rad,yy=0)=>{x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.6;x.drawImage(glowSpr(col,64),-rad,yy-rad,rad*2,rad*2);x.restore()};
 if(elite)glow('rgba(255,200,60,.7)',26);
 switch(type){
  case'lesser':{glow('rgba(160,0,20,.5)',18);x.strokeStyle=dk;x.lineWidth=3.2;for(const s of[1,-1]){x.beginPath();x.moveTo(-2,8);x.lineTo(-2+s*sn*5,15);x.lineTo(-3+s*sn*7,19);x.stroke()}
   x.fillStyle=body;x.beginPath();x.moveTo(-9,10);x.quadraticCurveTo(-12,-6,-2,-9);x.quadraticCurveTo(8,-8,9,4);x.quadraticCurveTo(6,12,-9,10);x.fill();x.fillStyle=dk;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-9+i*4,10);x.lineTo(-7+i*4,15+((i+fr)%3));x.lineTo(-5+i*4,10);x.fill()}
   x.strokeStyle=shade(body,-.3);x.lineWidth=2.6;x.beginPath();x.moveTo(4,-4);x.lineTo(13,0+sn*4);x.lineTo(19,4+sn*6);x.stroke();x.beginPath();x.moveTo(0,-3);x.lineTo(8,4-sn*4);x.lineTo(14,8-sn*5);x.stroke();
   x.strokeStyle='#e8e0d0';x.lineWidth=.9;for(const yy of[4+sn*6,8-sn*5]){x.beginPath();x.moveTo(18,yy);x.lineTo(21,yy-2);x.moveTo(18,yy);x.lineTo(21,yy+1);x.stroke()}
   hd(6,-12,17);break}
  case'crawler':{x.strokeStyle=dk;x.lineWidth=2.6;for(let i=0;i<4;i++){const s=i%2?1:-1,pp=Math.sin(ph+i*1.6);x.beginPath();x.moveTo(-6+i*4,2);x.lineTo(-8+i*4+pp*4,-6+s*1);x.lineTo(-10+i*4+pp*6,10);x.stroke()}
   x.fillStyle=body;x.beginPath();x.ellipse(0,2,13,6,0,0,TAU);x.fill();x.fillStyle=dk;x.beginPath();x.ellipse(-2,4,10,3,0,0,TAU);x.fill();hd(12,0,15);break}
  case'bat':{const fl=sn*.9;x.fillStyle=dk;for(const s of[-1,1]){x.beginPath();x.moveTo(0,-1);x.lineTo(s*8,-6-fl*8);x.lineTo(s*20,-4-fl*10);x.lineTo(s*16,2-fl*3);x.lineTo(s*11,0);x.lineTo(s*7,4);x.closePath();x.fill();x.strokeStyle=body;x.lineWidth=.8;x.beginPath();x.moveTo(s*2,0);x.lineTo(s*20,-4-fl*10);x.moveTo(s*3,1);x.lineTo(s*16,2-fl*3);x.stroke()}x.fillStyle=body;x.beginPath();x.ellipse(0,2,4,6,0,0,TAU);x.fill();hd(0,-2,13);break}
  case'ghost':case'snow':{glow(type==='snow'?'rgba(180,230,255,.6)':'rgba(140,200,255,.45)',20);const g=x.createLinearGradient(0,-10,0,20);g.addColorStop(0,type==='snow'?'#f6faff':'#c8dce8');g.addColorStop(1,'rgba(200,230,255,0)');x.globalAlpha=.88;x.fillStyle=g;x.beginPath();x.moveTo(-8,-6);x.quadraticCurveTo(-12,8,-9+sn*3,20);x.lineTo(-3,15+cs*2);x.lineTo(2+sn*2,21);x.lineTo(6,15);x.lineTo(10+cs*3,19);x.quadraticCurveTo(12,6,8,-6);x.closePath();x.fill();
   x.fillStyle=type==='snow'?'#e8f4ff':'#b8d0e0';for(const s of[-1,1]){x.beginPath();x.moveTo(s*7,-4);x.quadraticCurveTo(s*16,2+sn*s*4,s*14+cs*2,12);x.lineTo(s*9,6);x.fill()}x.globalAlpha=1;hd(0,-10,16);if(type==='snow'){x.fillStyle='#bff0ff';for(let k=-2;k<=2;k++){x.beginPath();x.moveTo(k*3-1.2,-17);x.lineTo(k*3,-22-Math.abs(2-Math.abs(k))*2);x.lineTo(k*3+1.2,-17);x.fill()}}break}
  case'oni':case'giant':{glow('rgba(200,20,20,.5)',24);const sk=type==='giant'?'#5a1e2a':'#b8302a',sd=shade(sk,-.4);x.fillStyle=sd;for(const s of[-1,1]){x.beginPath();x.moveTo(s*4,10);x.lineTo(s*5+s*sn*3,20);x.lineTo(s*8+s*sn*3,21);x.lineTo(s*8,10);x.fill()}
   x.fillStyle='#3a2a1a';x.fillRect(-9,7,18,6);x.fillStyle='#e8d070';for(let i=0;i<4;i++)x.fillRect(-8+i*4.5,7,2,6);
   x.fillStyle=sk;x.beginPath();x.moveTo(-11,8);x.quadraticCurveTo(-14,-8,-7,-11);x.lineTo(7,-11);x.quadraticCurveTo(14,-8,11,8);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(-3,-2,3,4,0,0,TAU);x.ellipse(3,-2,3,4,0,0,TAU);x.fill();
   const ca=-1.6+(sn>0?sn*2.4:0);x.save();x.translate(9,-7);x.rotate(ca);x.strokeStyle=sk;x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(0,10);x.stroke();x.fillStyle='#2a2420';x.fillRect(-2.5,8,5,16);x.fillStyle='#8a8a90';for(let k=0;k<4;k++){x.beginPath();x.arc(-2.5,11+k*4,1,0,TAU);x.arc(2.5,11+k*4,1,0,TAU);x.fill()}x.restore();
   x.strokeStyle=sk;x.lineWidth=4;x.beginPath();x.moveTo(-9,-7);x.lineTo(-13,1+cs*2);x.stroke();hd(0,-15,type==='giant'?20:18);break}
  case'spider':{x.strokeStyle='#1a1018';x.lineWidth=1.8;for(let i=0;i<4;i++)for(const s of[-1,1]){const pp=Math.sin(ph+i*1.4+(s>0?Math.PI:0))*3;x.beginPath();x.moveTo(s*3,-2+i*2.5);x.lineTo(s*11,-9+i*4+pp);x.lineTo(s*17,2+i*4+pp*.5);x.stroke()}
   x.fillStyle='#2a1a2a';x.beginPath();x.ellipse(0,6,9,9,0,0,TAU);x.fill();x.fillStyle='#c8282e';x.beginPath();x.moveTo(0,1);x.lineTo(-3,6);x.lineTo(0,12);x.lineTo(3,6);x.fill();hd(0,-7,14);break}
  case'fox':{glow('rgba(255,140,40,.8)',22);x.fillStyle='rgba(255,150,60,.85)';for(let k=-1;k<=1;k++){x.save();x.rotate(k*.5+sn*.2);x.beginPath();x.moveTo(0,4);x.quadraticCurveTo(-4,14,-1+cs*2,22);x.quadraticCurveTo(4,14,2,4);x.fill();x.restore()}hd(0,-2,17);break}
  case'husk':{x.fillStyle='#2a2a32';for(const s of[-1,1]){x.beginPath();x.moveTo(s*3,8);x.lineTo(s*4+s*sn*3,19);x.lineTo(s*8+s*sn*3,20);x.lineTo(s*8,8);x.fill()}
   x.fillStyle='#4a4a58';x.beginPath();x.moveTo(-11,9);x.lineTo(-12,-8);x.lineTo(-6,-12);x.lineTo(6,-12);x.lineTo(12,-8);x.lineTo(11,9);x.closePath();x.fill();x.fillStyle='#8a2a2a';for(let k=0;k<3;k++)x.fillRect(-11,-4+k*5,22,2.2);x.fillStyle='#6a6a78';x.beginPath();x.ellipse(-12,-9,5,3,-.4,0,TAU);x.ellipse(12,-9,5,3,.4,0,TAU);x.fill();
   x.save();x.globalCompositeOperation='lighter';x.drawImage(glowSpr('rgba(255,60,30,.9)',48),-8,-22,16,16);x.restore();x.fillStyle='#ff5a2a';x.beginPath();x.moveTo(-3,-12);x.quadraticCurveTo(0,-22-sn*3,3,-12);x.fill();
   x.save();x.translate(10,-4);x.rotate(-.6+sn*.9);x.fillStyle='#2a1a14';x.fillRect(-1,-2,3,8);x.fillStyle='#d0d4e0';x.beginPath();x.moveTo(-.5,6);x.lineTo(1,26);x.lineTo(2.5,6);x.fill();x.restore();break}
 }
 if(flash){x.globalCompositeOperation='source-atop';x.setTransform(1,0,0,1,0,0);x.fillStyle='rgba(255,255,255,.75)';x.fillRect(0,0,S,S)}
 return SPR[key]=c}

/* ================= 검사 리그 v2: 셀 음영·외곽선·넓은 소매·머리카락 흔들림·기술별 자세 ================= */
const EYE={kaede:'#8a2a1a',ren:'#3a7ad0',shizuku:'#2a8a9a',akane:'#6a2a1a',genzo:'#b0202a',yuki:'#c02a3a',haru:'#c88a2a',kage:'#5a2020',tsubaki:'#b8501a'};
const OL='#120909';
function grad(c,y0,y1,col){const g=c.createLinearGradient(-10,y0,10,y1);g.addColorStop(0,shade(col,.18));g.addColorStop(.55,col);g.addColorStop(1,shade(col,-.38));return g}
function poly(c,pts,fill,ol=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(ol){c.strokeStyle=OL;c.lineWidth=ol;c.stroke()}}
// 기술별 자세 (각도: 0=아래, +=앞)
function pose(act,p,run,ph,t){const e=ease(Math.min(1,p)),J={lean:run*.12,cr:0,lf:Math.sin(ph)*.6*run,lb:-Math.sin(ph)*.6*run,fa:.55,fe:.55,ba:-.25+Math.sin(ph)*.6*run,be:.5,sw:-.15,two:0,spin:0,glowB:0,circle:0};
 if(run>.2&&act==='idle'){J.fa=2.25;J.fe=.25;J.sw=.45}
 switch(act){
  case'slash':J.fa=-2.3+e*3.8;J.fe=.15;J.sw=.05;J.lean+=.22*Math.sin(p*Math.PI);J.lf=.35;J.lb=-.3;J.ba=-.6;break;
  case'slash2':J.fa=1.7-e*3.9;J.fe=.15;J.sw=.05;J.lean+=.1;J.lf=.25;J.lb=-.35;J.ba=.4;break;
  case'thrust':J.fa=1.55;J.fe=-.05+(1-e)*.9;J.sw=0;J.lean=.28;J.lf=.6;J.lb=-.55;J.ba=-1.2;J.cr=3;break;
  case'overhead':if(p<.42){const q=ease(p/.42);J.fa=.5-q*3.45;J.fe=.1;J.cr=-q*2;J.lean=-.12*q}else{const q=ease((p-.42)/.58);J.fa=-2.95+q*4.2;J.fe=.05;J.cr=-2+q*9;J.lean=.3*q}J.two=1;J.sw=0;J.lf=.45;J.lb=-.45;break;
  case'spin':J.spin=p*TAU;J.fa=1.57;J.fe=0;J.sw=0;J.ba=-1.57;J.be=0;J.lf=.3;J.lb=-.3;J.cr=2;break;
  case'kneel':J.cr=10*Math.min(1,p*3);J.lf=.9;J.lb=-1.25;J.fa=-2.95;J.fe=.05;J.sw=0;J.ba=.8;J.be=.9;J.glowB=1;J.circle=1;break;
  case'stab':J.cr=7*Math.min(1,p*2.5);J.fa=1.0;J.fe=-.15;J.sw=-1.0+e*.2;J.two=1;J.lf=.5;J.lb=-.6;J.lean=.15;J.circle=1;break;
  case'cast':J.fa=-.45;J.fe=.2;J.sw=-.9;J.ba=-1.35-Math.sin(p*Math.PI)*.3;J.be=.1;J.glowB=1;J.circle=1;J.lf=.2;J.lb=-.2;break;
  case'throw':J.fa=-2.5+e*4;J.fe=.1;J.sw=.2;J.ba=-1.1+e*.6;J.lean=.15*Math.sin(p*Math.PI);J.lf=.3;J.lb=-.35;break;
  case'dash':J.lean=.55;J.fa=2.6;J.fe=.2;J.sw=.5;J.ba=-2.4;J.lf=.75;J.lb=-.8;J.cr=3;break;
  case'hurt':J.lean=-.35*(1-p);J.fa=.9;J.ba=.9;break;
  case'ult':if(p<.45){const q=ease(p/.45);J.cr=8*q;J.fa=.5-q*3.4;J.fe=.1;J.two=1;J.lean=-.1*q;J.circle=1;J.glowB=1}else{const q=ease((p-.45)/.55);J.cr=8-q*6;J.fa=-2.9+q*4.4;J.fe=.05;J.two=1;J.lean=.35*q;J.lf=.7;J.lb=-.7}J.sw=0;break;
 }return J}
function drawHunterV2(c,hk,A){const C=RIG[hk],t=A.t,run=A.run,ph=A.ph,act=A.act,p=A.p,J=pose(act,p,run,ph,t);
 c.save();c.scale(A.face,1);
 // 마법진 (시전 계열)
 if(J.circle){c.save();c.scale(1,.38);c.rotate(t*2);c.globalCompositeOperation='lighter';c.strokeStyle=C.edge;c.globalAlpha=.75;c.lineWidth=2;c.beginPath();c.arc(0,0,30,0,TAU);c.stroke();c.beginPath();c.arc(0,0,22,0,TAU);c.stroke();
  c.font='9px "Yuji Syuku",serif';c.fillStyle=C.edge;c.textAlign='center';for(let k=0;k<8;k++){c.save();c.rotate(k*TAU/8);c.fillText('臨兵闘者皆陣烈在'[k],0,-24);c.restore()}for(let k=0;k<5;k++){const a=k*TAU/5,b=(k+2)*TAU/5;c.beginPath();c.moveTo(Math.cos(a)*22,Math.sin(a)*22);c.lineTo(Math.cos(b)*22,Math.sin(b)*22);c.stroke()}c.restore()}
 const by=-Math.abs(Math.sin(ph))*2.6*run+Math.sin(t*2.2)*.6+J.cr;
 c.translate(0,by);if(J.spin)c.scale(Math.cos(J.spin)||.01,1);c.rotate(J.lean);
 const L=(x0,y0,a,l)=>[x0+Math.sin(a)*l,y0+Math.cos(a)*l];
 const fl=-run*7+Math.sin(t*9)*1.6-(act==='dash'?8:0);
 // 뒷머리 (흔들림)
 const sway=Math.sin(t*5)*2+fl*.6;
 if(C.hs==='long'){poly(c,[[-9,-74],[-13,-60],[-14+sway*.5,-46],[-11+sway,-32],[-5+sway*.8,-30],[2,-42],[5,-70]],grad(c,-74,-30,C.hair))}
 if(C.hs==='pony'){c.fillStyle=grad(c,-76,-40,C.hair);c.beginPath();c.moveTo(-6,-76);c.bezierCurveTo(-18+sway,-78,-26+sway*1.3,-62,-24+sway*1.5,-44+Math.sin(t*6)*2);c.bezierCurveTo(-20+sway,-50,-14+sway*.5,-62,-4,-68);c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();c.fillStyle=C.ac||'#c8282e';c.fillRect(-8,-76,4,4)}
 if(C.hs==='twin'){for(const s of[-1,1]){c.fillStyle=grad(c,-80,-70,C.hair);c.beginPath();c.arc(-2+s*7,-79,5,0,TAU);c.fill();c.strokeStyle=OL;c.stroke()}poly(c,[[-10,-74],[-14+sway*.4,-58],[-12+sway*.7,-48],[-5,-62]],grad(c,-74,-48,C.hair))}
 if(C.hs==='bob'){poly(c,[[-11,-72],[-13,-58],[-6,-55],[4,-66]],grad(c,-72,-55,C.hair))}
 // 스카프
 if(C.acc.includes('scarf')){c.fillStyle=C.ac;c.beginPath();c.moveTo(-3,-60);c.bezierCurveTo(-18+fl,-62+Math.sin(t*7)*3,-28+fl*1.4,-56,-36+fl*1.6,-50+Math.sin(t*8)*5);c.lineTo(-33+fl*1.6,-45+Math.sin(t*8)*5);c.bezierCurveTo(-24+fl,-50,-14+fl*.6,-55,-3,-55);c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke()}
 // 뒷소매·뒷팔
 const shB=[-6,-55],beB=L(shB[0],shB[1],-J.ba,11),bhB=L(beB[0],beB[1],-J.ba-J.be,10);
 drawArm(c,C,shB,beB,bhB,-1,t,fl,J.glowB);
 // 뒷다리
 drawLeg(c,C,J.lb,1);
 // 하오리 뒷자락
 poly(c,[[-12,-57],[-17+fl,-16+Math.sin(t*8)*1.6],[-6+fl*.6,-13],[4+fl*.3,-15],[7,-55]],grad(c,-57,-14,shade(C.haori,-.25)),.8);
 // 앞다리
 drawLeg(c,C,J.lf,0);
 // 몸통 (기모노)
 poly(c,[[-10,-58],[10,-58],[9,-31],[-9,-31]],grad(c,-58,-31,C.kimono));
 c.fillStyle='#f6f0e6';c.beginPath();c.moveTo(-2,-58);c.lineTo(3.5,-45);c.lineTo(6,-58);c.fill();c.strokeStyle=shade(C.kimono,-.4);c.lineWidth=.8;c.beginPath();c.moveTo(-2,-58);c.lineTo(3.5,-45);c.lineTo(6,-58);c.stroke();
 c.fillStyle=grad(c,-40,-33,C.obi);c.fillRect(-9.5,-40,19,7);c.strokeStyle=OL;c.lineWidth=.8;c.strokeRect(-9.5,-40,19,7);c.fillStyle=shade(C.obi,-.3);c.fillRect(-1,-40,3,7);
 // 하오리 앞자락 + 무늬
 c.save();c.beginPath();c.moveTo(-11,-59);c.lineTo(-3,-59);c.lineTo(-1,-15);c.lineTo(-15+fl*.5,-16+Math.sin(t*8)*1.2);c.closePath();c.moveTo(5,-59);c.lineTo(12,-59);c.lineTo(14+fl*.25,-16);c.lineTo(6,-15);c.closePath();c.fillStyle=grad(c,-59,-15,C.haori);c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();c.clip();
 c.globalAlpha=.65;c.fillStyle=c.strokeStyle=C.hp2;c.lineWidth=.9;
 if(C.hp==='wave'){for(let y=-56;y<-12;y+=5)for(let x=-18;x<18;x+=5){c.beginPath();c.arc(x+((y/5|0)%2?2.5:0),y,2.5,Math.PI,0);c.stroke()}}
 else if(C.hp==='sakura'){for(let i=0;i<12;i++){const x=-14+(i*7)%28,y=-55+(i*9)%40;for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+Math.cos(k*1.26)*1.5,y+Math.sin(k*1.26)*1.5,1.2,.75,k*1.26,0,TAU);c.fill()}}}
 else if(C.hp==='snow'){for(let i=0;i<18;i++){c.beginPath();c.arc(-14+(i*5)%28,-56+(i*7)%42,.9,0,TAU);c.fill()}c.globalAlpha=.9;c.fillRect(-16,-21,34,4)}
 else if(C.hp==='kanji'){c.font='8px "Yuji Syuku",serif';c.fillText('風',-11,-34);c.fillText('刃',7,-26)}
 c.globalAlpha=.25;c.strokeStyle='#000';c.lineWidth=1;for(const x of[-8,9]){c.beginPath();c.moveTo(x,-50);c.quadraticCurveTo(x+1,-34,x-1,-18);c.stroke()}
 c.globalAlpha=1;c.restore();
 if(C.acc.includes('fur')){c.fillStyle='#f6f4f2';c.beginPath();c.ellipse(0,-58,12,4,0,0,TAU);c.fill();c.strokeStyle='#c8c0c0';c.lineWidth=.6;c.stroke()}
 if(C.acc.includes('pauldron')){c.save();c.translate(-8,-55);c.rotate(-.3);poly(c,[[-6,-3],[6,-4],[7,3],[-5,5]],grad(c,-4,5,C.ac),.8);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-5,-2,10,1.2);c.restore()}
 // 머리
 c.fillStyle=C.skin;c.fillRect(-2.6,-63,5.2,6);
 c.save();c.translate(1,-70);
 c.fillStyle=grad(c,-12,10,C.hair);c.beginPath();c.ellipse(-1,-2,10.5,11,0,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();
 // 얼굴 (3/4)
 const sk=c.createLinearGradient(-4,-6,9,9);sk.addColorStop(0,shade(C.skin,.12));sk.addColorStop(1,shade(C.skin,-.1));c.fillStyle=sk;c.beginPath();c.moveTo(-3.5,-4);c.quadraticCurveTo(-4.5,7,3,10);c.quadraticCurveTo(9.5,8.5,9.8,0);c.quadraticCurveTo(8.5,-6.5,2,-7.5);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();
 c.fillStyle='rgba(255,120,120,.22)';c.beginPath();c.ellipse(7.5,4.5,1.8,.9,0,0,TAU);c.fill();
 const blink=((t*1.7)%5<.1)||act==='hurt';
 if(blink){c.strokeStyle=OL;c.lineWidth=1;c.beginPath();c.moveTo(1,1.5);c.lineTo(4.4,1.8);c.moveTo(6,1.6);c.lineTo(8.6,1.3);c.stroke()}
 else for(const[ex,rx]of[[2.8,1.6],[7.3,1.3]]){c.fillStyle='#fff';c.beginPath();c.ellipse(ex,1,rx,2.2,0,0,TAU);c.fill();c.fillStyle=EYE[hk]||'#3a2020';c.beginPath();c.ellipse(ex+.3,1.3,rx*.8,1.9,0,0,TAU);c.fill();c.fillStyle='#120808';c.beginPath();c.ellipse(ex+.4,1.5,rx*.38,1,0,0,TAU);c.fill();c.fillStyle='#fff';c.fillRect(ex-.3,.1,.8,.8);c.strokeStyle=OL;c.lineWidth=1.1;c.beginPath();c.moveTo(ex-rx-.3,-.4);c.quadraticCurveTo(ex,-1.6,ex+rx+.3,-.6);c.stroke()}
 const fierce=['slash','slash2','overhead','thrust','ult','throw','spin'].includes(act);c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(1,fierce?-2:-3);c.lineTo(4.5,fierce?-3.4:-3.2);c.moveTo(6,fierce?-3.4:-3.2);c.lineTo(8.8,fierce?-2.4:-2.6);c.stroke();
 c.strokeStyle='#8a3a44';c.lineWidth=.8;c.beginPath();if(fierce){c.ellipse(5.8,6.2,1.3,1.1,0,0,TAU);c.fillStyle='#5a1a20';c.fill()}else{c.moveTo(4.8,6);c.lineTo(6.6,5.8)}c.stroke();
 // 앞머리
 c.fillStyle=grad(c,-13,2,C.hair);c.beginPath();
 if(C.hs==='spiky'){c.moveTo(-11.5,-1);for(let i=0;i<8;i++){const a=Math.PI*.95+i*.4;c.lineTo(Math.cos(a)*14,Math.sin(a)*14-1);c.lineTo(Math.cos(a+.2)*8.5,Math.sin(a+.2)*8.5-.5)}c.lineTo(10.5,2.5);c.lineTo(9.5,-3)}
 else{c.moveTo(-10.5,1);c.quadraticCurveTo(-10,-12.5,1,-11.5);c.quadraticCurveTo(11.5,-10.5,10.5,1.5);c.lineTo(9,-1.5);c.lineTo(7.5,3);c.lineTo(5.6,-1.5);c.lineTo(3.4,2.4);c.lineTo(1.2,-2.6);c.lineTo(-1.6,1.4);c.lineTo(-4,-1)}
 c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.2;c.beginPath();c.arc(-1,-4,6.5,-2.6,-1.6);c.stroke();
 if(C.hs==='bun'){c.fillStyle=grad(c,-17,-6,C.hair);c.beginPath();c.arc(-4,-12,5,0,TAU);c.fill();c.strokeStyle=OL;c.stroke();c.strokeStyle='#d9a441';c.lineWidth=1.2;c.beginPath();c.moveTo(-10,-14);c.lineTo(2,-10);c.stroke()}
 if(C.acc.includes('cat')){for(const x of[-7,3]){poly(c,[[x,-8],[x+2.2,-18],[x+6.5,-8.5]],C.hair,.9)}c.fillStyle='#f6b0c0';c.beginPath();c.moveTo(4.5,-9.5);c.lineTo(5.4,-15);c.lineTo(8,-9.5);c.fill()}
 if(C.acc.includes('flower')){c.fillStyle=C.ac;for(let k=0;k<5;k++){c.beginPath();c.arc(-7+Math.cos(k*1.26)*2.2,-7+Math.sin(k*1.26)*2.2,1.8,0,TAU);c.fill()}c.fillStyle='#ffe08a';c.beginPath();c.arc(-7,-7,1.1,0,TAU);c.fill()}
 if(C.acc.includes('ribbon')){c.fillStyle=C.ac;c.beginPath();c.moveTo(-5,-13);c.lineTo(-13+fl*.5,-19+Math.sin(t*6));c.lineTo(-12+fl*.5,-10);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke()}
 if(C.acc.includes('scarf')){c.fillStyle=C.ac;c.fillRect(-1.5,4.5,12,5.5);c.strokeStyle=OL;c.lineWidth=.6;c.strokeRect(-1.5,4.5,12,5.5)}
 c.restore();
 // 앞팔·무기
 const shF=[6,-55],beF=L(shF[0],shF[1],J.fa,11),bhF=L(beF[0],beF[1],J.fa+J.fe,10),wa=J.fa+J.fe+J.sw;
 drawWeapon(c,C,bhF,wa,act,p,t,J);
 if(J.two){const g2=L(bhF[0],bhF[1],wa,-5);drawArm(c,C,shB,L(shB[0],shB[1],(J.fa+J.fe)*.7,10),g2,-1,t,fl,0,1)}
 drawArm(c,C,shF,beF,bhF,1,t,fl,0);
 c.restore();
 const tipL=C.wp==='odachi'?52:C.wp==='katana'?38:18;return{tip:[(bhF[0]+Math.sin(wa)*tipL)*A.face*(J.spin?Math.cos(J.spin):1),bhF[1]+Math.cos(wa)*tipL+by]}}
function drawLeg(c,C,a,back){c.save();c.translate(back?-2:2,-32);c.rotate(-a);const col=back?shade(C.hakama,-.28):C.hakama;
 c.fillStyle=grad(c,0,32,col);c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(9.5,31);c.lineTo(-8.5,31);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();
 c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=.9;for(const x of[-2,2.5]){c.beginPath();c.moveTo(x,3);c.lineTo(x*1.5,30);c.stroke()}
 c.fillStyle='#f4efe6';c.fillRect(-3,30,7,2.5);c.fillStyle='#2a1a14';c.beginPath();c.ellipse(1.5,33.2,7,2.2,0,0,TAU);c.fill();c.restore()}
function drawArm(c,C,sh,el,hd,front,t,fl,glow,noSleeve){c.save();
 // 소매: 팔꿈치~손목 사이에서 아래로 늘어지는 넓은 천
 const col=front>0?C.haori:shade(C.haori,-.22),mx=(el[0]+hd[0])/2,my=(el[1]+hd[1])/2,drop=8+Math.sin(t*6)*1.2;
 c.lineCap='round';c.strokeStyle=OL;c.lineWidth=7.5;c.beginPath();c.moveTo(...sh);c.lineTo(...el);c.lineTo(...hd);c.stroke();
 c.strokeStyle=col;c.lineWidth=5.8;c.beginPath();c.moveTo(...sh);c.lineTo(...el);c.lineTo(...hd);c.stroke();
 if(!noSleeve){c.fillStyle=grad(c,my,my+drop,col);c.beginPath();c.moveTo(el[0],el[1]);c.lineTo(hd[0],hd[1]);c.quadraticCurveTo(mx+fl*.3+2,my+drop+2,mx-3+fl*.4,my+drop);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();c.fillStyle=shade(C.kimono,.1);c.beginPath();c.moveTo(hd[0],hd[1]);c.lineTo(hd[0]-1.5,hd[1]+2.5);c.lineTo(mx,my+drop*.6);c.fill()}
 c.fillStyle=C.skin;c.beginPath();c.arc(hd[0],hd[1],2.9,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();
 if(glow){c.globalCompositeOperation='lighter';c.drawImage(glowSpr(C.edge,48),hd[0]-16,hd[1]-16,32,32);c.globalCompositeOperation='source-over'}
 c.restore()}
function drawWeapon(c,C,h,a,act,p,t,J){c.save();c.translate(h[0],h[1]);c.rotate(-a+Math.PI/2);const w=C.wp,hot=['slash','slash2','overhead','thrust','spin','ult','kneel','stab'].includes(act);
 if(w==='katana'||w==='odachi'){const Lb=w==='odachi'?52:38;
  c.fillStyle='#1a1010';c.fillRect(-10,-1.9,11,3.8);c.strokeStyle='#e8e0d0';c.lineWidth=.6;for(let k=-9;k<0;k+=2.2){c.beginPath();c.moveTo(k,-1.8);c.lineTo(k+1.1,1.8);c.moveTo(k+1.1,-1.8);c.lineTo(k,1.8);c.stroke()}
  c.fillStyle='#d9a441';c.beginPath();c.ellipse(1.6,0,1.6,4.2,0,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  const g=c.createLinearGradient(0,-2.4,0,2);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#d4dae6');g.addColorStop(1,'#5a6070');c.fillStyle=g;c.beginPath();c.moveTo(3,-1.7);c.quadraticCurveTo(Lb*.6,-3.6,Lb,-.8);c.lineTo(Lb-3.5,1.5);c.quadraticCurveTo(Lb*.6,.7,3,1.7);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.6;c.beginPath();for(let x=5;x<Lb-4;x+=3)c.lineTo(x,-.4+Math.sin(x)*.5);c.stroke();
  if(hot){c.globalCompositeOperation='lighter';c.strokeStyle=C.edge;c.globalAlpha=.9;c.lineWidth=3;c.shadowColor=C.edge;c.shadowBlur=14;c.beginPath();c.moveTo(4,-1.6);c.quadraticCurveTo(Lb*.6,-3.4,Lb,-.8);c.stroke();c.shadowBlur=0;c.globalAlpha=1}}
 else if(w==='kunai'){c.fillStyle='#1a1010';c.fillRect(-7,-1.3,8,2.6);c.fillStyle='#d0d4e0';c.beginPath();c.moveTo(1,-3);c.lineTo(18,0);c.lineTo(1,3);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();c.strokeStyle='#d9a441';c.lineWidth=1.3;c.beginPath();c.arc(-9,0,2.4,0,TAU);c.stroke();if(hot||act==='throw'){c.globalCompositeOperation='lighter';c.drawImage(glowSpr('rgba(255,120,120,.7)',32),4,-8,16,16)}}
 else if(w==='talisman'){c.rotate(-Math.PI/2+.3);for(let k=-1;k<=1;k++){c.save();c.rotate(k*.35);c.fillStyle='#f6eed4';c.fillRect(-4,-16,8,15);c.strokeStyle='#c8282e';c.lineWidth=.6;c.strokeRect(-3,-15,6,13);c.fillStyle='#c8282e';c.font='6px serif';c.fillText('符',-3,-6);c.restore()}if(act==='cast'||act==='throw'||act==='ult'){c.globalCompositeOperation='lighter';c.drawImage(glowSpr('rgba(255,120,150,.8)',48),-16,-26,32,32)}}
 else if(w==='lantern'){c.strokeStyle='#4a2a14';c.lineWidth=2.2;c.beginPath();c.moveTo(0,0);c.lineTo(24,0);c.stroke();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();c.rotate(-Math.PI/2+Math.sin(t*3)*.15+(a-Math.PI/2)*.0);c.translate(0,-24);c.strokeStyle='#2a1a10';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(0,-6);c.stroke();c.drawImage(itemSpr('lantern'),-13,-31,26,26)}
 c.restore()}
/* ================= 오의 연출 (검사별 대형 이펙트) ================= */
function ultFx(h,D){const u=h.u,list=()=>{const L=G.en.filter(e=>!e.dead&&onScreen(e));if(G.boss)L.push(G.boss);return L};const el={fire:'fire',thunder:'thunder',water:'water',frost:'frost',blade:'phys',wind:'wind',talisman:'mark',kunai:'phys',lantern:'fire'}[u];
 G.slowT=0;G.uf=G.uf||[];const W=Math.max(VW,VH);
 const hitAll=(m,kb)=>list().forEach(e=>hit(e,D*m*(e.boss?.6:1),el,0,kb||60));
 switch(u){
  case'fire':G.uf.push({k:'wheel',t:0,d:1.4,c:h.col});for(let i=0;i<4;i++)G.dq.push({t:.15+i*.25,f:()=>{hitAll(.3,40);list().slice(0,14).forEach(e=>G.uf.push({k:'pillar',x:e.x,y:e.y,t:0,d:.6,c:'#ff7a2a'}))}});break;
  case'thunder':G.uf.push({k:'dark',t:0,d:1.5});for(let i=0;i<22;i++)G.dq.push({t:.1+i*.055,f:()=>{const L=list();if(!L.length)return;const e=pick(L);G.eff.push({k:'sky',x:e.x,y:e.y,t:.3,T:.3});burst('spark',e.x,e.y,10,320,.3,3,'#fff6a0');for(const o of near(e.x,e.y,70))hit(o,D*.35,'thunder');G.shake=Math.max(G.shake,8);sfx('thunder',1)}});break;
  case'water':G.uf.push({k:'dragon',t:0,d:1.8,a:0});heal(P.maxhp*.4);for(let i=0;i<6;i++)G.dq.push({t:.2+i*.25,f:()=>hitAll(.22,50)});break;
  case'blade':G.uf.push({k:'cleave',t:0,d:.9,a:Math.atan2(G.fy,G.fx)});G.dq.push({t:.25,f:()=>{hitAll(1.2,140);G.shake=24;burst('debris',G.px,G.py,40,600,1,5,'#8a6a4a')}});break;
  case'wind':for(let i=0;i<6;i++){const a=i/6*TAU;G.uf.push({k:'tornado',x:G.px,y:G.py,vx:Math.cos(a)*220,vy:Math.sin(a)*220,t:0,d:2.2,tick:0})}break;
  case'frost':G.uf.push({k:'blizzard',t:0,d:2});G.dq.push({t:.35,f:()=>{list().forEach(e=>{e.s.frz=3;G.uf.push({k:'spike',x:e.x,y:e.y,t:0,d:.9})});hitAll(.9,0)}});break;
  case'talisman':for(let i=0;i<24;i++)G.uf.push({k:'ofuda',i,t:0,d:1.6,fired:0});heal(P.maxhp*.25);break;
  case'kunai':for(let i=0;i<4;i++){const a=i/4*TAU+.4;G.uf.push({k:'clone',x:G.px+Math.cos(a)*90,y:G.py+Math.sin(a)*90,t:0,d:2.4,tick:0})}break;
  case'lantern':for(let i=0;i<40;i++)G.uf.push({k:'lamp',x:G.px+rr(-W*.6,W*.6),y:G.py+rr(-W*.4,W*.4),t:-R()*.8,d:1.6,boom:0});break;
 }}
function updUlt(dt){if(!G.uf)return;for(const f of G.uf){f.t+=dt;
  if(f.k==='tornado'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.995;f.vy*=.995;f.tick-=dt;if(f.tick<=0){f.tick=.2;for(const e of near(f.x,f.y,70)){hit(e,(40+G.lv*3)*P.might*.5,'wind',0,0);if(!e.boss){e.kx+=(f.x-e.x)*3;e.ky+=(f.y-e.y)*3}}}if(R()<.6)addP('spark',f.x+rr(-30,30),f.y+rr(-50,10),rr(-60,60),-120,.4,3,'#c8ffe0')}
  if(f.k==='clone'){f.tick-=dt;if(f.tick<=0&&f.t>.3){f.tick=.18;const t=nearest(f.x,f.y,500);if(t){const a=Math.atan2(t.y-f.y,t.x-f.x);proj({x:f.x,y:f.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:9,dmg:(30+G.lv*2)*P.might,pierce:3,t:1,el:'phys',kind:'kunai'});f.face=Math.cos(a)<0?-1:1;f.at=.12}}if(f.at)f.at-=dt}
  if(f.k==='ofuda'&&!f.fired&&f.t>.7+f.i*.03){f.fired=1;const a=f.i/24*TAU,x=G.px+Math.cos(a+f.t)*110,y=G.py+Math.sin(a+f.t)*110;proj({x,y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:10,dmg:(40+G.lv*3)*P.might,pierce:0,t:2.5,el:'mark',kind:'tal',home:1,ex:60})}
  if(f.k==='lamp'&&!f.boom&&f.t>f.d*.75){f.boom=1;boom(f.x,f.y-60,80,(30+G.lv*3)*P.might)}
  if(f.k==='dragon'){f.a+=dt*5;const x=G.px+Math.cos(f.a)*150,y=G.py+Math.sin(f.a)*110;for(const e of near(x,y,60))if(!e.dw||G.t-e.dw>.3){e.dw=G.t;hit(e,(30+G.lv*3)*P.might,'water',0,80)}if(R()<.8)addP('drop',x+rr(-20,20),y+rr(-20,20),rr(-80,80),rr(-80,0),.5,3,'#a8e8ff')}
 }G.uf=G.uf.filter(f=>f.t<f.d)}
function drawUlt(){if(!G.uf||!G.uf.length)return;const W=Math.max(VW,VH);
 for(const f of G.uf){const q=Math.max(0,f.t)/f.d,a=1-q;cx.save();
  switch(f.k){
   case'dark':cx.globalAlpha=Math.min(1,f.t*4)*a*.55;cx.fillStyle='#05030a';cx.fillRect(G.px-W,G.py-W,W*2,W*2);break;
   case'wheel':{cx.translate(G.px,G.py);cx.rotate(f.t*8);const r=60+q*W*.7;cx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){cx.globalAlpha=a*(.8-k*.2);cx.strokeStyle=['#fff2c0','#ff9a3a','#c8282e'][k];cx.lineWidth=[6,22,40][k];cx.beginPath();cx.arc(0,0,r-k*10,0,TAU);cx.stroke()}
    cx.globalAlpha=a;for(let k=0;k<16;k++){cx.save();cx.rotate(k*TAU/16);cx.drawImage(glowSpr('rgba(255,120,40,.9)',64),r-30,-30,60,60);cx.restore()}cx.fillStyle='#fff2c0';cx.font=`${40+q*40}px "Yuji Syuku",serif`;cx.textAlign='center';cx.textBaseline='middle';cx.globalAlpha=a*.8;cx.fillText('홍련',0,0);break}
   case'pillar':cx.globalCompositeOperation='lighter';cx.globalAlpha=a;{const g=cx.createLinearGradient(0,f.y-160,0,f.y);g.addColorStop(0,'rgba(255,90,20,0)');g.addColorStop(1,'rgba(255,200,100,.9)');cx.fillStyle=g;cx.fillRect(f.x-14*(1+q),f.y-160,28*(1+q),160)}break;
   case'dragon':{cx.globalCompositeOperation='lighter';const seg=26;for(let i=seg;i>=0;i--){const an=f.a-i*.09,x=G.px+Math.cos(an)*150,y=G.py+Math.sin(an)*110,r=(i===0?26:20-i*.55);cx.globalAlpha=Math.min(1,a*2)*(1-i/seg*.6);cx.drawImage(glowSpr('rgba(80,190,255,.85)',64),x-r*1.6,y-r*1.6,r*3.2,r*3.2)}
    const x=G.px+Math.cos(f.a)*150,y=G.py+Math.sin(f.a)*110;cx.globalAlpha=Math.min(1,a*2);cx.fillStyle='#e8faff';cx.beginPath();cx.arc(x+Math.cos(f.a+1.57)*8,y+Math.sin(f.a+1.57)*8,3,0,TAU);cx.fill();cx.strokeStyle='#e8faff';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+Math.cos(f.a+2)*30,y+Math.sin(f.a+2)*30);cx.moveTo(x,y);cx.lineTo(x+Math.cos(f.a+2.4)*26,y+Math.sin(f.a+2.4)*26);cx.stroke();break}
   case'cleave':{cx.translate(G.px,G.py);cx.rotate(f.a);cx.globalCompositeOperation='lighter';const L=W*1.2,w=10+Math.sin(q*Math.PI)*70;cx.globalAlpha=a;const g=cx.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgba(255,200,120,0)');g.addColorStop(.5,'rgba(255,250,230,1)');g.addColorStop(1,'rgba(255,200,120,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(-L*.2,0);cx.quadraticCurveTo(L*.4,-w,L,0);cx.quadraticCurveTo(L*.4,w*.4,-L*.2,0);cx.fill();break}
   case'tornado':{cx.translate(f.x,f.y);cx.globalCompositeOperation='lighter';for(let k=0;k<7;k++){const y=-k*14,r=14+k*6;cx.globalAlpha=a*.6;cx.strokeStyle='rgba(190,255,220,.9)';cx.lineWidth=3;cx.beginPath();cx.ellipse(Math.sin(f.t*8+k)*6,y,r,r*.3,0,f.t*12+k,f.t*12+k+4.4);cx.stroke()}break}
   case'blizzard':cx.globalAlpha=Math.min(1,f.t*3)*a*.35;cx.fillStyle='#cfefff';cx.fillRect(G.px-W,G.py-W,W*2,W*2);cx.globalAlpha=a;cx.fillStyle='#fff';for(let k=0;k<80;k++){const x=G.px+((k*97+f.t*600)%(W*1.4))-W*.7,y=G.py+((k*61+f.t*300)%(W))-W*.5;cx.fillRect(x,y,3,3)}break;
   case'spike':{const h=Math.min(1,q*4)*70;cx.globalAlpha=a;for(let k=-1;k<=1;k++){cx.fillStyle=k?'#b8e8ff':'#e8faff';cx.beginPath();cx.moveTo(f.x+k*12-8,f.y);cx.lineTo(f.x+k*12,f.y-h*(k?.7:1));cx.lineTo(f.x+k*12+8,f.y);cx.fill()}break}
   case'ofuda':{if(f.fired)break;const an=f.i/24*TAU+f.t,r=110*Math.min(1,f.t*3);const sp=itemSpr('tal');cx.translate(G.px+Math.cos(an)*r,G.py+Math.sin(an)*r);cx.rotate(an);cx.globalAlpha=Math.min(1,f.t*4);cx.drawImage(sp,-16,-16,32,32);break}
   case'clone':{cx.globalAlpha=Math.min(1,f.t*4)*Math.min(1,a*3)*.85;cx.drawImage(glowSpr('rgba(170,60,255,.6)',64),f.x-40,f.y-50,80,90);cx.drawImage(shadowSpr(f.at>0?'throw':'idle',f.at>0?1-f.at/.12:0,f.face||1),f.x-70,f.y-90);break}
   case'lamp':{if(f.t<0)break;const y=f.y-q*90;cx.globalAlpha=Math.min(1,f.t*3)*(f.boom?Math.max(0,1-(q-.75)*4):1);cx.globalCompositeOperation='lighter';cx.drawImage(glowSpr('rgba(255,170,60,.7)',64),f.x-40,y-40,80,80);cx.globalCompositeOperation='source-over';cx.drawImage(itemSpr('lantern'),f.x-22,y-22,44,44);break}
  }cx.restore()}}

const SHC=document.createElement('canvas');SHC.width=140;SHC.height=130;
function shadowSpr(act,p,face){const c=SHC.getContext('2d');c.clearRect(0,0,140,130);c.save();c.translate(70,120);drawHunter(c,G.hk,{t:G.t,run:0,ph:0,act,p,face});c.restore();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(28,10,40,.82)';c.fillRect(0,0,140,130);c.globalCompositeOperation='source-over';return SHC}

/* ================= 일러스트 컷아웃 리그 (그림 조각 + 몸통 격자 변형) ================= */
const CUT={kaede:{pre:'k1_',K:.2,blade:'#ffb08a',m:{armA:{x:-63.03,y:-334.62,w:38,h:156,px:-36.3,py:-328.68},armB:{x:20.46,y:-334.62,w:45,h:94,px:47.52,py:-328.68},head:{x:-27.72,y:-416.13,w:50,h:74,px:-3.3,py:-343.86},body:{x:-85.14,y:-360.36,w:172,h:362,hipY:-233.64,neck:[-3.3,-343.86],shA:[-36.3,-328.68],shB:[47.52,-328.68],handB:[29.7,-260.7]}}}};
const cutReady=hk=>{const C=CUT[hk];return C&&['body','head','armA','armB'].every(k=>ready(C.pre+k))};
// 삼각형 단위로 그림을 휘어 그리기 (아핀 텍스처 매핑)
function triImg(c,im,s0,s1,s2,d0,d1,d2){c.save();c.beginPath();const cx0=(d0[0]+d1[0]+d2[0])/3,cy0=(d0[1]+d1[1]+d2[1])/3,ex=p=>[p[0]+(p[0]-cx0)*.04,p[1]+(p[1]-cy0)*.04];const e0=ex(d0),e1=ex(d1),e2=ex(d2);c.moveTo(...e0);c.lineTo(...e1);c.lineTo(...e2);c.closePath();c.clip();
 const den=s0[0]*(s1[1]-s2[1])+s1[0]*(s2[1]-s0[1])+s2[0]*(s0[1]-s1[1]);if(!den){c.restore();return}
 const a=(d0[0]*(s1[1]-s2[1])+d1[0]*(s2[1]-s0[1])+d2[0]*(s0[1]-s1[1]))/den,b=(d0[1]*(s1[1]-s2[1])+d1[1]*(s2[1]-s0[1])+d2[1]*(s0[1]-s1[1]))/den,cc=(d0[0]*(s2[0]-s1[0])+d1[0]*(s0[0]-s2[0])+d2[0]*(s1[0]-s0[0]))/den,dd=(d0[1]*(s2[0]-s1[0])+d1[1]*(s0[0]-s2[0])+d2[1]*(s1[0]-s0[0]))/den,e=(d0[0]*(s1[0]*s2[1]-s2[0]*s1[1])+d1[0]*(s2[0]*s0[1]-s0[0]*s2[1])+d2[0]*(s0[0]*s1[1]-s1[0]*s0[1]))/den,f=(d0[1]*(s1[0]*s2[1]-s2[0]*s1[1])+d1[1]*(s2[0]*s0[1]-s0[0]*s2[1])+d2[1]*(s0[0]*s1[1]-s1[0]*s0[1]))/den;
 c.transform(a,b,cc,dd,e,f);c.drawImage(im,0,0);c.restore()}
function meshImg(c,im,M,cols,rows,fn){const P=[];for(let j=0;j<=rows;j++){const r=[];for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows;r.push([fn(M.x+u*M.w,M.y+v*M.h,u,v),[u*im.width,v*im.height]])}P.push(r)}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const A=P[j][i],B=P[j][i+1],C2=P[j+1][i],D=P[j+1][i+1];triImg(c,im,A[1],B[1],D[1],A[0],B[0],D[0]);triImg(c,im,A[1],D[1],C2[1],A[0],D[0],C2[0])}}
// 정면 컷아웃 자세 (rA·rB=팔 회전, tw=상체 비틀기, hy=웅크림, wr=칼 각도 보정, sw=칼 뽑음)
const CDEF={lean:0,tw:0,hy:0,hd:0,rA:.04,rB:0,wr:.25,sw:0,sq:0,spin:0,glow:0,circ:0,str:0};
const CS=(o)=>[[0,o],[1,o]];
const CACT={
 slash:[[0,{rB:.5,sw:1,tw:.05}],[.3,{rB:2.45,sw:1,tw:-.16,lean:-.06,hy:4,sq:-.03,hd:-.08}],[.55,{rB:-.95,sw:1,tw:.22,lean:.14,hy:14,sq:.07,hd:.06},'o'],[.8,{rB:-1.15,sw:1,tw:.2,lean:.12,hy:12}],[1,{rB:-1,sw:1,tw:.14,lean:.08,hy:8}]],
 slash2:[[0,{rB:1.1,sw:1,tw:.15,hy:8}],[.25,{rB:1.3,sw:1,tw:.2,hy:10,sq:.03}],[.55,{rB:-1.75,sw:1,tw:-.2,lean:.1,hy:6,sq:-.03},'o'],[1,{rB:-1.95,sw:1,tw:-.16,lean:.06,hy:4}]],
 thrust:[[0,{rB:-.2,sw:1,wr:-.2,hy:6,tw:.1}],[.3,{rB:-.1,sw:1,wr:-.3,hy:8,tw:.14,lean:-.06}],[.5,{rB:-1.5,sw:1,wr:-.05,hy:10,tw:-.12,lean:.2,sq:-.04},'o'],[1,{rB:-1.45,sw:1,wr:-.05,hy:10,tw:-.1,lean:.18}]],
 overhead:[[0,{rB:-1.2,rA:-.6,sw:1,hy:2}],[.35,{rB:-2.85,rA:-.9,sw:1,tw:-.08,lean:-.1,hy:-4,sq:-.06,hd:-.12}],[.5,{rB:-2.95,rA:-1,sw:1,lean:-.12,hy:-6,sq:-.07}],[.66,{rB:-.45,rA:.3,sw:1,tw:.1,lean:.25,hy:26,sq:.12},'o'],[1,{rB:-.5,rA:.25,sw:1,lean:.2,hy:22,sq:.06}]],
 spin:[[0,{rB:-1.5,rA:1.4,sw:1,hy:10,spin:0}],[1,{rB:-1.5,rA:1.4,sw:1,hy:10,spin:TAU}]],
 kneel:[[0,{hy:6,rB:-1.4,sw:1}],[.3,{hy:34,rB:-2.95,wr:.05,sw:1,rA:.5,glow:1,circ:1,sq:.04,hd:-.15},'o'],[1,{hy:34,rB:-2.95,wr:.05,sw:1,rA:.5,glow:1,circ:1,hd:-.15}]],
 stab:[[0,{rB:-2.6,wr:3.1,sw:1,hy:0,lean:-.05}],[.35,{rB:-2.75,wr:3.1,sw:1,hy:-4,sq:-.05}],[.55,{rB:-.15,wr:3.0,sw:1,hy:30,lean:.12,circ:1,sq:.1},'o'],[1,{rB:-.15,wr:3.0,sw:1,hy:28,circ:1}]],
 cast:[[0,{rA:-.8,glow:0}],[.3,{rA:-1.75,hd:-.1,glow:1,circ:1,lean:-.05}],[1,{rA:-1.75,hd:-.1,glow:1,circ:1,lean:-.05}]],
 throw:[[0,{rA:-2.4,tw:.12,lean:-.08}],[.3,{rA:-2.7,tw:.16,lean:-.1,sq:-.03}],[.5,{rA:.7,tw:-.18,lean:.14,sq:.05},'o'],[1,{rA:.45,tw:-.1,lean:.08}]],
 dash:CS({lean:.42,hy:10,rA:.9,rB:-.6,str:.08,hd:-.1}),
 hurt:[[0,{lean:-.25,hd:.3,hy:6,rA:-.3,rB:.3,sq:.05}],[1,{lean:-.04,hd:0,hy:2}]],
 ult:[[0,{hy:10,rB:-1.6,sw:1}],[.35,{hy:30,rB:-2.95,rA:-.6,sw:1,circ:1,glow:1,sq:.06,hd:-.15}],[.5,{hy:30,rB:-3.05,rA:-.7,sw:1,circ:1,glow:1}],[.64,{rB:-.6,rA:.4,sw:1,tw:.25,lean:.3,hy:24,sq:.1},'o'],[1,{rB:-.55,rA:.35,sw:1,tw:.2,lean:.26,hy:22}]]
};
function drawCutout(c,hk,A){const C=CUT[hk],M=C.m,B=M.body,K=C.K,t=A.t,act=A.act||'idle',p=A.p||0,run=Math.min(1,A.run||0),ph=A.ph||0,st=A.st||{},dt=A.dt||1/60;
 let T=Object.assign({},CDEF);const br=Math.sin(t*2.3);T.hd+=Math.sin(t*.9)*.035;T.rA+=br*.03;
 if(run>.02){const s=Math.sin(ph);T.lean+=.1*run;T.rA+=s*.45*run;T.rB+=-s*.18*run;T.hy+=(2.5-Math.cos(2*ph)*2.5)*run;T.hd+=-.05*run}
 const AK=CACT[act];if(AK){const K2=kfr(AK,p,CDEF);for(const k in K2){if(k==='rA'&&run>.3&&!['cast','throw','overhead','spin','ult'].includes(act))continue;T[k]=K2[k]+(k==='hy'&&run>.3?(2.5-Math.cos(2*ph)*2.5)*run:0)}}
 if(A.st){const cur=st.cut||(st.cut=Object.assign({},T)),kk=1-Math.exp(-dt*(act==='idle'?14:36));for(const k in T){if(k==='spin'||k==='circ'||k==='glow'||k==='sw'){cur[k]=T[k];continue}cur[k]+=(T[k]-cur[k])*kk}T=cur}
 const hipY=B.hipY,top=B.y,bot=0,legH=-hipY;
 // 몸통 변형 함수: 아래(발)는 고정, 위로 갈수록 기울기·비틀기, 하카마는 걸음·펄럭임
 const def=(x,y,u)=>{let X=x,Y=y;const hgt=-y;
  if(y<hipY){const k=(hipY-y)/(hipY-top);X+=T.tw*k*40;Y+=br*1.2*k}
  X+=T.lean*hgt*.35;
  // 웅크림: 다리 부분을 눌러 엉덩이를 낮춤
  const w=clamp(hgt/legH,0,1);Y+=T.hy*Math.min(1,w*1.15);
  if(y>hipY){const lw=Math.pow(1-(y-hipY)/(bot-hipY)*-1,1),side=x<0?-1:1,ww=clamp((y-hipY)/(-hipY),0,1);
   X+=Math.sin(ph+(side<0?0:Math.PI))*14*run*ww;Y-=Math.max(0,Math.cos(ph+(side<0?0:Math.PI)))*9*run*ww*ww;
   X+=(Math.sin(t*2.6+u*3)*2.5-run*10-(act==='dash'?14:0))*ww*ww}
  return[X*K,Y*K]};
 const tf=(x,y)=>def(x,y,.5);
 c.save();c.scale(A.face||1,1);
 if(T.circ>.5)magicCircle(c,{edge:C.blade},t);
 if(T.spin)c.scale(Math.cos(T.spin)||.01,1);
 c.scale(1+T.sq*.6+T.str*-.5,1-T.sq+T.str);
 const im=k=>img(C.pre+k);
 if(A.cheap){c.drawImage(im('body'),B.x*K,B.y*K,B.w*K,B.h*K)}else meshImg(c,im('body'),B,4,12,def);
 // 머리
 const nk=tf(...B.neck),H=M.head;c.save();c.translate(...nk);c.rotate(T.hd+T.lean*.3+T.tw*.2);c.drawImage(im('head'),(H.x-H.px)*K,(H.y-H.py)*K,H.w*K,H.h*K);c.restore();
 // 팔 A (빈손)
 const drawArm=(k,sh,r)=>{const P2=M[k],s=tf(...sh);c.save();c.translate(...s);c.rotate(r);c.drawImage(im(k),(P2.x-P2.px)*K,(P2.y-P2.py)*K,P2.w*K,P2.h*K);c.restore();return s};
 const sA=drawArm('armA',B.shA,T.rA);
 if(T.glow>.5){const P2=M.armA,hx=sA[0]+Math.sin(-T.rA)*(P2.h*K*.9),hy2=sA[1]+Math.cos(T.rA)*(P2.h*K*.9);c.globalCompositeOperation='lighter';c.drawImage(glowSpr(C.blade,48),hx-18,hy2-18,36,36);c.globalCompositeOperation='source-over'}
 // 칼 (팔 B 손에서 팔 방향으로 뻗음)
 const sB=tf(...B.shB),hb=[(B.handB[0]-B.shB[0])*K,(B.handB[1]-B.shB[1])*K],hr=rot(hb[0],hb[1],T.rB),hand=[sB[0]+hr[0],sB[1]+hr[1]];
 const armDir=Math.atan2(hr[1],hr[0]),ba=Math.PI/2-(armDir+T.wr);let tip=null;
 if(T.sw>.5){drawWeapon(c,RIG.kaede,hand,ba,act,p,t);tip=[hand[0]+Math.cos(armDir+T.wr)*38,hand[1]+Math.sin(armDir+T.wr)*38]}
 drawArm('armB',B.shB,T.rB);
 c.restore();
 const fx=(A.face||1)*(T.spin?Math.cos(T.spin):1)*(1+T.sq*.6);return{tip:tip?[tip[0]*fx,tip[1]*(1-T.sq+T.str)]:[hand[0]*fx,hand[1]]}}
/* ================= 3D로 구운 스프라이트 (8방향, 모션 캡처 동작) ================= */
const S3M={"kaede":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":1.6666666269302368},"run":{"row":5,"F":8,"loop":true,"dur":0.6666666865348816},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.5333333611488342},"a3":{"row":20,"F":8,"loop":false,"dur":2},"s1":{"row":25,"F":8,"loop":false,"dur":1.5666667222976685},"s2":{"row":30,"F":8,"loop":false,"dur":1.5333333015441895},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1,"a2":1,"a3":1,"ult":1}},"oni":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":6,"loop":true,"dur":1.3333333730697632},"run":{"row":5,"F":8,"loop":true,"dur":1.3333333730697632},"atk":{"row":10,"F":7,"loop":false,"dur":1.7999999523162842},"hurt":{"row":15,"F":4,"loop":false,"dur":0.8333333134651184},"die":{"row":20,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4]},"ren":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.5},"run":{"row":5,"F":8,"loop":true,"dur":0.9333333373069763},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.5333333611488342},"a3":{"row":20,"F":8,"loop":false,"dur":2},"s1":{"row":25,"F":8,"loop":false,"dur":0.9666666388511658},"s2":{"row":30,"F":8,"loop":false,"dur":0.5},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1,"a2":1,"a3":1,"ult":1}},"shizuku":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.0999999046325684},"run":{"row":5,"F":8,"loop":true,"dur":0.9333333373069763},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.5333333611488342},"a3":{"row":20,"F":8,"loop":false,"dur":2},"s1":{"row":25,"F":8,"loop":false,"dur":0.5333333611488342},"s2":{"row":30,"F":8,"loop":false,"dur":3},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1,"a2":1,"a3":1,"s2":1,"ult":1}},"akane":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.5},"run":{"row":5,"F":8,"loop":true,"dur":0.9333333373069763},"a1":{"row":10,"F":6,"loop":false,"dur":1.5333333015441895},"a2":{"row":15,"F":6,"loop":false,"dur":2},"a3":{"row":20,"F":8,"loop":false,"dur":0.8333333134651184},"s1":{"row":25,"F":8,"loop":false,"dur":1.100000023841858},"s2":{"row":30,"F":8,"loop":false,"dur":1.2333333492279053},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a2":1,"ult":1}},"genzo":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.5},"run":{"row":5,"F":8,"loop":true,"dur":0.6666666865348816},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.5333333611488342},"a3":{"row":20,"F":8,"loop":false,"dur":2},"s1":{"row":25,"F":8,"loop":false,"dur":0.8333333134651184},"s2":{"row":30,"F":8,"loop":false,"dur":1.5666667222976685},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1,"a2":1,"a3":1,"ult":1}},"yuki":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":1.6666666269302368},"run":{"row":5,"F":8,"loop":true,"dur":0.6666666865348816},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.5333333611488342},"a3":{"row":20,"F":8,"loop":false,"dur":2},"s1":{"row":25,"F":8,"loop":false,"dur":0.5},"s2":{"row":30,"F":8,"loop":false,"dur":1.5333333015441895},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1,"a2":1,"a3":1,"ult":1}},"haru":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.0999999046325684},"run":{"row":5,"F":8,"loop":true,"dur":0.9333333373069763},"a1":{"row":10,"F":6,"loop":false,"dur":0.5},"a2":{"row":15,"F":6,"loop":false,"dur":1.3333333730697632},"a3":{"row":20,"F":8,"loop":false,"dur":0.5},"s1":{"row":25,"F":8,"loop":false,"dur":0.5333333611488342},"s2":{"row":30,"F":8,"loop":false,"dur":1.3333333730697632},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":0.5333333611488342},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{}},"kage":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.933333396911621},"run":{"row":5,"F":8,"loop":true,"dur":0.6666666865348816},"a1":{"row":10,"F":6,"loop":false,"dur":0.8666666746139526},"a2":{"row":15,"F":6,"loop":false,"dur":1},"a3":{"row":20,"F":8,"loop":false,"dur":1.3333333730697632},"s1":{"row":25,"F":8,"loop":false,"dur":1.4666666984558105},"s2":{"row":30,"F":8,"loop":false,"dur":0.9666666388511658},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.4666666984558105},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":3},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"ult":1}},"tsubaki":{"W":160,"H":176,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.5},"run":{"row":5,"F":8,"loop":true,"dur":0.9333333373069763},"a1":{"row":10,"F":6,"loop":false,"dur":0.4333333373069763},"a2":{"row":15,"F":6,"loop":false,"dur":0.46666666865348816},"a3":{"row":20,"F":8,"loop":false,"dur":0.5},"s1":{"row":25,"F":8,"loop":false,"dur":0.5},"s2":{"row":30,"F":8,"loop":false,"dur":0.46666666865348816},"sk":{"row":35,"F":7,"loop":false,"dur":1.5333333015441895},"cast":{"row":40,"F":6,"loop":false,"dur":0.5},"throw":{"row":45,"F":6,"loop":false,"dur":1.3333333730697632},"dash":{"row":50,"F":6,"loop":false,"dur":1.5666667222976685},"hurt":{"row":55,"F":4,"loop":false,"dur":0.8333333134651184},"ult":{"row":60,"F":10,"loop":false,"dur":0.46666666865348816},"die":{"row":65,"F":7,"loop":false,"dur":2.4000000953674316}},"dirs":[0,7,6,5,4],"rev":{"a1":1}}};
const S3={kaede:{img:'s3_kaede',m:S3M.kaede,sc:.93,fy:154,rev:S3M.kaede.rev||{}},ren:{img:'s3_ren',m:S3M.ren,sc:.93,fy:154,rev:S3M.ren.rev||{}},shizuku:{img:'s3_shizuku',m:S3M.shizuku,sc:.93,fy:154,rev:S3M.shizuku.rev||{}},akane:{img:'s3_akane',m:S3M.akane,sc:.93,fy:154,rev:S3M.akane.rev||{}},genzo:{img:'s3_genzo',m:S3M.genzo,sc:.93,fy:154,rev:S3M.genzo.rev||{}},yuki:{img:'s3_yuki',m:S3M.yuki,sc:.93,fy:154,rev:S3M.yuki.rev||{}},haru:{img:'s3_haru',m:S3M.haru,sc:.93,fy:154,rev:S3M.haru.rev||{}},kage:{img:'s3_kage',m:S3M.kage,sc:.93,fy:154,rev:S3M.kage.rev||{}},tsubaki:{img:'s3_tsubaki',m:S3M.tsubaki,sc:.93,fy:154,rev:S3M.tsubaki.rev||{}},oni:{img:'s3_oni',m:S3M.oni,sc:.93,fy:160,rev:{}}};
const EMETA={"spider":{"W":150,"H":120,"anims":{"idle":{"row":0,"F":6,"loop":true,"dur":4.166666507720947},"run":{"row":5,"F":8,"loop":true,"dur":0.8333333134651184},"atk":{"row":10,"F":7,"loop":false,"dur":0.75},"die":{"row":15,"F":7,"loop":false,"dur":1.0416666269302368}},"dirs":[0,7,6,5,4],"fy":73},"foxe":{"W":140,"H":112,"anims":{"idle":{"row":0,"F":6,"loop":true,"dur":3.3333332538604736},"run":{"row":5,"F":8,"loop":true,"dur":0.5416666865348816},"atk":{"row":10,"F":7,"loop":false,"dur":1.3333333730697632},"die":{"row":15,"F":7,"loop":false,"dur":1.0416666269302368}},"dirs":[0,7,6,5,4],"fy":71}};S3.spider={img:'s3_spider',m:EMETA.spider,sc:.93,fy:EMETA.spider.fy,rev:{}};S3.foxe={img:'s3_foxe',m:EMETA.foxe,sc:.93,fy:EMETA.foxe.fy,rev:{}};
const S3E={spider:{k:'spider',sc:1,fo:6,hw:33,hh:25},fox:{k:'foxe',sc:.9,fo:13,hw:32,hh:24},lesser:{k:'oni',sc:.78,tint:'hue-rotate(160deg) saturate(.6)'},oni:{k:'oni',sc:1},caster:{k:'oni',sc:.82,tint:'hue-rotate(230deg) saturate(1.6) brightness(1.1)'},husk:{k:'oni',sc:1.08,tint:'saturate(.2) brightness(.8)'},giant:{k:'oni',sc:1.55,tint:'hue-rotate(-20deg) saturate(1.4)'},charger:{k:'oni',sc:.95,tint:'hue-rotate(25deg) saturate(1.8) brightness(1.15)'},splitter:{k:'oni',sc:.9,tint:'hue-rotate(110deg) saturate(1.3) brightness(1.25)'},wisp:{k:'oni',sc:.55,tint:'hue-rotate(110deg) saturate(1.5) brightness(1.5)'}};
let s3Ready=k=>S3[k]&&ready(S3[k].img);
// 화면 각도(라디안, 오른쪽=0, 아래=+) → [방향 줄 번호, 좌우 반전]
function s3Dir(a){const s=((Math.round(a/(Math.PI/4))%8)+8)%8;return[[2,0],[3,0],[4,0],[3,1],[2,1],[1,1],[0,0],[1,0]][s]}
function s3Draw(c,k,anim,u,ang,x,y,scl,flash,tint){const S=S3[k],M=S.m,A=M.anims[anim]||M.anims.idle;const [d,fl]=s3Dir(ang+(S.rev&&S.rev[M.anims[anim]?anim:'idle']?Math.PI:0));const F=A.F,fi=A.loop?Math.floor(((u%1)+1)%1*F)%F:Math.min(F-1,Math.floor(clamp(u,0,1)*F));
 const im=img(S.img),W=M.W,H=M.H,s=S.sc*(scl||1),ry=(A.row+d)*H,BB=S3BB[S.img],bb=BB&&BB[A.row+d]&&BB[A.row+d][fi],bx=bb?bb[0]:0,by=bb?bb[1]:0,bw=bb?bb[2]-bx:W,bh=bb?bb[3]-by:H,sx=fi*W+bx,sy=ry+by,tf=tint?tintFrame(S,im,tint,sx,sy,bw,bh):null,w=bw*s,h=bh*s,dy=y+(by-S.fy)*s,ofx=(bx-W/2)*s;let dx=x+ofx;if(fl){c.save();c.translate(x,0);c.scale(-1,1);dx=ofx}
 if(tf)c.drawImage(tf,dx,dy,w,h);else c.drawImage(im,sx,sy,bw,bh,dx,dy,w,h);
 if(flash){const a=c.globalAlpha,m=c.globalCompositeOperation;c.globalCompositeOperation='lighter';c.globalAlpha=a*.6;if(tf)c.drawImage(tf,dx,dy,w,h);else c.drawImage(im,sx,sy,bw,bh,dx,dy,w,h);c.globalAlpha=a;c.globalCompositeOperation=m}
 if(fl)c.restore()}
// 색 바꾼 프레임은 한 번만 그려 두고 다시 쓴다 (매 프레임 필터는 느림)
let TFN=0;const TFC=new Map();
// 칸마다 실제 그림이 있는 네모 (빈 부분은 그리지 않는다)
const S3BB={"s3_oni":[[[49,31,112,148],[49,29,112,148],[49,27,112,148],[49,25,111,148],[49,27,112,148],[49,30,112,148],0,0],[[64,38,114,152],[64,36,113,152],[64,34,113,151],[64,33,112,151],[64,34,112,152],[64,36,114,152],0,0],[[58,53,121,154],[57,52,120,153],[56,49,118,153],[56,47,117,153],[56,49,118,153],[57,51,120,153],0,0],[[48,59,122,151],[48,57,121,151],[47,55,120,150],[47,54,120,150],[47,55,120,150],[48,57,121,151],0,0],[[48,59,111,163],[48,58,111,163],[48,55,111,162],[49,54,111,161],[48,55,111,162],[48,58,111,163],0,0],[[49,21,124,148],[49,23,126,152],[48,18,126,142],[47,18,125,146],[45,22,121,153],[49,23,121,153],[49,17,122,135],[49,16,123,140]],[[59,27,115,156],[57,30,113,159],[57,24,115,153],[48,24,126,141],[39,28,129,144],[38,32,124,143],[52,26,118,145],[61,23,115,149]],[[45,41,128,153],[40,46,121,153],[54,41,122,154],[50,40,120,154],[40,43,121,152],[36,49,120,152],[57,43,123,151],[55,40,121,151]],[[32,53,125,152],[28,57,116,147],[37,51,112,148],[52,50,115,159],[52,53,125,163],[51,57,121,157],[46,51,113,150],[40,51,119,145]],[[35,56,111,162],[34,59,111,153],[34,53,112,140],[35,52,113,150],[39,55,115,158],[39,58,111,149],[38,53,111,141],[37,53,111,152]],[[49,31,112,148],[37,48,132,157],[34,26,118,150],[38,50,119,139],[34,41,117,147],[37,30,114,147],[49,31,112,148],0],[[64,38,114,152],[53,54,114,160],[39,39,131,156],[31,46,125,149],[48,44,121,152],[59,36,115,150],[64,38,114,152],0],[[58,53,121,154],[43,58,120,160],[57,46,141,158],[49,56,130,157],[61,55,124,157],[58,51,118,152],[58,53,121,154],0],[[48,59,122,151],[20,56,129,150],[43,56,129,151],[52,55,137,158],[48,59,134,153],[49,57,130,150],[48,59,122,151],0],[[48,59,111,163],[28,50,123,158],[42,66,126,161],[41,65,122,169],[43,70,126,165],[46,58,123,163],[48,59,111,163],0],[[47,51,122,150],[46,49,112,169],[43,59,114,166],[44,71,119,176],0,0,0,0],[[62,60,127,156],[35,57,142,160],[32,68,144,156],[32,77,152,166],0,0,0,0],[[52,67,138,154],[20,72,153,147],[18,92,157,147],[19,108,160,161],0,0,0,0],[[45,74,140,160],[28,70,127,154],[34,91,153,165],[34,99,159,176],0,0,0,0],[[38,76,113,175],[48,74,114,157],[46,82,117,176],[41,90,115,176],0,0,0,0],[[48,26,108,151],[50,33,122,148],[49,66,125,133],[42,50,132,176],[43,71,132,176],[43,71,132,176],[43,71,132,176],0],[[59,26,99,153],[62,37,115,154],[57,63,128,145],[12,56,144,176],[12,77,160,176],[12,78,160,176],[12,78,160,176],0],[[45,26,111,152],[53,45,125,154],[56,56,142,156],[5,88,160,163],[2,98,160,169],[1,99,160,170],[1,99,160,170],0],[[42,29,116,146],[45,49,124,151],[57,50,136,163],[0,77,152,156],[0,81,157,176],[0,81,157,176],[0,81,157,176],0],[[52,29,112,156],[38,49,110,161],[35,48,111,176],[28,79,118,172],[28,84,117,176],[29,84,117,176],[29,84,117,176],0]],"s3_spider":[[[40,49,110,91],[40,49,110,91],[40,48,110,91],[40,48,110,91],[40,48,110,91],[40,49,110,91],0,0],[[38,47,112,97],[39,47,112,97],[39,46,112,97],[38,46,112,97],[38,46,112,97],[38,47,112,97],0,0],[[47,43,107,96],[47,42,108,96],[47,42,107,96],[47,41,107,96],[47,42,107,96],[47,42,107,96],0,0],[[38,43,112,97],[38,43,113,97],[38,42,112,97],[38,42,112,97],[38,43,112,97],[38,43,112,97],0,0],[[40,44,110,94],[40,43,110,94],[40,42,110,94],[40,41,110,94],[40,42,110,94],[40,43,110,94],0,0],[[40,49,110,91],[39,48,109,88],[39,48,110,88],[39,48,109,90],[40,48,110,91],[40,48,110,90],[42,47,110,88],[41,49,111,90]],[[38,48,112,95],[42,48,108,92],[44,45,109,94],[45,44,111,96],[44,47,112,97],[45,48,110,96],[42,46,106,94],[39,46,113,95]],[[47,43,107,96],[47,42,102,94],[47,42,102,93],[47,42,105,95],[47,44,107,95],[47,44,104,96],[47,43,101,96],[47,43,107,96]],[[40,43,112,97],[44,43,108,94],[42,44,111,93],[39,44,113,94],[38,45,114,97],[39,44,112,96],[41,43,107,94],[41,43,112,97]],[[40,44,110,94],[41,43,111,91],[40,43,111,89],[40,43,110,91],[40,44,110,93],[40,44,110,92],[40,43,109,88],[39,43,109,92]],[[40,49,110,91],[39,51,110,91],[39,42,110,91],[40,43,110,91],[41,44,111,91],[41,47,111,92],[40,49,110,91],0],[[38,47,112,97],[39,46,112,97],[39,41,111,97],[39,42,113,97],[38,44,119,97],[37,45,114,97],[38,47,112,97],0],[[47,43,107,96],[43,44,107,96],[42,44,104,96],[47,43,110,96],[47,44,119,96],[47,43,113,96],[47,43,107,96],0],[[38,43,112,97],[38,43,114,97],[38,43,113,97],[38,44,113,98],[39,45,118,102],[38,45,116,99],[38,43,112,97],0],[[40,44,110,94],[41,40,111,94],[40,40,111,88],[40,42,110,92],[39,45,110,101],[39,45,109,98],[40,44,110,94],0],[[40,49,110,91],[41,50,111,91],[40,21,115,82],[57,12,107,75],[51,37,101,85],[53,34,102,85],[53,34,102,85],0],[[38,47,112,97],[38,47,113,97],[41,30,116,69],[52,8,108,72],[55,30,101,83],[55,28,102,83],[55,28,102,83],0],[[47,43,107,96],[46,45,109,96],[45,38,106,70],[48,11,99,65],[51,32,102,88],[51,29,101,85],[51,29,101,85],0],[[38,43,112,97],[38,45,113,99],[38,28,112,72],[40,12,97,64],[49,36,104,90],[47,33,103,87],[47,33,103,87],0],[[40,44,110,94],[40,45,110,95],[35,23,109,84],[43,11,93,64],[49,37,99,86],[48,34,97,86],[48,34,97,86],0]],"s3_foxe":[[[61,27,79,84],[61,27,79,85],[61,27,79,85],[60,27,79,86],[60,27,79,85],[61,27,79,85],0,0],[[42,29,96,81],[42,30,97,81],[42,29,96,81],[42,29,95,81],[42,29,95,81],[42,29,95,81],0,0],[[33,40,105,77],[33,40,105,77],[33,40,105,77],[33,40,105,77],[33,40,105,77],[33,40,105,77],0,0],[[42,36,96,83],[42,36,95,83],[42,36,95,83],[42,36,97,83],[42,36,97,83],[42,35,96,83],0,0],[[61,30,79,84],[61,30,79,84],[61,30,79,84],[61,30,79,84],[61,30,79,84],[61,30,79,84],0,0],[[61,28,80,81],[61,27,79,80],[61,27,79,84],[61,27,79,93],[62,28,79,95],[61,28,80,91],[61,29,80,80],[61,28,80,81]],[[45,32,99,79],[43,30,98,78],[41,29,96,78],[40,29,96,86],[42,31,96,88],[40,32,98,83],[41,32,99,77],[43,32,100,80]],[[37,39,107,73],[34,40,107,74],[30,40,106,76],[29,40,104,76],[31,42,104,75],[28,44,105,77],[29,44,105,77],[35,38,107,76]],[[45,27,98,84],[43,28,98,85],[41,32,97,85],[40,43,96,82],[42,43,96,79],[40,40,97,79],[41,29,98,80],[43,26,98,81]],[[61,22,79,89],[61,23,79,88],[61,25,79,88],[62,38,79,84],[61,40,78,80],[60,35,79,80],[60,22,79,85],[60,21,79,87]],[[61,27,79,84],[61,30,79,92],[61,27,82,87],[61,31,81,86],[61,31,81,86],[61,31,80,93],[61,27,79,84],0],[[42,29,96,81],[45,32,93,87],[46,33,101,82],[45,38,100,81],[43,37,100,81],[40,32,93,86],[42,29,96,81],0],[[33,40,105,77],[36,41,102,77],[38,47,108,77],[37,48,107,77],[35,48,107,77],[29,41,100,77],[33,40,105,77],0],[[42,36,96,83],[45,45,95,82],[46,43,99,86],[45,41,98,86],[43,40,98,85],[40,39,93,83],[42,36,96,83],0],[[61,30,79,84],[61,41,79,83],[59,39,79,88],[59,36,79,88],[59,35,79,86],[61,33,79,84],[61,30,79,84],0],[[61,27,79,84],[54,29,82,81],[41,31,75,83],[35,44,74,84],[35,44,73,95],[35,45,73,98],[36,46,73,98],0],[[42,29,96,81],[38,34,95,79],[39,28,85,79],[30,37,84,79],[23,37,84,79],[20,37,84,81],[21,37,84,81],0],[[33,40,105,77],[32,41,99,76],[41,34,98,75],[39,33,104,75],[31,44,104,74],[30,43,104,74],[30,43,104,74],0],[[42,36,96,83],[44,30,91,82],[57,27,108,81],[57,28,111,81],[58,36,111,80],[56,38,111,80],[56,38,111,80],0],[[61,30,79,84],[59,27,86,84],[65,30,99,84],[66,35,105,91],[67,40,105,91],[67,42,105,92],[67,42,104,92],0]]};
const TFB={f:0,n:0};
function tintFrame(S,im,tint,sx,sy,W,H){const k=S.img+'|'+tint+'|'+sx+'|'+sy;let f=TFC.get(k);if(f)return f;if(TFB.n>=6)return null;if(!TFB.n++)requestAnimationFrame(()=>{TFB.n=0});if(TFN>3000){let d=0;for(const kk of TFC.keys()){TFC.delete(kk);if(++d>=300)break}TFN-=d}
 f=document.createElement('canvas');f.width=W;f.height=H;const x=f.getContext('2d');x.filter=tint;x.drawImage(im,sx,sy,W,H,0,0,W,H);TFC.set(k,f);TFN++;return f}
function tintSpr(sp,tint){const m=sp._tc||(sp._tc={});if(m[tint])return m[tint];const f=document.createElement('canvas');f.width=sp.width;f.height=sp.height;const x=f.getContext('2d');x.filter=tint;x.drawImage(sp,0,0);return m[tint]=f}
// 검사 동작 → 구운 애니 (u 범위)
const S3ACT={thrust:['a1',0,1],slash:['a2',0,1],slash2:['a3',0,.55],overhead:['sk',0,1],spin:['a3',0,.6],kneel:['cast',0,1],stab:['sk',.1,1],cast:['cast',0,1],throw:['throw',0,1],dash:['dash',0,1],hurt:['hurt',0,1],ult:['ult',0,.75],s1:['s1',0,1],s2:['s2',0,1]};
const HRS={};
function s3Hero(c,hk,A){const S=S3[hk],M=S.m,act=A.act||'idle',run=A.run||0;let anim,u;const m=S3ACT[act];
 if(m){anim=m[0];u=m[1]+(m[2]-m[1])*clamp(A.p||0,0,1)}else if(run>.3){anim='run';u=(A.ph!==undefined?A.ph/12:A.t)/M.anims.run.dur}else{anim='idle';u=A.t/M.anims.idle.dur}
 let ang=A.ang!==undefined?A.ang:((A.face||1)<0?Math.PI:0);
 if(A.cheap){s3Draw(c,hk,anim,u,ang,0,0,1,0,A.tint);return{tip:null}}
 const R0=HRS[hk]||(HRS[hk]={ang,anim,u,cf:0,pa:null,pu:0,pang:0,lt:A.t}),dt=clamp(A.t-R0.lt,0,.1);R0.lt=A.t;
 // 방향: 공격 중엔 즉시, 이동 중엔 부드럽게 돌기
 if(m)R0.ang=ang;else{let d=ang-R0.ang;d=Math.atan2(Math.sin(d),Math.cos(d));R0.ang+=d*Math.min(1,dt*14);ang=R0.ang}
 // 동작 바뀔 때 잠깐 겹쳐 이어 붙이기
 if(anim!==R0.anim){R0.pa=R0.anim;R0.pu=R0.u;R0.pang=R0.ang0||ang;R0.cf=.12}R0.anim=anim;R0.u=u;R0.ang0=ang;
 if(R0.cf>0&&R0.pa){R0.cf-=dt;c.save();c.globalAlpha*=Math.max(0,R0.cf/.12)*.85;s3Draw(c,hk,R0.pa,R0.pu,R0.pang,0,0,1,0,A.tint);c.restore()}
 s3Draw(c,hk,anim,u,ang,0,0,1,0,A.tint);return{tip:null}}

// 동반 고양이 (하루·츠바키)
const CATM={"W":96,"H":88,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":1.6},"run":{"row":5,"F":8,"loop":true,"dur":0.45}},"dirs":[0,7,6,5,4]};
const CATK={haru:'c3_haru',tsubaki:'c3_tsubaki'};
function catStep(dt){if(!G||!CATK[G.hk])return;let c=G.cat;if(!c)c=G.cat={x:G.px-30,y:G.py+40,a:0,run:0,ph:0};
 const side=(G.face||1)>0?-1:1,tx=c.task?c.task.x:G.px+side*34,ty=c.task?c.task.y:G.py+52,dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy);
 if(d>300){c.x=tx;c.y=ty}const want=d>14;const sp=c.task?380:Math.min(d*4,165*(P.speed||1)*(G.dashT>0?3.2:1.1));
 if(want){c.x+=dx/d*sp*dt;c.y+=dy/d*sp*dt;c.a=Math.atan2(dy,dx)}else if(d<1&&G.fx!==undefined)c.a=Math.atan2(G.fy,G.fx);
 c.run+=((want?1:0)-c.run)*.25;c.ph+=dt}
function catDraw(cx){if(!G||!G.cat||!CATK[G.hk])return;const c=G.cat,im=img(CATK[G.hk]);if(!im||!im.width)return;const an=c.run>.5?'run':'idle',A=CATM.anims[an];
 const [d,fl]=s3Dir(c.a);const fi=Math.floor((c.ph/A.dur*A.F))%A.F,W=CATM.W,H=CATM.H,s=.93*1.22;
 cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(c.x,c.y,13,4,0,0,TAU);cx.fill();
 cx.save();cx.translate(c.x,c.y);if(fl)cx.scale(-1,1);cx.drawImage(im,fi*W,(A.row+d)*H,W,H,-W/2*s,-53*s,W*s,H*s);cx.restore()}

/* ================= 검사 리그 v3: 키프레임 애니메이션 + 다리 IK + 관성 보간 + 천·머리카락 물리 ================= */
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mixP=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
const Lv=(a,l)=>[Math.sin(a)*l,Math.cos(a)*l];
function ik2(s,t,l1,l2,dir){const dx=t[0]-s[0],dy=t[1]-s[1];let d=Math.hypot(dx,dy);const b=Math.atan2(dy,dx);d=clamp(d,Math.abs(l1-l2)+.01,l1+l2-.01);const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[[s[0]+Math.cos(b+dir*a)*l1,s[1]+Math.sin(b+dir*a)*l1],[s[0]+Math.cos(b)*d,s[1]+Math.sin(b)*d]]}
// 기본 자세(중단 겨눔) + 무기별 대기 자세
const PDEF={hx:0,hy:2.5,tl:.06,hd:0,fs:.45,fe:.85,wr:.9,bs:-.15,be:.5,two:1,ff:7,fb:-7,lf:0,lb:0,sq:0,spin:0,glow:0,circ:0};
const WIDLE={odachi:{fs:.35,fe:.65,wr:.45,hy:3.5,ff:8,fb:-8},talisman:{fs:.3,fe:1.35,wr:.1,two:0,bs:.25,be:.9,tl:.02},lantern:{fs:.85,fe:.3,wr:.35,two:0,bs:.1,be:.6},kunai:{fs:.3,fe:1.0,wr:1.9,two:0,bs:.55,be:1.2,hy:6,tl:.18,ff:9,fb:-8}};
const RUNK={tl:.3,hd:-.2,fs:-.55,fe:-.35,wr:-.85,two:0},RUNO={tl:.26,hd:-.18,two:0};
const UPPER=new Set(['slash','slash2','thrust','throw','cast']),LEGK=new Set(['ff','fb','lf','lb','hy','hx']);
const KS=(o)=>[[0,o],[1,o]];
const kneelP={hy:17,ff:11,fb:-4,lb:0,tl:.02,fs:3.08,fe:.04,wr:.02,two:0,bs:-.25,be:1.15,glow:1,circ:1,sq:.03};
const stabP={fs:.6,fe:.3,wr:-.85,hy:13,tl:.38,ff:11,fb:-8,circ:1};
const castP={fs:-.35,fe:.3,wr:.5,bs:1.65,be:-.05,two:0,tl:-.06,hd:-.08,glow:1,circ:1};
const ACT={
 slash:[[0,{fs:2.4,fe:.9,wr:.6,tl:-.08}],[.3,{fs:3.3,fe:.8,wr:.5,tl:-.16,hy:1,sq:-.03}],[.55,{fs:1.05,fe:.15,wr:.3,tl:.34,hy:6,hx:4,ff:13,sq:.06},'o'],[.8,{fs:.65,fe:.25,wr:.25,tl:.3,hy:6,hx:4,ff:13}],[1,{fs:.6,fe:.35,wr:.4,tl:.24,hy:5,hx:3,ff:12}]],
 slash2:[[0,{fs:-.4,fe:.25,wr:-.3,tl:.12,hy:5,ff:9}],[.25,{fs:-.6,fe:.2,wr:-.4,tl:.16,hy:6,ff:10,sq:.03}],[.55,{fs:2.5,fe:.15,wr:.2,tl:-.12,hy:1,hx:3,ff:12,fb:-6,sq:-.04},'o'],[1,{fs:2.75,fe:.1,wr:.25,tl:-.1,hy:1,hx:3,ff:12}]],
 thrust:[[0,{fs:-.5,fe:2.05,wr:.05,tl:-.06,hx:-2,hy:4}],[.3,{fs:-.6,fe:2.15,wr:.05,tl:-.1,hx:-3,hy:5,sq:.03}],[.5,{fs:1.5,fe:.05,wr:.02,tl:.4,hy:9,hx:8,ff:18,fb:-10,sq:-.03},'o'],[1,{fs:1.45,fe:.1,wr:.05,tl:.36,hy:9,hx:7,ff:17,fb:-10}]],
 overhead:[[0,{fs:2.2,fe:.9,wr:.6,hy:2}],[.35,{fs:3.35,fe:.55,wr:.55,tl:-.22,hy:-2,sq:-.05}],[.5,{fs:3.45,fe:.5,wr:.55,tl:-.26,hy:-3,sq:-.06}],[.66,{fs:.85,fe:.1,wr:.35,tl:.5,hy:12,hx:7,ff:17,fb:-11,sq:.09},'o'],[1,{fs:.8,fe:.15,wr:.35,tl:.45,hy:11,hx:7,ff:17,fb:-11}]],
 spin:[[0,{fs:1.5,fe:0,wr:0,hy:6,ff:10,fb:-10,tl:.12,spin:0,bs:-1.5,be:0,two:0}],[1,{fs:1.5,fe:0,wr:0,hy:6,ff:10,fb:-10,tl:.12,spin:TAU,bs:-1.5,be:0,two:0}]],
 kneel:[[0,{hy:4,fs:2.2,fe:.6,wr:.5}],[.3,kneelP,'o'],[1,kneelP]],
 stab:[[0,{fs:2.9,fe:.3,wr:-3.1,hy:0,tl:-.1,sq:-.04}],[.35,{fs:3.0,fe:.25,wr:-3.15,hy:-2,tl:-.14}],[.55,{...stabP,sq:.08},'o'],[1,stabP]],
 cast:[[0,{fs:-.25,fe:.35,wr:.5,bs:1.0,be:.3,two:0}],[.3,castP],[1,castP]],
 throw:[[0,{fs:3.5,fe:.9,wr:.3,tl:-.14,hx:-2,two:0,sq:-.02}],[.3,{fs:3.7,fe:.9,wr:.3,tl:-.2,hx:-3,two:0}],[.5,{fs:1.75,fe:.1,wr:.1,tl:.32,hx:3,ff:12,two:0,sq:.04},'o'],[1,{fs:1.25,fe:.35,wr:.3,tl:.22,hx:2,ff:11,two:0}]],
 dash:KS({tl:.72,hy:8,ff:17,fb:-15,lb:5,fs:-1.35,fe:.25,wr:-.7,bs:-1.7,be:.3,two:0,hd:-.4}),
 hurt:[[0,{tl:-.4,hd:-.3,hx:-4,hy:4,fs:.1,fe:.6,bs:-.5,sq:.05}],[1,{tl:-.05,hd:0,hx:-1,hy:3}]],
 ult:[[0,{hy:6,fs:2.2,fe:.8,wr:.5}],[.35,{hy:12,tl:.12,fs:3.3,fe:.45,wr:.55,ff:11,fb:-9,circ:1,glow:1,sq:.05}],[.5,{hy:12,tl:.08,fs:3.4,fe:.4,wr:.55,ff:11,fb:-9,circ:1,glow:1}],[.64,{fs:.8,fe:.1,wr:.3,tl:.55,hy:10,hx:9,ff:19,fb:-11,sq:.08},'o'],[1,{fs:.75,fe:.15,wr:.3,tl:.5,hy:10,hx:9,ff:19,fb:-11}]]
};
function kfr(K,p,base){p=clamp(p,0,1);let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1]||a;let u=b[0]>a[0]?clamp((p-a[0])/(b[0]-a[0]),0,1):1;u=b[2]==='o'?1-Math.pow(1-u,3):u*u*(3-2*u);const A2=Object.assign({},base,a[1]),B2=Object.assign({},base,b[1]),o={};for(const k in A2)o[k]=A2[k]+(B2[k]-A2[k])*u;return o}
// 천·머리카락 사슬 (베를레 적분)
function chn(st,key,a,n,len,F,dt){let ch=st[key];if(!ch||ch.length!==n){ch=st[key]=[];for(let i=0;i<n;i++)ch.push({x:a[0]-i*len*.5,y:a[1]+i*len*.85,ox:a[0]-i*len*.5,oy:a[1]+i*len*.85});ch.fresh=1}
 const it=ch.fresh?24:1;ch.fresh=0;
 for(let s=0;s<it;s++){const h=ch[0];h.x=h.ox=a[0];h.y=h.oy=a[1];
  for(let i=1;i<n;i++){const q=ch[i],vx=(q.x-q.ox)*.9,vy=(q.y-q.oy)*.9;q.ox=q.x;q.oy=q.y;q.x+=vx+F[0]*dt*dt;q.y+=vy+F[1]*dt*dt}
  for(let k=0;k<3;k++)for(let i=1;i<n;i++){const a0=ch[i-1],q=ch[i],dx=q.x-a0.x,dy=q.y-a0.y,d=Math.hypot(dx,dy)||1,df=(d-len)/d;if(i===1){q.x-=dx*df;q.y-=dy*df}else{q.x-=dx*df*.5;q.y-=dy*df*.5;a0.x+=dx*df*.5;a0.y+=dy*df*.5}}}
 return ch.map(q=>[q.x,q.y])}
function ribbon(c,P,w0,w1,fill,ol=.9){const n=P.length,Lp=[],Rp=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*i/(n-1))/2;Lp.push([P[i][0]-dy/d*w,P[i][1]+dx/d*w]);Rp.push([P[i][0]+dy/d*w,P[i][1]-dx/d*w])}
 c.beginPath();c.moveTo(...Lp[0]);for(let i=1;i<n;i++){const m=mixP(Lp[i-1],Lp[i],.5);c.quadraticCurveTo(Lp[i-1][0],Lp[i-1][1],m[0],m[1])}c.lineTo(...Lp[n-1]);c.lineTo(...Rp[n-1]);for(let i=n-2;i>=0;i--){const m=mixP(Rp[i+1],Rp[i],.5);c.quadraticCurveTo(Rp[i+1][0],Rp[i+1][1],m[0],m[1])}c.lineTo(...Rp[0]);c.closePath();c.fillStyle=fill;c.fill();if(ol){c.strokeStyle=OL;c.lineWidth=ol;c.stroke()}}
function lgrad(c,a,b,col){const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,shade(col,.16));g.addColorStop(.5,col);g.addColorStop(1,shade(col,-.35));return g}
function hakamaLeg(c,C,hp,kn,an,back){const col=back?shade(C.hakama,-.3):C.hakama;
 const nrm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return[-dy/d,dx/d]};const n1=nrm(hp,kn),n2=nrm(kn,an),nk=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2];
 // 발 (조리 + 타비)
 c.fillStyle='#2a1a14';c.beginPath();c.ellipse(an[0]+2.2,an[1]+1.4,6.2,1.9,0,0,TAU);c.fill();c.fillStyle=back?'#cfc8bc':'#f4efe6';c.beginPath();c.ellipse(an[0]+1.8,an[1]-.6,4.4,2.2,0,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
 const P=[add(hp,[n1[0]*6,n1[1]*6]),add(kn,[nk[0]*7.2,nk[1]*7.2]),add(an,[n2[0]*9.5,n2[1]*9.5-1]),add(an,[-n2[0]*8.5,-n2[1]*8.5-1]),add(kn,[-nk[0]*6.8,-nk[1]*6.8]),add(hp,[-n1[0]*6,-n1[1]*6])];
 c.beginPath();c.moveTo(...P[0]);c.quadraticCurveTo(P[1][0],P[1][1],P[2][0],P[2][1]);c.lineTo(...P[3]);c.quadraticCurveTo(P[4][0],P[4][1],P[5][0],P[5][1]);c.closePath();c.fillStyle=lgrad(c,hp,an,col);c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();
 c.strokeStyle='rgba(0,0,0,.32)';c.lineWidth=.8;for(const o of[-2.5,2]){c.beginPath();c.moveTo(hp[0]+n1[0]*o,hp[1]+n1[1]*o);c.quadraticCurveTo(kn[0]+nk[0]*o*1.3,kn[1]+nk[1]*o*1.3,an[0]+n2[0]*o*1.7,an[1]+n2[1]*o*1.7-1);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(hp[0]+n1[0]*4,hp[1]+n1[1]*4);c.lineTo(kn[0]+nk[0]*5,kn[1]+nk[1]*5);c.stroke()}
function armDraw(c,C,sh,el,hd,sleeve,back,glow){const col=back?shade(C.haori,-.25):C.haori;c.lineCap='round';c.lineJoin='round';
 c.strokeStyle=OL;c.lineWidth=8;c.beginPath();c.moveTo(...sh);c.lineTo(...el);c.lineTo(...hd);c.stroke();c.strokeStyle=col;c.lineWidth=6.4;c.stroke();
 c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.4;c.beginPath();c.moveTo(sh[0],sh[1]-1.5);c.lineTo(el[0],el[1]-1.5);c.stroke();
 if(sleeve){const w=mixP(el,hd,.72),P=[el,w,...sleeve.slice(1),add(mixP(el,sleeve[sleeve.length-1],.5),[0,0])];c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length;i++)c.lineTo(...P[i]);c.closePath();c.fillStyle=lgrad(c,el,sleeve[sleeve.length-1],col);c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();
  c.strokeStyle=shade(C.kimono,.15);c.lineWidth=1.3;c.beginPath();c.moveTo(...w);c.lineTo(...sleeve[1]);c.stroke()}
 c.fillStyle=back?shade(C.skin,-.12):C.skin;c.beginPath();c.arc(hd[0],hd[1],3,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();
 if(glow){c.globalCompositeOperation='lighter';c.drawImage(glowSpr(C.edge,48),hd[0]-18,hd[1]-18,36,36);c.globalCompositeOperation='source-over'}}
function magicCircle(c,C,t){c.save();c.scale(1,.38);c.rotate(t*2);c.globalCompositeOperation='lighter';c.strokeStyle=C.edge;c.globalAlpha=.75;c.lineWidth=2;c.beginPath();c.arc(0,0,30,0,TAU);c.stroke();c.beginPath();c.arc(0,0,22,0,TAU);c.stroke();
 c.font='9px "Yuji Syuku",serif';c.fillStyle=C.edge;c.textAlign='center';for(let k=0;k<8;k++){c.save();c.rotate(k*TAU/8);c.fillText('臨兵闘者皆陣烈在'[k],0,-24);c.restore()}for(let k=0;k<5;k++){const a=k*TAU/5,b=(k+2)*TAU/5;c.beginPath();c.moveTo(Math.cos(a)*22,Math.sin(a)*22);c.lineTo(Math.cos(b)*22,Math.sin(b)*22);c.stroke()}c.restore()}
function headDraw(c,C,hk,act,t,fl){
 c.save();
 c.fillStyle=grad(c,-12,10,C.hair);c.beginPath();c.ellipse(-1,-2,10.5,11,0,0,TAU);c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();
 // 얼굴 (3/4)
 const sk=c.createLinearGradient(-4,-6,9,9);sk.addColorStop(0,shade(C.skin,.12));sk.addColorStop(1,shade(C.skin,-.1));c.fillStyle=sk;c.beginPath();c.moveTo(-3.5,-4);c.quadraticCurveTo(-4.5,7,3,10);c.quadraticCurveTo(9.5,8.5,9.8,0);c.quadraticCurveTo(8.5,-6.5,2,-7.5);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();
 c.fillStyle='rgba(255,120,120,.22)';c.beginPath();c.ellipse(7.5,4.5,1.8,.9,0,0,TAU);c.fill();
 const blink=((t*1.7)%5<.1)||act==='hurt';
 if(blink){c.strokeStyle=OL;c.lineWidth=1;c.beginPath();c.moveTo(1,1.5);c.lineTo(4.4,1.8);c.moveTo(6,1.6);c.lineTo(8.6,1.3);c.stroke()}
 else for(const[ex,rx]of[[2.8,1.6],[7.3,1.3]]){c.fillStyle='#fff';c.beginPath();c.ellipse(ex,1,rx,2.2,0,0,TAU);c.fill();c.fillStyle=EYE[hk]||'#3a2020';c.beginPath();c.ellipse(ex+.3,1.3,rx*.8,1.9,0,0,TAU);c.fill();c.fillStyle='#120808';c.beginPath();c.ellipse(ex+.4,1.5,rx*.38,1,0,0,TAU);c.fill();c.fillStyle='#fff';c.fillRect(ex-.3,.1,.8,.8);c.strokeStyle=OL;c.lineWidth=1.1;c.beginPath();c.moveTo(ex-rx-.3,-.4);c.quadraticCurveTo(ex,-1.6,ex+rx+.3,-.6);c.stroke()}
 const fierce=['slash','slash2','overhead','thrust','ult','throw','spin'].includes(act);c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(1,fierce?-2:-3);c.lineTo(4.5,fierce?-3.4:-3.2);c.moveTo(6,fierce?-3.4:-3.2);c.lineTo(8.8,fierce?-2.4:-2.6);c.stroke();
 c.strokeStyle='#8a3a44';c.lineWidth=.8;c.beginPath();if(fierce){c.ellipse(5.8,6.2,1.3,1.1,0,0,TAU);c.fillStyle='#5a1a20';c.fill()}else{c.moveTo(4.8,6);c.lineTo(6.6,5.8)}c.stroke();
 // 앞머리
 c.fillStyle=grad(c,-13,2,C.hair);c.beginPath();
 if(C.hs==='spiky'){c.moveTo(-11.5,-1);for(let i=0;i<8;i++){const a=Math.PI*.95+i*.4;c.lineTo(Math.cos(a)*14,Math.sin(a)*14-1);c.lineTo(Math.cos(a+.2)*8.5,Math.sin(a+.2)*8.5-.5)}c.lineTo(10.5,2.5);c.lineTo(9.5,-3)}
 else{c.moveTo(-10.5,1);c.quadraticCurveTo(-10,-12.5,1,-11.5);c.quadraticCurveTo(11.5,-10.5,10.5,1.5);c.lineTo(9,-1.5);c.lineTo(7.5,3);c.lineTo(5.6,-1.5);c.lineTo(3.4,2.4);c.lineTo(1.2,-2.6);c.lineTo(-1.6,1.4);c.lineTo(-4,-1)}
 c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.2;c.beginPath();c.arc(-1,-4,6.5,-2.6,-1.6);c.stroke();
 if(C.hs==='bun'){c.fillStyle=grad(c,-17,-6,C.hair);c.beginPath();c.arc(-4,-12,5,0,TAU);c.fill();c.strokeStyle=OL;c.stroke();c.strokeStyle='#d9a441';c.lineWidth=1.2;c.beginPath();c.moveTo(-10,-14);c.lineTo(2,-10);c.stroke()}
 if(C.acc.includes('cat')){for(const x of[-7,3]){poly(c,[[x,-8],[x+2.2,-18],[x+6.5,-8.5]],C.hair,.9)}c.fillStyle='#f6b0c0';c.beginPath();c.moveTo(4.5,-9.5);c.lineTo(5.4,-15);c.lineTo(8,-9.5);c.fill()}
 if(C.acc.includes('flower')){c.fillStyle=C.ac;for(let k=0;k<5;k++){c.beginPath();c.arc(-7+Math.cos(k*1.26)*2.2,-7+Math.sin(k*1.26)*2.2,1.8,0,TAU);c.fill()}c.fillStyle='#ffe08a';c.beginPath();c.arc(-7,-7,1.1,0,TAU);c.fill()}
 if(C.acc.includes('ribbon')){c.fillStyle=C.ac;c.beginPath();c.moveTo(-5,-13);c.lineTo(-13+fl*.5,-19+Math.sin(t*6));c.lineTo(-12+fl*.5,-10);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke()}
 if(C.acc.includes('scarf')){c.fillStyle=C.ac;c.fillRect(-1.5,4.5,12,5.5);c.strokeStyle=OL;c.lineWidth=.6;c.strokeRect(-1.5,4.5,12,5.5)}
 c.restore();

}
function drawHunter(c,hk,A){if(s3Ready(hk))return s3Hero(c,hk,A);if(CUT[hk]&&cutReady(hk))return drawCutout(c,hk,A);const C=RIG[hk],t=A.t,act=A.act||'idle',p=A.p||0,run=Math.min(1,A.run||0),ph=A.ph||0,st=A.st||{},dt=A.dt||1/60,W=C.wp;
 const base=Object.assign({},PDEF,WIDLE[W]||{});let T=Object.assign({},base);
 const br=Math.sin(t*2.3);T.hy+=br*.55;T.tl+=br*.014;T.fs+=br*.025;T.hd+=Math.sin(t*.9)*.04;
 if(run>.02){const RU=(W==='katana'||W==='odachi')?RUNK:RUNO;for(const k in RU)T[k]+=(RU[k]-T[k])*run;
  const s=Math.sin(ph),c2=Math.cos(ph);T.ff+=(10*s-T.ff)*run;T.fb+=(-10*s-T.fb)*run;T.lf=Math.max(0,c2)*8*run;T.lb=Math.max(0,-c2)*8*run;T.hy+=((3.2-Math.cos(2*ph)*2)-T.hy)*run;T.tl+=Math.sin(2*ph)*.03*run;
  T.bs+=((-.2-s*.95)-T.bs)*run;T.be+=(1.1-T.be)*run;if(!(W==='katana'||W==='odachi')){T.fs+=((.3+s*.8)-T.fs)*run;T.fe+=(.9-T.fe)*run}}
 const AK=ACT[act];if(AK){const K=kfr(AK,p,base),up=run>.3&&UPPER.has(act);for(const k in K){if(up&&LEGK.has(k))continue;T[k]=K[k]}}
 if(A.st){const cur=st.cur||(st.cur=Object.assign({},T)),kk=1-Math.exp(-dt*(act==='idle'?13:34));for(const k in T){if(k==='spin'||k==='circ'||k==='glow'){cur[k]=T[k];continue}cur[k]+=(T[k]-cur[k])*kk}T=cur}
 c.save();c.scale(A.face||1,1);
 if(T.circ>.5)magicCircle(c,C,t);
 if(T.spin)c.scale(Math.cos(T.spin)||.01,1);
 c.scale(1+T.sq*.6,1-T.sq);
 const hip=[T.hx,-32+T.hy],tf=(x,y)=>add(hip,rot(x,y,T.tl)),neck=tf(0,-26),ha=T.tl*.55+T.hd,hc=add(neck,rot(1,-10,T.tl*.8)),hf=(x,y)=>add(hc,rot(x,y,ha));
 const shF=tf(4,-23),shB=tf(-4,-23),elF=add(shF,Lv(T.fs,11)),haF=add(elF,Lv(T.fs+T.fe,10)),wa=T.fs+T.fe+T.wr;
 let elB,haB;if(T.two>.5){[elB,haB]=ik2(shB,add(haF,Lv(wa,-5.5)),11,10,1)}else{elB=add(shB,Lv(T.bs,11));haB=add(elB,Lv(T.bs+T.be,10))}
 const [knF,anF]=ik2(tf(1.5,1),[T.ff,-T.lf],16.5,16.5,-1),[knB,anB]=ik2(tf(-1.5,1),[T.fb,-T.lb],16.5,16.5,-1);
 const F=[-run*650-(act==='dash'?1500:0)+Math.sin(t*1.7)*150-70,900],fl=-run*7-(act==='dash'?8:0);
 // 사슬 물리
 const hair=C.hs==='pony'?chn(st,'hr',hf(-6,-9),6,4.6,F,dt):C.hs==='long'?chn(st,'hr',hf(-7,-3),6,5.4,F,dt):C.hs==='twin'?chn(st,'hr',hf(-7,-7),4,4,F,dt):null;
 const scarf=C.acc.includes('scarf')?chn(st,'sc',tf(-2,-25),8,5,F,dt):null;
 const coat=chn(st,'ct',tf(-9,0),4,5,F,dt),sF=chn(st,'sf',mixP(elF,haF,.72),3,4.5,F,dt),sB=chn(st,'sb',mixP(elB,haB,.72),3,4.5,F,dt);
 const rib=C.acc.includes('ribbon')?chn(st,'rb',hf(-4,-12),4,3.6,F,dt):null;
 // 그리기: 뒤 → 앞
 if(scarf)ribbon(c,scarf,5,4,lgrad(c,scarf[0],scarf[7],C.ac));
 if(rib)ribbon(c,rib,3.5,1.5,C.ac,.6);
 if(T.two<=.5)armDraw(c,C,shB,elB,haB,sB,1,T.glow>.5);
 hakamaLeg(c,C,tf(-1.5,1),knB,anB,1);hakamaLeg(c,C,tf(1.5,1),knF,anF,0);
 // 몸통
 c.save();c.translate(...hip);c.rotate(T.tl);
 poly(c,[[-8.5,-2],[8.5,-2],[9.5,6],[-9.5,6]],grad(c,-2,6,C.hakama),.8);
 poly(c,[[-8,2],[8,2],[9.5,-22],[4,-26.5],[-4,-26.5],[-9.5,-22]],grad(c,-26,2,C.kimono));
 c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.8;c.beginPath();c.moveTo(5,-18);c.quadraticCurveTo(7,-10,5,-6);c.stroke();
 c.fillStyle='#f6f0e6';c.beginPath();c.moveTo(-1.5,-26.5);c.lineTo(3.5,-13);c.lineTo(6.5,-26);c.fill();c.strokeStyle=shade(C.kimono,-.45);c.lineWidth=.9;c.beginPath();c.moveTo(-1.5,-26.5);c.lineTo(3.5,-13);c.lineTo(6.5,-26);c.stroke();
 c.fillStyle=grad(c,-8,0,C.obi);c.fillRect(-9.5,-8,19.5,7.5);c.strokeStyle=OL;c.lineWidth=.8;c.strokeRect(-9.5,-8,19.5,7.5);c.fillStyle=shade(C.obi,-.3);c.fillRect(1,-8,3,7.5);c.strokeStyle=shade(C.obi,.3);c.beginPath();c.moveTo(-9,-4.3);c.lineTo(10,-4.3);c.stroke();
 c.restore();
 // 하오리 (뒤자락이 펄럭임)
 const cp=[tf(-10,-24),tf(-1.5,-27),tf(.5,-12),tf(2,1),tf(3.5,15),...coat.slice().reverse()];
 c.save();c.beginPath();c.moveTo(...cp[0]);for(let i=1;i<cp.length;i++){if(i>5){const m=mixP(cp[i-1],cp[i],.5);c.quadraticCurveTo(cp[i-1][0],cp[i-1][1],m[0],m[1])}else c.lineTo(...cp[i])}c.lineTo(...cp[cp.length-1]);c.closePath();c.fillStyle=lgrad(c,tf(0,-26),tf(-4,14),C.haori);c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();c.clip();
 c.translate(...hip);c.rotate(T.tl);c.globalAlpha=.6;c.fillStyle=c.strokeStyle=C.hp2;c.lineWidth=.9;
 if(C.hp==='wave'){for(let y=-26;y<22;y+=5)for(let x=-26;x<10;x+=5){c.beginPath();c.arc(x+((y/5|0)%2?2.5:0),y,2.5,Math.PI,0);c.stroke()}}
 else if(C.hp==='sakura'){for(let i=0;i<12;i++){const x=-20+(i*7)%24,y=-24+(i*9)%40;for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+Math.cos(k*1.26)*1.5,y+Math.sin(k*1.26)*1.5,1.2,.75,k*1.26,0,TAU);c.fill()}}}
 else if(C.hp==='snow'){for(let i=0;i<18;i++){c.beginPath();c.arc(-20+(i*5)%24,-25+(i*7)%42,.9,0,TAU);c.fill()}c.globalAlpha=.9;c.fillRect(-30,9,40,4)}
 else if(C.hp==='kanji'){c.font='8px "Yuji Syuku",serif';c.fillText('風',-10,-6);c.fillText('刃',-6,8)}
 c.globalAlpha=.28;c.strokeStyle='#000';c.lineWidth=1;for(const x of[-6,-1]){c.beginPath();c.moveTo(x,-20);c.quadraticCurveTo(x-1,-2,x-2,14);c.stroke()}
 c.globalAlpha=1;c.restore();
 c.strokeStyle=shade(C.haori,-.45);c.lineWidth=1.6;c.beginPath();c.moveTo(...tf(-1.5,-27));c.lineTo(...tf(.5,-12));c.lineTo(...tf(3.5,15));c.stroke();
 if(C.acc.includes('fur')){c.save();c.translate(...neck);c.rotate(T.tl);c.fillStyle='#f6f4f2';c.beginPath();c.ellipse(-1,1,11,4,0,0,TAU);c.fill();c.strokeStyle='#c8c0c0';c.lineWidth=.6;c.stroke();c.restore()}
 if(C.acc.includes('pauldron')){c.save();c.translate(...tf(-6,-22));c.rotate(T.tl-.3);poly(c,[[-6,-3],[6,-4],[7,3],[-5,5]],grad(c,-4,5,C.ac),.8);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-5,-2,10,1.2);c.restore()}
 if(hair)ribbon(c,hair,C.hs==='long'?11:C.hs==='pony'?7:5,C.hs==='long'?5:1.5,lgrad(c,hair[0],hair[hair.length-1],C.hair));
 // 목·머리
 c.strokeStyle=C.skin;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(...tf(0,-25));c.lineTo(...hf(-.5,8));c.stroke();
 c.save();c.translate(...hc);c.rotate(ha);headDraw(c,C,hk,act,t,fl);c.restore();
 // 무기·팔
 if(T.two>.5){drawWeapon(c,C,haF,wa,act,p,t);armDraw(c,C,shB,elB,haB,sB,1,0)}else drawWeapon(c,C,haF,wa,act,p,t);
 armDraw(c,C,shF,elF,haF,sF,0,0);
 c.restore();
 const tipL=W==='odachi'?52:W==='katana'?38:18,tp=add(haF,Lv(wa,tipL)),sx=(A.face||1)*(T.spin?Math.cos(T.spin):1)*(1+T.sq*.6);return{tip:[tp[0]*sx,tp[1]*(1-T.sq)]}}

/* ================= 전투 엔진 ================= */
const cv=$('cv'),cx=cv.getContext('2d');let DPR=1,VW=800,VH=600,ZOOM=1;
// 시점 기울기: TL = sin(내려다보는 각도). 1이면 바로 위에서, 작을수록 비스듬히. 바닥·범위는 세로로 TL배 눕히고, 서 있는 것은 up()~dn() 사이에서 똑바로 그린다
let TL=1;const up=y=>{if(TL<1)cx.transform(1,0,0,1/TL,0,y-y/TL)},dn=y=>{if(TL<1)cx.transform(1,0,0,TL,0,y-y*TL)};
function resize(){DPR=Math.min(2,window.devicePixelRatio||1)*(window.__qs||1);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;ZOOM=clamp(Math.min(innerWidth,innerHeight)/620,.62,1.15)*(window.__zoom||1);VW=innerWidth/ZOOM;TL=Math.sin(clamp(window.__tilt||45,30,90)*Math.PI/180);if(TL>.999)TL=1;VH=innerHeight/ZOOM/TL}
addEventListener('resize',resize);resize();
let G=null,P=null;const KEY={};
const GRID=72;let HASH=new Map();
function rebuildHash(){HASH=new Map();for(const e of G.en){if(e.dead)continue;const k=Math.floor(e.x/GRID)+','+Math.floor(e.y/GRID);let a=HASH.get(k);if(!a)HASH.set(k,a=[]);a.push(e)}}
function inArc(e,x,y,a,half){const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy);if(d<(e.r||20))return true;let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<=half+Math.atan2((e.hw||e.r||20)*.8,d)}
function near(x,y,r){const out=[],P=r+60,x0=Math.floor((x-P)/GRID),x1=Math.floor((x+P)/GRID),y0=Math.floor((y-P)/GRID),y1=Math.floor((y+P)/GRID);
 for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const a=HASH.get(i+','+j);if(a)for(const e of a){if(e.dead)continue;if(e.hh){const ax=(e.x-x)/(r+e.hw),ay=(e.y-y)/(r+e.hh/TL);if(ax*ax+ay*ay<1)out.push(e);continue}const rr2=r+e.r;if((e.x-x)**2+(e.y-y)**2<rr2*rr2)out.push(e)}}if(G.boss&&!G.boss.dead){const b=G.boss;if((b.x-x)**2+(b.y-y)**2<(r+b.r)**2)out.push(b)}return out}
function nearest(x,y,max=700){let best=null,bd=max*max;for(const e of G.en){if(e.dead)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;best=e}}if(G.boss&&!G.boss.dead){const d=(G.boss.x-x)**2+(G.boss.y-y)**2;if(d<bd)best=G.boss}return best}
const onScreen=e=>Math.abs(e.x-G.px-(G.cox||0))<VW/2+60&&Math.abs(e.y-G.py-(G.coy||0))<VH/2+100;

/* ---------- 능력치 ---------- */
function baseStats(){return{might:1,area:1,cooldown:1,duration:1,amount:0,speed:1,magnet:1,luck:1,crit:.05,critdmg:.6,regen:0,armor:0,maxhp:100,greed:1,growth:1,pspeed:1,revival:0,ultc:1,react:1,elem:{}}}
function applyStat(S,k,v){switch(k){case'might':case'area':case'duration':case'speed':case'magnet':case'luck':case'greed':case'growth':case'pspeed':case'ultc':S[k]+=v;break;
 case'cooldown':S.cooldown-=v;break;case'amount':S.amount+=v;break;case'crit':S.crit+=v;break;case'critdmg':S.critdmg+=v;break;case'regen':S.regen+=v;break;case'armor':S.armor+=v;break;case'maxhp':S.maxhp*=1+v;break;case'revival':S.revival+=v;break}}
function runStats(){const S=baseStats(),M=META,h=HU[G.hk],hm=M.hu[G.hk]||{},awk=hm.awk||0;
 TRN.forEach(([k,,,mx])=>{const lv=M.trn[k]||0;if(!lv)return;const per={might:.05,armor:1,maxhp:.1,regen:.2,cooldown:.025,area:.05,speed:.05,duration:.1,amount:1,magnet:.25,luck:.1,growth:.03,greed:.1,revival:1,ultc:.1}[k];if(per)applyStat(S,k,per*lv)});
 for(const k in h.b)applyStat(S,k,h.b[k]*(awk>=2?1.5:1));
 const ml=hm.lv||1;S.might+=.015*(ml-1);S.maxhp*=1+.01*(ml-1);
 if(awk>=1)S.ultc+=.15;
 const eq=hm.eq||{},sc={};SLOTS.forEach(sl=>{const it=M.inv.find(x=>x.u===eq[sl]);if(!it)return;const c=CAT[it.c],m=gMul(it);c.af.concat(it.ex||[]).forEach(([ai,v])=>applyStat(S,AFX[ai][0],v*m));if(c.set)sc[c.set]=(sc[c.set]||0)+1;if(c.proc)S['p_'+c.proc]=c.own?xEf(c.slot,it.st):1});
 G.sets=sc;for(const s in sc){if(sc[s]>=2)S['s2_'+s]=1;if(sc[s]>=3)S['s3_'+s]=1}
 if(S.s2_hong)S.elem.fire=(S.elem.fire||0)+.2;if(S.s2_noesin)S.elem.thunder=(S.elem.thunder||0)+.2;if(S.s2_seolhwa)S.elem.frost=(S.elem.frost||0)+.2;if(S.s2_jilpung)S.speed+=.1;if(S.s2_yaaeng)S.regen+=.5;if(S.s2_hyeolwol)S.might+=.12;if(S.s2_wolgwang)S.crit+=.08;if(S.s3_wolgwang)S.critdmg+=.4;if(S.s2_baekgwi)S.magnet+=.3;if(S.s2_yagyeong)S.maxhp*=1.15;if(S.s3_yagyeong)S.revival+=1;
 const A=G.arc;if(A==='fire')S.elem.fire=(S.elem.fire||0)+.4;if(A==='wind')S.pspeed+=.4;if(A==='moon')S.critdmg+=.5;if(A==='shadow'){S.amount+=1;S.might-=.1}if(A==='lamp'){S.magnet*=2;S.growth+=.2}if(A==='link')S.react+=.5;if(A==='greed')S.greed+=.5;if(A==='asura'){S.might+=.4;S.maxhp*=.7}if(A==='wall'){S.armor+=5;S.speed-=.1}if(A==='time')S.cooldown-=.15;if(A==='ult')S.ultc+=.6;if(A==='luck')S.luck+=.5;if(A==='flower')S.regen*=2;
 if(S.p_react30)S.react+=.3;
 const ch=G.chal;if(ch&&ch.hpm)S.maxhp*=ch.hpm;
 S.base={...S};return S}
function pasApply(){const S={...P.base,elem:{...P.base.elem}};const p=G.pas;
 S.might+=.08*(p.ember||0);S.duration+=.1*(p.spring||0);S.cooldown-=.06*(p.drum||0);S.amount+=[0,1,1,2,2,3][p.shadow||0];S.speed+=.08*(p.feather||0);S.area+=.08*(p.mirror||0);S.magnet+=.3*(p.incense||0);S.crit+=.05*(p.beads||0);S.luck+=.1*(p.beads||0);S.armor+=(p.armorP||0);S.regen+=.3*(p.pin||0);S.maxhp*=1+.15*(p.life||0);S.pspeed+=.12*(p.lightP||0);
 S.cooldown=Math.max(.35,S.cooldown);S.base=P.base;const old=P.maxhp;P=S;if(G.hp>P.maxhp)G.hp=P.maxhp;if(P.maxhp>old)G.hp+=P.maxhp-old}

/* ---------- 출진 ---------- */
// 검사·적 3D 그림이 다 불러와진 뒤에 시작 (첫 방문 때 옛 관절 인형으로 나오던 문제)
function startRun(stIdx,hk,opts={}){const need=preV9(ST[stIdx],hk),ok=()=>need.map(ready).every(Boolean);if(ok()){startRun0(stIdx,hk,opts);opts.cb&&opts.cb();return}
 let w=$('ldW');if(!w){w=document.createElement('div');w.id='ldW';w.innerHTML='<div class="ring"></div><p>검사가 칼을 뽑는 중…</p>';document.body.appendChild(w)}w.classList.add('on');const t0=performance.now();
 const chk=()=>{if(ok()||performance.now()-t0>20000){w.classList.remove('on');startRun0(stIdx,hk,opts);opts.cb&&opts.cb()}else setTimeout(chk,120)};chk()}
function startRun0(stIdx,hk,opts={}){const st=ST[stIdx];auInit();
 G={st,si:st.endless?7:Math.min((st.act||1)-1,6),hk,t:0,kills:0,gold:0,lv:1,xp:0,xpn:5,px:0,py:0,fx:1,fy:0,mx:0,my:0,inv:0,dashT:0,dashCd:0,ult:0,en:[],pr:[],gm:[],pk:[],eff:[],num:[],eb:[],pools:[],wpn:[],pas:{},boss:null,bossDone:0,spawnT:0,eliteT:[180,360,480],evT:150,dq:[],
  diff:opts.diff||0,arc:opts.arc||null,chal:opts.chal?CHAL.find(c=>c[0]===opts.chal)[3]:null,chalId:opts.chal||null,combo:0,comboT:0,maxCombo:0,reacts:0,heal:0,ultBuff:0,rev:0,chests:0,loot:0,paused:false,over:false,banish:new Set(),
  rerolls:0,skips:0,bans:0,anim:null,hurtA:0,face:1,cmb:0,cmbT:0,atkCd:0,aimX:0,aimY:0,pt:[],trail:[],atkT:0,barkT:0,frozenT:0,shake:0,msgT:0,lastBossMin:-1,stones:0,dlog:{},hitBy:'',opts};
 P=runStats();G.rerolls=META.trn.reroll||0;G.skips=META.trn.skip||0;G.bans=META.trn.banish||0;G.rev=G.diff>=4?0:P.revival;G.hp=P.maxhp;
 const h=HU[hk],awk=(META.hu[hk]||{}).awk||0;addWeapon(h.w);if(awk>=2)G.wpn[0].lv=3;if(P.p_startlv)G.wpn[0].lv++;if(awk>=3)addWeapon(AWK2[hk]);
 $("hPor").style.backgroundImage=`url(img/${h.img.replace("h_","f_")}.webp)`;$('hBoss').style.display='none';show('game');vLoad('v_'+hk);vLoad('v_boss');vLoad('v_ult');bgm(st.mus);G.last=performance.now();hudSlots();
 uqInit();petInit();y8Start();msg(actName(st),2.2);vox(G.hk,'start');G.dq.push({t:1.2,f:()=>bark('start',1)});requestAnimationFrame(loop)}
function addWeapon(k){G.wpn.push({k,lv:1,evo:0,fz:null,t:.3,on:0,ang:R()*TAU,hitMap:new Map()});hudSlots()}
let bark=()=>{};// 음성 대사: y21.js
function msg(t,d=1.6){const e=$('hMsg');e.classList.toggle('low',!!(G&&(G.boss||G.bpre)));e.textContent=t;e.style.opacity=1;G.msgT=d}

/* ---------- 메인 루프 ---------- */
function loop(now){if(!G||G.over)return;const wk0=performance.now();applyQ();let dt=clamp((now-G.last)/1000,0,.05);G.last=now;
 if(!G.paused&&G.hold>0){G.hold-=dt}else if(!G.paused&&G.imp>0){G.imp-=dt}else if(!G.paused&&G.cine>0){G.cine-=dt;pxUpd(dt*.35)}else if(!G.paused){const ts=(G.chal&&G.chal.tspd)||1;if(G.hsCd>0){G.hsCd-=dt;G.hs=0}if(G.hs>0){G.hs-=dt;dt*=.06;if(G.hs<=0)G.hsCd=.4}else if(G.sm>0){G.sm-=dt;dt*=.35}const sp=G.tut?1:(META.opt.spd||1),sub=sp<=1.5?1:2,f=sp/sub;for(let k=0;k<sub&&!G.paused&&!G.over;k++)try{update(dt*f,dt*f*ts)}catch(e){oops(e)}}try{draw()}catch(e){oops(e)}perfTick(now,performance.now()-wk0);requestAnimationFrame(loop)}
// 한 프레임에서 오류가 나도 게임이 멈추지 않게: 기록만 하고 다음 프레임으로
function oops(e){G.errN=(G.errN||0)+1;if(G.errN<6)console.error('야화 오류',e);cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.filter='none';if(G.paused&&!$('ovL').classList.contains('on')&&!$('ovM').classList.contains('on'))G.paused=false}
function update(dt,tdt){G.t+=tdt;const T=G.t;camStep(dt);catStep(dt);y7Upd(dt);y8Upd(dt);
 // 입력·이동
 let mx=(KEY.arrowright?1:0)-(KEY.arrowleft?1:0),my=(KEY.arrowdown?1:0)-(KEY.arrowup?1:0);
 if(JOY.on){mx=JOY.dx;my=JOY.dy}const ml=hyp(mx,my);if(ml>0){mx/=ml;my/=ml;G.fx=mx;G.fy=my}
 if(G.slowT>0)G.slowT-=dt;const sp=165*P.speed*(G.dashT>0?7:1)*(G.spdM||1)*(G.slowT>0?.6:1);if(ml<=0&&G.dashT>0&&!G.ud){mx=G.fx;my=G.fy;G.px+=mx*sp*dt;G.py+=my*sp*dt}const ddx=mx*sp*dt*(ml>0?Math.min(1,ml):0),ddy=my*sp*dt*(ml>0?Math.min(1,ml):0);G.px+=ddx;G.py+=ddy;{const FO=s3Ready(G.hk)?56:28,q=pushOut(G.px,G.py+FO,14);G.px=q[0];G.py=q[1]-FO}G.aimX+=ddx;G.aimY+=ddy;G.mx=mx;G.my=my;
 if(G.dashT>0){G.dashT-=dt;if(P.p_dashfire||G.arc==='dash'){if(R()<.6)G.pools.push({x:G.px,y:G.py,r:34*P.area,t:1.6,tick:0,dmg:12*P.might,el:G.arc==='dash'?'phys':'fire',c:'rgba(255,120,40,.35)'})}}
 if(G.anim)G.anim.t+=dt;G.hurtA-=dt;G.atkCd-=dt;G.cmbT-=dt;G.dashCd-=dt;G.inv-=dt;G.atkT=(G.atkT||0)-dt;G.ultBuff-=dt;G.comboT-=dt;if(G.comboT<=0&&G.combo){G.combo=0}
 if(P.regen&&!(G.chal&&G.chal.noheal)){heal(P.regen*dt*(P.s3_yaaeng&&G.hp<P.maxhp*.5?2:1),1)}
 if(G.msgT>0){G.msgT-=dt;if(G.msgT<=0)$('hMsg').style.opacity=0}
 G.shake=Math.max(0,G.shake-dt*30);for(const q of G.dq)q.t-=dt;const due=G.dq.filter(q=>q.t<=0);G.dq=G.dq.filter(q=>q.t>0);due.forEach(q=>{if(!q.src){q.f();return}srcTag(q.src,q.f)});
 spawn(dt);rebuildHash();
 if(G.frozenT>0)G.frozenT-=dt;
 for(const w of G.wpn)fireW(w,dt);
 updP(dt);updEnemies(dt);updBoss(dt);updProj(dt);updPools(dt);updPick(dt);updUlt(dt);
 for(const f of G.eff)f.t-=dt;G.eff=G.eff.filter(f=>f.t>0);for(const n of G.num){n.t-=dt;n.y-=40*dt}G.num=G.num.filter(n=>n.t>0);
 if(G.en.length>500)G.en=G.en.filter(e=>!e.dead);
 // 시간 판정
 const lim=600;if(!G.st.endless&&!G.tut&&T>=lim-60&&!G.boss&&!G.bossDone&&!G.bpre)bossPre(0);
 if(G.st.endless){const m=Math.floor(T/540);if(m>G.lastBossMin&&T>=540*(m)&&m>=1&&!G.boss){G.lastBossMin=m;bossPre(m)}}
 hud()}
function heal(v,silent){if(G.chal&&G.chal.noheal)return;v*=DIF[G.diff].heal;const b=G.hp;G.hp=Math.min(P.maxhp,G.hp+v);G.heal+=G.hp-b;if(!silent&&G.hp>b)addNum(G.px,G.py-30,'+'+Math.round(G.hp-b),'#8ff0a0')}
function hurt(d){if(G.inv>0||G.dashT>0)return;d=Math.max(1,d*DIF[G.diff].dmg*((G.chal&&G.chal.edmg)||1)-P.armor);d*=uqHurtMul();d=shieldAbsorb(d);if(d<=0){G.inv=.3;return}G.hp-=d;G.lastHurt=G.t;G.inv=.55;G.hurtA=.2;if(G.hp<P.maxhp*.3&&G.hp>0)bark('low');G.shake=Math.max(G.shake,6);sfx('hurt');vox(G.hk,'hurt');
 if(P.p_hurtfrost){for(const e of near(G.px,G.py,120))hit(e,10*P.might,'frost');G.eff.push({k:'ring',x:G.px,y:G.py,r:120,t:.35,T:.35,c:'#bff0ff'})}
 if(G.hp<=0){if(G.rev>0){G.rev--;G.hp=P.p_revfull?P.maxhp:P.maxhp*.5;G.inv=2;say('아직 끝나지 않았다!','쓰러질 피해를 버텼다');sfx('evo');for(const e of near(G.px,G.py,300))e.kx=(e.x-G.px)*2,e.ky=(e.y-G.py)*2}else endRun(false)}}

/* ---------- 생성 ---------- */
// 귀신 수는 줄이고 하나하나가 시간이 갈수록 질겨진다. spW: 예전 출현 수와의 비율 → 경험치·보상에 곱해 성장 속도를 지킨다
// 초당 출현 수: 초반엔 드문드문, 갈수록 매끄럽게 늘어난다. actN: 뒤쪽 막일수록 총수가 는다(1막 1배 → 40막 이후 1.85배)
function spRate(t){const m=Math.min(t/60,14);return .9+m*.38+m*m*.055}
function actN(){return 1+Math.min(.85,((G.st.act||1)-1)*.022)}
function spW(t){return clamp((2.2+t/60*.8)*(1+Math.floor(t/120))/spRate(t),1,3.4)}
function hpT(m){const k=Math.min(m,8.5);return(1.9+k*1.25+k*k*.115)*(m>k?1+(m-k)*.09:1)}
function eStats(){const m=G.t/60,si=G.si;return{hp:hpT(m)*(1+Math.min(si,6)*.26)*1.6*DIF[G.diff].hp*(G.st.hpM||1)*1.1*(G.st.endless?1+m*.1:1),sp:(1+Math.min(m,10)*.025)*DIF[G.diff].sp}}
function spawnE(type,x,y,elite){const E=EN[type],s=eStats();const hp=E.hp*s.hp*(elite?14:1);
 G.en.push({type,x,y,r:E.r*(elite?1.6:1),hp,mhp:hp,sp:E.sp*s.sp*((G.chal&&G.chal.espd)||1)*(elite?.85:1),dmg:E.dmg*.45*(1+G.t/60*.23+(G.t/60)**2*.014)*(1+G.si*.09)*(G.st.dmM||1)*1.1*2*(elite?1.6:1),w:elite?1:spW(G.t),xp:E.xp*(elite?20:spW(G.t))*1.3,c:E.c,elite,s:{},kx:0,ky:0,fl:0,dead:false,dir:1,ph:R()*TAU});const ne=G.en[G.en.length-1],E3=S3E[type];if(elite){ne.trait=pick(['fast','shield','leech']);if(ne.trait==='fast')ne.sp*=1.6;if(ne.trait==='shield')ne.shd=hp*.5;if(G.diff>=3){ne.trait2=pick(['fast','shield','leech'].filter(t=>t!==ne.trait));if(ne.trait2==='fast')ne.sp*=1.6;if(ne.trait2==='shield')ne.shd=hp*.5}}if(E3&&s3Ready(E3.k)){const sc=eScl(type,elite);ne.scl=sc;ne.fo=E3.fo||49;ne.hw=(E3.hw||30)*sc;ne.hh=(E3.hh||52)*sc}else if(type==='crawler'){ne.hw=ne.r*1.9;ne.hh=ne.r*1.1}else if(type!=='bat'){ne.hw=ne.r*1.15;ne.hh=ne.r*(type==='ghost'?2.1:1.6)}}
function edge(){const a=R()*TAU,d=Math.max(VW,VH)*.62+40;return[G.px+Math.cos(a)*d,G.py+Math.sin(a)*d]}
function spawn(dt){if(G.frozenT>0||G.tut)return;const types=stTypes(),cap=(META.opt.lowfx?85:105)*Math.pow(actN(),.7)*((G.chal&&G.chal.horde)||1);
 if(G.preT>G.t){G.spawnT=0;return}const n=1+Math.max(0,Math.floor(G.t/200));let rate=spRate(G.t)*actN()/n*(G.boss?.45:1)*((G.chal&&G.chal.horde)||1)*(G.arc==='greed'?1.2:1);G.spawnT-=dt*rate;
 const alive=G.en.reduce((a,e)=>a+(e.dead?0:1),0);
 while(G.spawnT<0){G.spawnT+=1;if(alive>cap)break;for(let i=0;i<n;i++){const[x,y]=edge();spawnE(pick(types),x,y,(G.chal&&G.chal.elite&&R()<G.chal.elite))}}
 if(G.eliteT.length&&G.t>=G.eliteT[0]){G.eliteT.shift();const k=(G.arc==='hundred'?2:1)+(G.diff>=2?1:0);for(let i=0;i<k;i++){const[x,y]=edge();spawnE(types[types.length-1],x,y,true)}msg('정예 귀신 출현',1.4);sfx('warn')}
 if(G.t>=G.evT){G.evT+=75+R()*30;const t=pick(types),n=Math.round((8+G.t/60*1.3)*actN());G.sgT=G.t+14;for(let i=0;i<n;i++){const a=i/n*TAU,d=hyp(VW,VH)/2+60;spawnE(t==='giant'?'bat':t,G.px+Math.cos(a)*d,G.py+Math.sin(a)*d)}msg('포위당했다',1.2)}
 if(G.t>=(G.prT??(G.prT=170))){G.prT+=180;procession(types)}
 if(G.st.endless&&G.t>60&&G.eliteT.length===0)G.eliteT.push(G.t+120)}
function spawnBoss(m=0){const B=BOSS[G.st.boss],an0=G.mx||G.my?Math.atan2(G.my,G.mx)+rr(-.5,.5):-Math.PI/2+rr(-.6,.6),x=G.px+Math.cos(an0)*Math.min(300,VW*.34),y=G.py+Math.sin(an0)*Math.min(230,VH*.33),hp=B.hp*45*1.1*1.3*(G.st.hpM||1)*DIF[G.diff].hp*(1+m*.8)*(G.st.endless?1+G.t/600:1);
 G.boss={boss:1,t0:G.t,n:B.n,img:B.img,x,y,r:Math.round(B.r*1.5),dz:760,dt0:.8,hp,mhp:hp,sp:B.sp,c:B.c,atk:B.atk,at:2.2,state:'drop',s:{},kx:0,ky:0,fl:0,dmg:bossHitDmg(),dead:false,ang:0,atk:B.atk.concat(['slam','barrage','leap'])};
 if(G.chal&&G.chal.twin&&!G.twin){G.twin=1;G.dq.push({t:3,f:()=>{if(!G.over){const b2={...G.boss,x:G.px+300,y:G.py-300,s:{},twin:1};G.en.push(Object.assign(b2,{type:'giant',xp:200,elite:1,r:40,sp:B.sp*.9,mhp:hp*.6,hp:hp*.6}))}}})}
 $('hBoss').style.display='block';$('hBossN').textContent=B.n;G.eff.push({k:'gate',x,y:y+20,t:.8,T:.8,big:1})}
function bossCut(B){const c=$('cut');$('cImg').style.backgroundImage=`url(img/${B.img}.webp)`;$('cSub').textContent='칠야귀 강림';$('cName').textContent=B.n;c.classList.remove('on');void c.offsetWidth;c.classList.add('on');G.hold=1.6;G.eb.length=0;G.inv=Math.max(G.inv,1);setTimeout(()=>c.classList.remove('on'),1600)}

/* ---------- 적 ---------- */
function updEnemies(dt){const fr=G.frozenT>0;
 for(const e of G.en){if(e.dead)continue;const s=e.s;
  for(const k in s)if(typeof s[k]==='number'&&k!=='bleedN'){s[k]-=dt;if(s[k]<=0)delete s[k]}
  if(s.burn){e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.5;hit(e,(e.burnD||4)*(P.s3_hong?2:1),null,1)}}
  if(s.bleed){e.blt=(e.blt||0)-dt;if(e.blt<=0){e.blt=.5;hit(e,(s.bleedN||1)*2.5*P.might*(G.arc==='blood'?2:1),null,1)}}else s.bleedN=0;
  if(e.dead)continue;
  let spd=e.sp*(s.chill?.5:1)*(s.frz||fr?0:1);const dx=G.px-e.x,dy=G.py-e.y,d=hyp(dx,dy)||1;
  if(e.type==='charger'&&chargerAI(e,d,dx,dy,dt,spd)){}else if(e.type==='caster'){e.mel=e.mel?d<250:d<170;const hold=e.cst>0?.15:1,want=e.mel?(e.sw>0||d<e.r+26?0:1.25):(d<310?-.7:d>430?1:0)*hold,side=Math.sin(G.t*.8+e.ph)*.6*(e.mel?0:hold);e.x+=(dx/d*spd*want-dy/d*spd*side+e.kx)*dt;e.y+=(dy/d*spd*want+dx/d*spd*side+e.ky)*dt;if(e.mel)casterMelee(e,d,dx,dy,dt,spd);else{e.sw=0;casterShoot(e,d,dx,dy,dt)}}else{
  e.x+=(dx/d*spd+e.kx)*dt;e.y+=(dy/d*spd+e.ky)*dt}if(e.type!=='bat'&&e.type!=='ghost'){const FO=e.scl?(e.fo||49)*e.scl:e.r,q=pushOut(e.x,e.y+FO,e.r*.6,G.px,G.py+FO);e.x=q[0];e.y=q[1]-FO}e.kx*=.86;e.ky*=.86;e.dir=dx<0?-1:1;e.fl-=dt;
  if(d>Math.max(VW,VH)*1.1&&!e.elite){const[x,y]=edge();e.x=x;e.y=y}
  if(e.atkT>0)e.atkT-=dt;else if(d<e.r+34)e.atkT=.9;if(d<e.r+16&&!(G.t-e.bornT<.7)){G.hitBy=(e.elite?'정예 ':'')+EN[e.type].n;hurt(e.dmg);if((e.trait==='leech'||e.trait2==='leech')&&e.hp<e.mhp)e.hp=Math.min(e.mhp,e.hp+e.mhp*.06*dt)}}
 // 겹침 밀어내기 (가벼운 근사)
 for(const[,a]of HASH){if(a.length<2)continue;for(let i=0;i<a.length;i++){const p=a[i];for(let j=i+1;j<Math.min(a.length,i+6);j++){const q=a[j];const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy)||.1,m=p.r+q.r;if(d<m){const o=(m-d)*.5/d;p.x-=dx*o;p.y-=dy*o;q.x+=dx*o;q.y+=dy*o}}}}}
function updEB(dt){if(!G.eb.length)return;const sv=G.tut?1:META.opt.spd||1;if(sv>1)dt*=Math.pow(sv,-.6);for(const q of G.eb){q.x+=q.vx*dt;q.y+=q.vy*dt;q.t-=dt;q.age=(q.age||0)+dt;if(q.age>.2&&(q.x-G.px)**2+(q.y-G.py)**2<(q.r+12)**2){G.hitBy=q.by||(G.boss&&G.boss.n)||'귀신의 탄';hurt(q.dmg);q.t=0}}G.eb=G.eb.filter(q=>q.t>0)}
function updBoss(dt){updEB(dt);const b=G.boss;if(!b||b.dead)return;const s=b.s;for(const k in s)if(typeof s[k]==='number'&&k!=='bleedN'){s[k]-=dt;if(s[k]<=0)delete s[k]}
 if(s.burn){b.bt=(b.bt||0)-dt;if(b.bt<=0){b.bt=.5;hit(b,(b.burnD||4)*3,null,1)}}
 b.at-=dt;b.ang+=dt;b.fl-=dt;if(!b.rage&&(b.hp<b.mhp*.5||G.diff>=4)){b.rage=1;b.sp*=1.3;msg('분노한 '+b.n.split(' · ').pop(),1.8);sfx('boss');G.shake=META.opt.shake?14:0;pfx('status/rage',b.x,b.y+b.r,{life:999,sp:1,fol:()=>b.dead?null:[b.x,b.y+b.r*.6]})}const dx=G.px-b.x,dy=G.py-b.y,d=hyp(dx,dy)||1;
 if(b.state==='chase'){bossMove(b,dx,dy,d,dt);if(b.state!=='chase')return;
  if(b.at<=0){b.at=(3.2-Math.min(1.4,G.si*.18))*(b.rage?.62:1)*DIF[G.diff].at;const a=bossPick(b,d);
   if(BNEW[a])BNEW[a](b,dx/d,dy/d);else if(a==='charge'){b.state='tele';b.tt=.75;b.cx=dx/d;b.cy=dy/d;G.eff.push({k:'line',x:b.x,y:b.y,dx:b.cx,dy:b.cy,t:.75,T:.75})}
   else if(a==='ring'){bTell(b,.6,()=>{const n=14+G.si*2;for(let i=0;i<n;i++)ebShot(b.x,b.y,i/n*TAU,160,9,5,b.dmg*.7,b.c)});growl(60,.5,.35)}
   else if(a==='spiral'){bTell(b,.55,()=>{if(b.state==='chase'){b.state='spiral';b.tt=2;b.sa=0}})}
   else if(a==='summon'){summon8(b);growl(70,.6,.35)}
   else if(a==='freeze'){G.eff.push({k:'warn',x:G.px,y:G.py,r:110,t:1,T:1,cb:1})}}}
 else if(b.state==='drop'){b.dt0-=dt;b.dz=760*Math.max(0,b.dt0/.8)**1.6;if(b.dt0<=0)bossLand(b)}
 else if(b.state==='leap'){bossLeap(b,dt)}
 else if(b.state==='tele'){b.tt-=dt;if(b.tt<=0){b.state='dash';b.tt=.55;sfx('dash');growl(55,.4,.4)}}
 else if(b.state==='dash'){b.tt-=dt;if(bossK(b)>.8&&(b.cx*dx+b.cy*dy)<0)b.tt=0;b.x+=b.cx*720*dt;b.y+=b.cy*720*dt;if(b.tt<=0)b.state='chase'}
 else if(b.state==='spiral'){b.tt-=dt;if(bossK(b)>.55)bossMove(b,dx,dy,d,dt,1);b.sa+=dt*5;if(Math.floor(b.tt*12)!==Math.floor((b.tt+dt)*12)){for(let k=0;k<3;k++){const an=b.sa+k*TAU/3;ebShot(b.x,b.y,an,150,8,5,b.dmg*.6,b.c)}}if(b.tt<=0)b.state='chase'}
 if(d<b.r*.8+16&&b.state!=='drop'){G.hitBy=b.n;hurt(b.dmg)}
 for(const f of G.eff)if(f.k==='warn'&&f.cb&&f.t<=dt+.001){f.cb=0;if(hyp(G.px-f.x,G.py-f.y)<f.r){G.hitBy=b.n;hurt(b.dmg*1.2);G.slowT=2}G.eff.push({k:'ring',x:f.x,y:f.y,r:f.r,t:.4,T:.4,c:'#bff0ff'})}
}

/* ---------- 피해·연계 반응 ---------- */
function addNum(x,y,t,c,big){if(!META.opt.nums&&!big)return;if(G.num.length>80)G.num.shift();G.num.push({x:x+rr(-8,8),y,t:.7,txt:t,c,big})}
function hit(e,d,el,dot,kb){if(e.dead)return 0;const s=e.s;let m=1,tag=null;const dur=P.duration;
 if(el){const prev=Object.keys(s).length;
  switch(el){
   case'fire':m*=1+(P.elem.fire||0);if(s.wet){m*=2;delete s.wet;tag='증발'}else if(s.chill||s.frz){m*=1.8;delete s.chill;delete s.frz;tag='융해'}else if(s.shock){delete s.shock;tag='과부하';boom(e.x,e.y,70*P.area,d*1.2)}s.burn=3*dur;e.burnD=Math.max(e.burnD||0,d*.18);break;
   case'water':if(s.burn){m*=2;delete s.burn;tag='증발'}else if(s.chill){s.frz=1.6+(P.s3_seolhwa?1:0);tag='빙결'}else if(s.shock){tag='감전';chain(e,4+(G.arc==='thun'?3:0)+(P.s3_noesin?2:0),d*.8)}s.wet=4*dur*(G.arc==='water'?2:1)*(P.s2_suryu?1.5:1);break;
   case'thunder':m*=1+(P.elem.thunder||0);if(s.wet){tag='감전';delete s.wet;chain(e,4+(G.arc==='thun'?3:0)+(P.s3_noesin?2:0),d*.8)}else if(s.burn){tag='과부하';delete s.burn;boom(e.x,e.y,70*P.area,d*1.2)}s.shock=3;break;
   case'frost':m*=1+(P.elem.frost||0);if(s.wet){s.frz=1.8+(P.s3_seolhwa?1:0);delete s.wet;tag='빙결'}else if(s.burn){m*=1.8;delete s.burn;tag='융해'}s.chill=3*dur;if(G.arc==='frost'&&R()<.2)s.frz=1.2;break;
   case'phys':if(s.frz){m*=2.5;delete s.frz;tag='쇄빙'}break;
   case'wind':if(s.burn||s.shock||s.wet){tag='확산';for(const o of near(e.x,e.y,90)){if(o===e)continue;if(s.burn){o.s.burn=2;o.burnD=e.burnD}if(s.wet)o.s.wet=2;if(s.shock)o.s.shock=2}}break;
   case'blood':s.bleed=4*dur;s.bleedN=Math.min(10,(s.bleedN||0)+1);break;
   case'mark':s.mark=5*dur;break;
  }
  if(tag){G.reacts++;m*=P.react;G.ult+=.5;sfx('react');if(onScreen(e)&&!META.opt.lowfx)G.eff.push({k:'ring',x:e.x,y:e.y,r:46,t:.3,T:.3,c:{증발:'#ffd0a0',융해:'#bff0ff',과부하:'#ff9a3a',감전:'#fff27a',빙결:'#d8f6ff',쇄빙:'#e0f8ff',확산:'#c8ffe0'}[tag]||'#fff'});if(G.arc==='water'||P.s3_suryu)heal(P.s3_suryu?2:1,1);G.eff.push({k:'stamp',x:e.x,y:e.y-e.r-22,ch:tag,tag,t:.8,T:.8})}}
 if(s.mark)m*=1.25*(P.p_mark20?1.2:1);if(s.wet&&P.p_wet20)m*=1.2;if(e.boss&&P.p_boss20)m*=1.2;if(P.p_lowatk&&G.hp<P.maxhp*.5)m*=1.25;if(G.ultBuff>0)m*=1.3;if(G.dmgM)m*=G.dmgM;if(P.p_x_sword&&!dot&&(!G.dsrc||G.dsrc==='self'))m*=1+P.p_x_sword;if(G.dsrc==='ult'&&P['s2_x_'+G.hk])m*=1.3;
 let crit=false;if(!dot&&R()<P.crit){crit=true;m*=1+P.critdmg;if(P.p_critburn){s.burn=2;e.burnD=d*.2}if((s.bleedN||0)>=5){m*=1+s.bleedN*.3;s.bleedN=0;tag='혈폭'}}
 let v=d*m;if(e.shd>0){const ab=Math.min(e.shd,v*.85);e.shd-=ab;v-=ab;if(e.shd<=0){e.shd=0;sfx('parry');G.eff.push({k:'ring',x:e.x,y:e.y,r:70,t:.35,T:.35,c:'#9ad8ff'})}}e.hp-=v;{const sk=dot&&!G.dsrc?'dot':G.dsrc||'self';G.dlog[sk]=(G.dlog[sk]||0)+v}e.fl=crit?.14:.08;if(crit&&!dot){sfx('crit');if(v>60&&G.t-(G._hsT??-9)>1.2){G._hsT=G.t;G.hs=Math.max(G.hs||0,.02)}}if(!dot&&R()<.6&&G.pt.length<600){const ec={fire:'#ff9a3a',water:'#9ad8ff',thunder:'#fff27a',frost:'#d8f6ff',blood:'#ff3050',mark:'#ff6a6a',wind:'#c8ffe0'}[el]||'#ffffff';burst('spark',e.x,e.y,crit?6:2,crit?260:180,.22,crit?4:3,ec)}if(kb&&!e.boss){const dx=e.x-G.px,dy=e.y-G.py,dd=hyp(dx,dy)||1;e.kx+=dx/dd*kb;e.ky+=dy/dd*kb}
 if(!dot||v>30)addNum(e.x,e.y-e.r,Math.round(v),crit?'#ffd23a':dot?'#ff9a6a':'#fff',crit);
 uqOnHit(e,v,el);if(e.hp<=0)kill(e);return v}
function boom(x,y,r,d,tc){G.eff.push({k:'boom',x,y,r,t:.35,T:.35,c:'rgba(255,130,50,.8)',tc});burst('ember',x,y,10,r*3,.5,4,'#ffb060');burst('paper',x,y,5,r*2,.6,4,'#fff');for(const e of near(x,y,r))hit(e,d,null,0,40);sfx('boom')}
function chain(e,n,d){let cur=e;const done=new Set([e]);for(let i=0;i<n;i++){const c=near(cur.x,cur.y,160).filter(o=>!done.has(o))[0];if(!c)break;done.add(c);G.eff.push({k:'bolt',x:cur.x,y:cur.y,x2:c.x,y2:c.y,t:.2,T:.2});hit(c,d,null,0);c.s.shock=2;cur=c}sfx('thunder')}
function kill(e){if(e.dead)return;e.dead=true;uqOnKill(e);if(S3E[e.type]&&s3Ready(S3E[e.type].k)){(G.corpses=G.corpses||[]).push({k:S3E[e.type].k,x:e.x,y:e.y+(e.fo||49)*(e.scl||1),ang:Math.atan2(G.py-e.y,G.px-e.x),t:0,scl:e.scl||eScl(e.type,e.elite),tint:eTint(S3E[e.type].tint)});if(G.corpses.length>40)G.corpses.shift()}G.kills++;G.combo++;G.comboT=G.arc==='combo'?5:3;G.maxCombo=Math.max(G.maxCombo,G.combo);const w=e.w||1;G.kw=(G.kw||0)+w;G.ult+=w*P.ultc;sfx('kill');if(onScreen(e)){burst('ash',e.x,e.y,e.elite?22:9,e.elite?110:60,1.3,e.elite?7:5,'#231c1e');burst('ember',e.x,e.y,e.elite?10:4,90,.6,3,'#ff5a2a')}
 if(e.boss){bossDown(e);return}
 if(e.type==='splitter'&&G.en.length<600)for(let i=0;i<2;i++){const an=Math.atan2(e.y-G.py,e.x-G.px)+(i?.7:-.7);spawnE('wisp',e.x+Math.cos(an)*26,e.y+Math.sin(an)*26);const w=G.en[G.en.length-1];w.kx=Math.cos(an)*300;w.ky=Math.sin(an)*300;w.bornT=G.t}
 const cm=1+Math.min(.5,G.combo/400)*(G.arc==='combo'?2:1);
 addGem(e.x,e.y,e.xp*cm,e.xp>=20?2:e.xp>=4?1:0);
 if(e.elite){if(G.t-(G._smT??-9)>4){G._smT=G.t;G.sm=Math.max(G.sm||0,.25)}sfx('elite');G.shake=Math.max(G.shake,META.opt.shake?13:0);G.eff.push({k:'ring',x:e.x,y:e.y,r:150,t:.45,T:.45,c:'#ffd23a'},{k:'nova',x:e.x,y:e.y,r:120,t:.4,T:.4});G.pk.push({k:'chest',x:e.x,y:e.y});dropElite(e)}
 else{const r=R();if(r<.007*P.luck*w)G.pk.push({k:'food',x:e.x,y:e.y});else if(r<.025*P.luck*w)G.pk.push({k:'coin',x:e.x,y:e.y,v:10});else if(r<.025*P.luck*w+.003*w)G.pk.push({k:pick(['bell','ofuda','clock']),x:e.x,y:e.y})}
 if(P.p_heal2&&R()<.02*w)heal(3,1);if(P.s3_hyeolwol&&R()<.3*w)heal(P.maxhp*.01,1);if(P.p_killgold&&R()<.08*w)G.gold+=1;if(P.s3_hong&&R()<.05)boom(e.x,e.y,60,20*P.might)}
function bossDown(b){burst('ash',b.x,b.y,60,200,2,9,'#231c1e');burst('ember',b.x,b.y,40,260,1.2,5,b.c);G.bossDone=1;$('hBoss').style.display='none';G.boss=null;G.eff.push({k:'boom',x:b.x,y:b.y,r:260,t:.8,T:.8,c:'#ff3a3a'});growl(40,1.5,.6);sfx('evo');G.shake=20;G.dq.push({t:1,f:()=>bark('bossdown',1)});
 G.pk.push({k:'chest',x:b.x,y:b.y,big:1});G.stones+=1+G.diff;dropBoss(b);msg('칠야귀 격파!',2.5);META.st.boss=(META.st.boss||0)+1;
 if(!G.st.endless)G.dq.push({t:4.5,f:()=>{if(!G.over)endRun(true)}});else bgm(G.st.mus)}

/* ---------- 무기 ---------- */
function wst(w,k){const W=WP[k||w.k],lv=w.lv,ev=w.evo,fz=w.fz;return{dmg:W.dmg*(1+.24*(lv-1))*P.might*(ev?1.5:1)*(fz?2:1)*(MAN()?1.25:1),cd:W.cd*(1-.04*(lv-1))*P.cooldown*(ev?.8:1)*(fz?.75:1),
 n:1+Math.floor(lv/3)+P.amount+(ev?1:0)+(fz?1:0),area:(1+.07*(lv-1))*P.area*(ev?1.3:1)*(fz?1.4:1),dur:P.duration,ps:P.pspeed*(G.arc==='wind'?1:1),ev,fz,el:ELEM[k||w.k]}}
function fireW(w,dt){if(w.fz){fireK(w,w.fz[0],dt,'a');fireK(w,w.fz[1],dt,'b');return}fireK(w,w.k,dt,'')}
// 이 무기가 만든 투사체·장판·지연 타격에 출처를 붙인다 (결과 화면의 무기별 피해)
function srcTag(src,f){const a=G.dq.length,b=G.pr.length,c=G.pools.length;G.dsrc=src;f();G.dsrc=null;for(let i=a;i<G.dq.length;i++)G.dq[i].src=G.dq[i].src||src;for(let i=b;i<G.pr.length;i++)G.pr[i].src=G.pr[i].src||src;for(let i=c;i<G.pools.length;i++)G.pools[i].src=G.pools[i].src||src}
function fireK(w,k,dt,slot){srcTag(k,()=>fireK0(w,k,dt,slot))}
function fireK0(w,k,dt,slot){const S=wst(w,k);const tk='t'+slot;if(w[tk]===undefined)w[tk]=.3+Math.max(0,G.wpn.indexOf(w))*.35+(slot==='b'?.4:0);
 // 지속형
 if(k==='water'){w['a'+slot]=(w['a'+slot]||0)+dt*3.4;const on=S.ev||S.fz||(w[tk]<=0);const R0=96*S.area,n=S.n+(S.ev?1:0);
  if(on){if(!w['on'+slot]){w['on'+slot]=3*S.dur;sfx('water')}w['on'+slot]-=dt;for(let i=0;i<n;i++){const a=w['a'+slot]+i*TAU/n,x=G.px+Math.cos(a)*R0,y=G.py+Math.sin(a)*R0;G.eff.push({k:'blade',x,y,a:a+Math.PI/2,r:16*S.area,t:.06,T:.06,c:S.fz?'#a0f0ff':'#5ad0ff'});for(const e of near(x,y,26*S.area))if(cdHit(w,e,.35))hit(e,S.dmg,S.fz&&slot==='b'?'frost':'water',0,20)}
   if(w['on'+slot]<=0&&!S.ev&&!S.fz){w['on'+slot]=0;w[tk]=S.cd*.5}}else w[tk]-=dt;return}
 if(k==='lantern'){w['a'+slot]=(w['a'+slot]||0)+dt*1.5;const n=S.n,R0=140*S.area;for(let i=0;i<n;i++){const a=w['a'+slot]+i*TAU/n,x=G.px+Math.cos(a)*R0,y=G.py+Math.sin(a)*R0;G.eff.push({k:'lamp',x,y,r:14*S.area,t:.06,T:.06});for(const e of near(x,y,22*S.area))if(cdHit(w,e,.5))hit(e,S.dmg,'fire');if(S.fz&&R()<dt*2)G.pools.push({x,y,r:40*S.area,t:2,tick:0,dmg:S.dmg*.3,el:'phys',c:'rgba(255,160,200,.3)',petal:1})}return}
 if(k==='petal'){w[tk]-=dt;const R0=120*S.area;G.eff.push({k:'aura',x:G.px,y:G.py,r:R0,t:.06,T:.06,c:'rgba(255,170,200,.16)'});if(w[tk]<=0){w[tk]=S.cd;for(const e of near(G.px,G.py,R0))hit(e,S.dmg,R()<.2?'blood':'phys');if(S.ev||S.fz)heal(.4,1)}return}
 if(!isAuto('w:'+w.k)){w[tk]=Math.max(0,w[tk]-dt);if(!w['tr'+slot]||w[tk]>0){w['tr'+slot]=0;return}w['tr'+slot]=0}else{w[tk]-=dt;if(w[tk]>0)return;const gp=G.t-(G._lf??-9);if(gp>=0&&gp<.14){const dl=.14-gp+.02;w[tk]=dl;w['dl'+slot]=(w['dl'+slot]||0)+dl;return}}G._lf=G.t;w[tk]=Math.max(S.cd*.5,S.cd-(w['dl'+slot]||0));w['dl'+slot]=0;const fx=G.fx,fy=G.fy;let fa=MAN()?aimA():Math.atan2(fy,fx);G.lastAim=fa;if((k==='flame'||k==='sickle'||k==='fan'||k==='umbrella'||k==='wind')&&META.opt.autoaim&&!MAN()){const t=tgtN(G.px,G.py,k==='flame'?260:330);if(t)fa=Math.atan2(t.y-G.py,t.x-G.px)}if(s3Ready(G.hk)&&(k==='flame'||k==='wind'))fa=Math.round(fa/(Math.PI/4))*(Math.PI/4);G.lastAim=fa;setAct({flame:'spin',blade:'overhead',moon:'throw',kunai:'throw',wind:'slash',talisman:'throw',thunder:'kneel',frost:'stab',blood:'cast',water:'cast',lantern:'cast',petal:'cast'}[k]||NWACT[k]||'cast',{flame:.32,blade:.42,thunder:.4,frost:.36}[k]||.24,Math.cos(fa)<0?-1:1);
 switch(k){
  case'flame':{const R0=100*S.area,half=S.ev||S.fz?Math.PI:1.15;G.dq.push({t:.12,f:()=>{for(let i=0;i<Math.min(S.n,4);i++){const a=fa+i*Math.PI+(i>=2?Math.PI/2:0);G.eff.push({k:'arc',x:G.px,y:G.py,a,r:R0,h:half,t:.28,T:.28,c1:'#fff2c0',c2:'#ff5a1a'});
    for(const e of near(G.px,G.py,R0)){if(inArc(e,G.px,G.py,a,half))hit(e,S.dmg,'fire',0,30)}for(let q=0;q<9;q++){const an=a+rr(-half,half);addP('ember',G.px+Math.cos(an)*R0*.9,G.py+Math.sin(an)*R0*.9,Math.cos(an)*60,Math.sin(an)*60,.5,3.5,'#ffb050')}}sfx('slash')}});G.atkT=.12;if(R()<.4)vox(G.hk,'atk');break}
  case'thunder':{const n=S.n+1,cand=pickMix(n);for(const e of cand){G.eff.push({k:'sky',x:e.x,y:e.y,t:.25,T:.25});burst('spark',e.x,e.y,8,300,.3,3,'#fff6a0');for(const o of near(e.x,e.y,48*S.area))hit(o,S.dmg,'thunder');if(S.ev)chain(e,3,S.dmg*.6)}sfx('thunder');break}
  case'kunai':{const t=nearest(G.px,G.py);const a0=t?Math.atan2(t.y-G.py,t.x-G.px):fa;const n=S.n+(S.ev?3:0);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.12;proj({x:G.px,y:G.py,vx:Math.cos(a)*540*S.ps,vy:Math.sin(a)*540*S.ps,r:8,dmg:S.dmg,pierce:1+Math.floor(w.lv/3)+(S.fz?3:0),t:1.2,el:S.fz?'mark':'phys',kind:'kunai',bleed:.25,home:S.fz?1:0})}sfx('throw');break}
  case'wind':{const n=S.n;for(let r2=0;r2<(S.ev?2:1);r2++)for(let i=0;i<n;i++){const a=fa+(i-(n-1)/2)*.22+(r2?Math.PI:0);proj({x:G.px,y:G.py,vx:Math.cos(a)*400*S.ps,vy:Math.sin(a)*400*S.ps,r:24*S.area,dmg:S.dmg,pierce:999,t:1.2*S.dur,el:S.fz?'fire':'wind',kind:'wind',kb:60,fire:!!S.fz})}sfx('wind');break}
  case'frost':{const R0=145*S.area,C=castPt();G.dq.push({t:.2,f:()=>{G.eff.push({k:'nova',x:C.x,y:C.y,r:R0,t:.45,T:.45,c:'#bff0ff'});for(let q=0;q<18;q++){const an=q/18*TAU;addP('shard',C.x,C.y,Math.cos(an)*R0*2.2,Math.sin(an)*R0*2.2,.45,7,'#e0f8ff')}for(const e of near(C.x,C.y,R0)){hit(e,S.dmg,'frost');if(S.ev||S.fz)e.s.frz=1.2}sfx('ice')}});break}
  case'talisman':{const n=S.n;for(let i=0;i<n;i++){const a=fa+R()*TAU;proj({x:G.px,y:G.py,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:9,dmg:S.dmg,pierce:0,t:3,el:'mark',kind:'tal',home:1,ex:(S.ev?60:40)*S.area})}sfx('throw');break}
  case'blade':{for(let k2=0;k2<(S.ev?2:1);k2++)G.dq.push({t:.28+k2*.3,f:()=>{const R0=130*S.area,C=castPt(undefined,230,150);G.eff.push({k:'slam',x:C.x,y:C.y,r:R0,t:.4,T:.4});burst('debris',C.x,C.y,16,R0*2.4,.6,4,'#8a6a4a');burst('smoke',C.x,C.y,6,R0,1,26,'rgba(120,100,80,.8)');G.atkT=.2;for(const e of near(C.x,C.y,R0))hit(e,S.dmg,S.fz?'thunder':'phys',0,70);G.shake=Math.max(G.shake,META.opt.shake?7:0);sfx('boom')}});vox(G.hk,'skill');break}
  case'blood':{for(let i=0;i<S.n;i++){const t=pickMix(1)[0]||{x:G.px+rr(-150,150),y:G.py+rr(-150,150)};G.pools.push({x:t.x,y:t.y,r:56*S.area,t:3*S.dur,tick:0,dmg:S.dmg,el:S.fz?'fire':'blood',c:S.fz?'rgba(255,90,30,.32)':'rgba(170,10,30,.35)',ls:S.ev})}break}
  case'moon':{const t=nearest(G.px,G.py);const a0=t?Math.atan2(t.y-G.py,t.x-G.px):fa;const n=S.n+(S.ev?2:0);for(let i=0;i<n;i++){const a=a0+i*TAU/n;proj({x:G.px,y:G.py,vx:Math.cos(a)*430*S.ps,vy:Math.sin(a)*430*S.ps,r:22*S.area,dmg:S.dmg,pierce:999,t:1.6,el:S.fz&&k==='moon'?'frost':'mark',kind:'moon',ret:.55,rh:.35})}sfx('throw');break}
  default:if(NEWW[k])NEWW[k](S,fa,w)
 }}
const MAN=()=>META.opt.manual;
function setAct(a,d,f){if(G.anim&&G.anim.a==='ult'&&G.anim.t<G.anim.d)return;G.anim={a,t:0,d,f}}
function aimA(){if(G.mouse)return Math.atan2(G.aimY-G.py,G.aimX-G.px);const t=TGT()==='strong'?tgtN(G.px,G.py,130)||tgtN(G.px,G.py,320):nearest(G.px,G.py,320);return t?Math.atan2(t.y-G.py,t.x-G.px):Math.atan2(G.fy,G.fx)}
function basicAtk(){if(!G||G.paused||G.over||G.atkCd>0)return;G.atkCd=.24;if(G.cmbT<=0)G.cmb=0;G.cmb=(G.cmb+1)%3;G.cmbT=.7;const a=s3Ready(G.hk)?Math.round(aimA()/(Math.PI/4))*(Math.PI/4):aimA(),f=Math.cos(a)<0?-1:1,k=G.cmb;G.lastAim=a;
 setAct(['thrust','slash','slash2'][k],.3,f);const R0=(k===0?112:98)*P.area,half=k===0?.45:1.1,dm=(16+G.lv*1.6)*P.might*(k===0?1.6:1)*(MAN()?1.3:1);
 if(R()<.6)vox(G.hk,'atk');G.dq.push({t:.1,f:()=>{G.px+=Math.cos(a)*(k===0?18:8);G.py+=Math.sin(a)*(k===0?18:8);G.eff.push({k:'arc',x:G.px,y:G.py,a,r:R0,h:half,t:.2,T:.2,c1:'#ffffff',c2:RIG[G.hk].edge});sfx('slash');
 for(const e of near(G.px,G.py,R0)){if(inArc(e,G.px,G.py,a,half)){hit(e,dm,'phys',0,k===0?80:35);G.hs=Math.max(G.hs||0,k===0?.05:.03)}}}})}
function trigSkill(i){const w=G&&G.wpn[i];if(!w||G.paused)return;if(G.tut)G.tut.sk=1;if(['water','lantern','petal'].includes(w.k)&&!w.fz){toast('상시 발동');return}w.tr=w.tra=w.trb=1}
function cdHit(w,e,cd){const t=w.hitMap.get(e);if(t&&G.t-t<cd)return false;w.hitMap.set(e,G.t);if(w.hitMap.size>600)w.hitMap.clear();return true}
function proj(o){o.hit=new Map();G.pr.push(o)}
function updProj(dt){for(const p of G.pr){p.t-=dt;G.dsrc=p.src;
  if(p.home){const t=tgtHome(p);if(t){const a=Math.atan2(t.y-p.y,t.x-p.x),sp=hyp(p.vx,p.vy),ca=Math.atan2(p.vy,p.vx);let da=Math.atan2(Math.sin(a-ca),Math.cos(a-ca));const na=ca+clamp(da,-6*dt,6*dt);p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp}}
  if(p.ret!==undefined){p.ret-=dt;if(p.ret<0){const dx=G.px-p.x,dy=G.py-p.y,d=hyp(dx,dy)||1,sp=hyp(p.vx,p.vy);p.vx=dx/d*sp;p.vy=dy/d*sp;if(d<20)p.t=0;if(!p.back){p.back=1;p.hit.clear()}}}
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  for(const e of near(p.x,p.y,p.r)){if(p.hit.has(e))continue;p.hit.set(e,1);hit(e,p.dmg,p.el,0,p.kb||10);if(p.bleed&&R()<p.bleed)hit(e,0,'blood',1);
   if(p.ex){boom(p.x,p.y,p.ex,p.dmg*.6,p.spr==='soul'?'#4ab0ff':p.kind==='tal'?'#ff9a5a':0);if(p.pfx)pfx(p.pfx,p.x,p.y+20,{sp:2.6});p.t=0;break}if(p.pierce--<=0){p.t=0;break}}
  if(p.fire&&R()<dt*8)G.pools.push({x:p.x,y:p.y,r:30,t:1,tick:0,dmg:p.dmg*.2,el:'fire',c:'rgba(255,110,40,.3)'})}
 G.dsrc=null;G.pr=G.pr.filter(p=>p.t>0)}
function updPools(dt){for(const q of G.pools){G.dsrc=q.src;q.t-=dt;q.tick-=dt;if(q.tick<=0){q.tick=.4;for(const e of near(q.x,q.y,q.r)){const v=hit(e,q.dmg,q.el,1);if(q.ls)heal(v*.01,1)}}}G.dsrc=null;G.pools=G.pools.filter(q=>q.t>0)}

/* ---------- 줍기 ---------- */
function updPick(dt){const mr=70*P.magnet;
 if(G.gm.length>450){const keep=G.gm.slice(-300),rest=G.gm.slice(0,-300);let v=0;rest.forEach(g=>v+=g.v);keep.push({x:G.px+rr(-200,200),y:G.py+rr(-200,200),v,c:2});G.gm=keep}
 for(const g of G.gm){const dx=G.px-g.x,dy=G.py-g.y,d=hyp(dx,dy);if(g.pull||d<mr){g.pull=1;const sp=Math.max(320,d*6);g.x+=dx/(d||1)*sp*dt;g.y+=dy/(d||1)*sp*dt}if(d<18){g.got=1;gainXp(g.v);sfx('gem');if(P.p_gemboom&&R()<.01)boom(G.px,G.py,160,30*P.might)}}G.gm=G.gm.filter(g=>!g.got);
 for(const p of G.pk){const dx=G.px-p.x,dy=G.py-p.y,d=hyp(dx,dy);if(p.k==='gear'&&G.t-p.t0<.7)continue;const fl=p.k==='gear'&&G.t-p.t0>5?560:300;if(d<mr*.7||fl>300){p.x+=dx/(d||1)*fl*dt;p.y+=dy/(d||1)*fl*dt}if(d<22){p.got=1;pickup(p)}}G.pk=G.pk.filter(p=>!p.got)}
function pickup(p){switch(p.k){case'food':heal(30);sfx('heal');break;case'coin':G.gold+=p.v;sfx('coin');break;case'bell':G.gm.forEach(g=>g.pull=1);sfx('chest');msg('영혼 방울',1);break;
 case'ofuda':for(const e of G.en)if(!e.dead&&onScreen(e))hit(e,200*P.might,null,0);G.shake=12;sfx('boom');G.eff.push({k:'flash',t:.3,T:.3});break;
 case'clock':G.frozenT=6;sfx('ice');msg('시간 정지',1);break;case'chest':openChest(p.big);break}}
function gainXp(v){G.xp+=v*P.growth*(G.arc==='lamp'?1.2:1);while(G.xp>=G.xpn){G.xp-=G.xpn;G.lv++;G.xpn=Math.round(4+G.lv*6+(G.lv>20?(G.lv-20)*10:0)+(G.lv>40?(G.lv-40)*14:0));if(G.lv<=12||G.lv%2===0)G.pendLv=(G.pendLv||0)+1;else{sfx('lvl');G.eff.push({k:'ring',x:G.px,y:G.py,r:80,t:.4,T:.4,c:'#ffd27a'})}}if(G.pendLv&&!G.paused)levelUp()}

/* ---------- 오의·질주 ---------- */
function ultNeed(){return 500}
function useUlt(){if(!G||G.paused||G.over)return;if(G.ult<ultNeed()){const b=$('bUlt');b.classList.remove('deny');void b.offsetWidth;b.classList.add('deny');toast(`오의 ${Math.floor(G.ult/ultNeed()*100)}%`);sfx('click');return}
 G.ult=0;G.ultN=(G.ultN||0)+1;G.anim={a:'ult',t:0,d:.95,f:G.face};META.st.ult=(META.st.ult||0)+1;const h=HU[G.hk],hm=META.hu[G.hk]||{},m=(hm.awk>=1?1.6:1)*(1+.03*((hm.lv||1)-1));
 const c=$('cut');$('cImg').style.backgroundImage=`url(img/${h.img}.webp)`;$('cSub').textContent=h.ult[0];$('cName').textContent=h.ult[1];c.style.setProperty('--uc',h.col);c.classList.remove('on','awk');void c.offsetWidth;c.classList.add('on','awk');setTimeout(()=>c.classList.remove('on','awk'),1250);G.cine=ultSay(h,1);G.barkT=G.t+7;
 ultCharge();G.shake=META.opt.shake?8:0;G.inv=Math.max(G.inv,1.6);
 const D=ultDmg(m);burst('ember',G.px,G.py,30,260,.8,4,h.col);G.eff.push({k:'ring',x:G.px,y:G.py,r:160,t:.5,T:.5,c:h.col});
 G.dq.push({t:0,src:'ult',f:()=>{ultGo(h);srcTag('ult',()=>{ultStart(h,D);(UQ[G.hk]?UQ[G.hk].ult(D):ultFx(h,D))})}});
 if(P.p_ultbuff)G.ultBuff=8}
function dash(){if(!G||G.paused||G.dashCd>0)return;G.dashT=.26;if(G.tut)G.tut.dash++;if(MAN()&&G.mouse&&!hyp(G.mx,G.my)){const a=aimA();G.fx=Math.cos(a);G.fy=Math.sin(a)}burst('smoke',G.px,G.py,5,80,.6,18,'rgba(200,200,220,.7)');G.dashCd=2.2*(G.arc==='dash'?.5:1)*(P.s3_jilpung?.7:1);sfx('dash');vox(G.hk,'dash');if(G.arc==='dash')for(const e of near(G.px+G.fx*60,G.py+G.fy*60,90))hit(e,30*P.might,'phys',0,50)}
/* ================= 장애물 (지형 충돌) ================= */
const OBC={},OB_R={lantern:[[0,-6,19]],rock:[[0,-14,32]],grave:[[0,-6,16]],bamboo:[[0,-4,16]],tree:[[0,-6,14]],pine:[[0,-6,12]],torii:[[-45,-6,11],[45,-6,11]]};
function obsChunk(i,j){const key=G.st.id+':'+i+':'+j;if(OBC[key])return OBC[key];const CH=520,props=PROPS[G.st.id],r=seeded((i*73856093)^(j*19349663)^G.si),L=[];
 for(let k=0;k<3;k++){const kind=props[Math.floor(r()*props.length)],x=i*CH+r()*CH,y=j*CH+r()*CH;if(hyp(x,y)<170)continue;L.push({kind,x,y,c:(OB_R[kind]||[]).map(([ox,oy,rr])=>[x+ox,y+oy,rr])})}
 const ks=Object.keys(OBC);if(ks.length>400)for(const k of ks.slice(0,200))delete OBC[k];return OBC[key]=L}
function pushOut(x,y,r,tx,ty){const CH=520,i0=Math.floor((x-80)/CH),i1=Math.floor((x+80)/CH),j0=Math.floor((y-80)/CH),j1=Math.floor((y+80)/CH);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const o of obsChunk(i,j))for(const[cx2,cy2,cr]of o.c){const dx=x-cx2,dy=y-cy2,d=hyp(dx,dy)||.01,m=r+cr;if(d<m){const k=(m-d)/d;x+=dx*k;y+=dy*k;
  if(tx!==undefined){const nx=dx/d,ny=dy/d,tvx=-ny,tvy=nx,s=Math.sign((tx-x)*tvx+(ty-y)*tvy)||1;x+=tvx*s*2.2;y+=tvy*s*2.2}}}
 return[x,y]}

/* ================= 그리기 (고품질) ================= */
const WX=[];
function addP(t,x,y,vx,vy,life,size,col){if(!G)return;const cap=META.opt.lowfx?250:[700,450,300,200][QL];if(G.pt.length>cap)G.pt.shift();G.pt.push({t,x,y,vx,vy,l:life,T:life,s:size,c:col,a:R()*TAU,va:rr(-6,6)})}
function burst(t,x,y,n,sp,life,size,col){for(let i=0;i<n;i++){const a=R()*TAU,v=sp*rr(.3,1);addP(t,x,y,Math.cos(a)*v,Math.sin(a)*v,life*rr(.6,1.2),size*rr(.6,1.3),col)}}
function updP(dt){for(const p of G.pt){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
  if(p.t==='ash'){p.vy-=30*dt;p.vx*=.97}else if(p.t==='ember'){p.vy-=40*dt;p.vx*=.96}else if(p.t==='spark'||p.t==='shard'||p.t==='debris'){p.vx*=.9;p.vy*=.9;if(p.t==='debris')p.vy+=200*dt}else if(p.t==='petal'){p.vx+=Math.sin(p.a)*20*dt;p.vy+=15*dt}else if(p.t==='drop'){p.vy+=260*dt}else if(p.t==='inkd'){p.vy+=520*dt;p.vx*=.95}else if(p.t==='smoke'){p.vx*=.95;p.vy=p.vy*.95-10*dt;p.s+=20*dt}}
 G.pt=G.pt.filter(p=>p.l>0)}
function drawP(p){const k=p.l/p.T;switch(p.t){
 case'spark':cx.globalAlpha=k;cx.strokeStyle=p.c;cx.lineWidth=p.s*.5;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);cx.stroke();break;
 case'ember':cx.globalAlpha=k;cx.drawImage(glowSpr(p.c,32),p.x-p.s*2,p.y-p.s*2,p.s*4,p.s*4);break;
 case'shard':cx.globalAlpha=k;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.beginPath();cx.moveTo(0,-p.s);cx.lineTo(p.s*.35,0);cx.lineTo(0,p.s);cx.lineTo(-p.s*.35,0);cx.fill();cx.restore();break;
 case'petal':cx.globalAlpha=Math.min(1,k*2);cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.beginPath();cx.ellipse(0,0,p.s,p.s*.5,0,0,TAU);cx.fill();cx.restore();break;
 case'drop':cx.globalAlpha=k;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s,0,TAU);cx.fill();break;
 case'paper':cx.globalAlpha=k;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle='#f4ecd0';cx.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);cx.restore();break;
 case'inkd':cx.globalAlpha=Math.min(1,k*2);cx.globalCompositeOperation='source-over';cx.fillStyle=p.c;cx.beginPath();cx.ellipse(p.x,p.y,p.s*1.7,p.s*.8,Math.atan2(p.vy,p.vx),0,TAU);cx.fill();cx.globalCompositeOperation='lighter';break;
 case'debris':cx.globalAlpha=k;cx.fillStyle=p.c;cx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);break;
 }}
function drawPN(p){const k=p.l/p.T;// 일반 합성용 (재·연기)
 if(p.t==='ash'){cx.globalAlpha=k*.9;cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);cx.restore()}
 else if(p.t==='smoke'){cx.globalAlpha=k*.35;const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);g.addColorStop(0,p.c);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,p.s,0,TAU);cx.fill()}}
function draw(){const cz=Math.max(1,G.camZ||1),s=DPR*ZOOM*cz,sh=G.shake&&META.opt.shake?G.shake:0,ox=rr(-sh,sh),oy=rr(-sh,sh),kk=G.kt>0?(G.kn||0)*Math.sin(Math.min(1,G.kt/.13)*Math.PI*.9):0,camX=G.px+(G.cox||0)+Math.cos(G.ka||0)*kk-VW/2/cz,camY=G.py+(G.coy||0)+Math.sin(G.ka||0)*kk-VH/2/cz,T=G.t,DT=G.paused?0:1/60;
 window.TXL&&TXL.begin();cx.setTransform(1,0,0,1,0,0);cx.fillStyle=G.st.g[0];cx.fillRect(0,0,cv.width,cv.height);
 cx.setTransform(s,0,0,s*TL,-camX*s+ox*DPR,-camY*s*TL+oy*DPR);
 cx.fillStyle=groundFill(G.st);cx.fillRect(camX-20,camY-20,VW+40,VH+40);ultDarkW(camX,camY);drawBlots(DT);drawFeet(DT);pxDrawG();
 // 소품
 const FRONT=[];const CH=520,props=PROPS[G.st.id];for(let i=Math.floor((camX-200)/CH);i<=Math.floor((camX+VW+200)/CH);i++)for(let j=Math.floor((camY-200)/CH);j<=Math.floor((camY+VH+300)/CH);j++){for(const o of obsChunk(i,j)){if(o.y>G.py+(s3Ready(G.hk)?56:30)){FRONT.push(o);continue}const sp=propSpr(o.kind),x=o.x,y=o.y;up(y-56);propSh(o.kind,sp,x,y);cx.globalAlpha=.92;cx.drawImage(sp,x-sp.width/2,y-sp.height);cx.globalAlpha=1;if(sp===SPR.plantern){cx.globalCompositeOperation='lighter';const fl=.85+Math.sin(T*9+x)*.08;cx.globalAlpha=.55*fl;cx.drawImage(glowSpr('rgba(255,170,70,.55)',128),x-90,y-sp.height-44,180,180);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}dn(y-56)}}
 // 장판
 for(const q of G.pools)if(near2(q))drawPool(q);
 // 경험 결정·아이템
 for(const g of G.gm){if(!near2(g))continue;const sp=gemSpr(Math.min(3,g.c+(g.v>80?1:0))),bob=Math.sin(T*4+g.x*.1)*2.5,sx=Math.abs(Math.cos(T*2+g.y*.05))*.5+.5;cx.save();up(g.y);cx.translate(g.x,g.y+bob);cx.scale(sx,1);cx.drawImage(sp,-sp.width/4,-sp.height/4,sp.width/2,sp.height/2);cx.restore()}
 for(const p of G.pk){if(p.k==='gear'){up(p.y);drawGear(p,cx,T);dn(p.y);continue}const sp=itemSpr(p.k),z=p.big?1.5:1,bob=Math.sin(T*3+p.x)*3;up(p.y);cx.drawImage(sp,p.x-32*z*.8,p.y-34*z*.8+bob,64*z*.8,64*z*.8);dn(p.y);if(p.k==='chest'&&R()<.1)addP('ember',p.x+rr(-14,14),p.y-10,0,-20,.8,3,'#ffd27a')}
 // 그림자
 lightPass(camX,camY);sitTint(innerWidth,innerHeight,T);enemyUnder();eShadows();
 // 적
 const ord=G.en.filter(e=>!e.dead&&onScreen(e));for(const e of ord)e._ft=eFoot(e);ord.sort((a,b)=>a._ft-b._ft);
 if(G.corpses){for(const q of G.corpses){q.t+=DT;cx.globalAlpha=Math.max(0,Math.min(1,(1.5-q.t)/.5))*(q.al||1);const cy0=q.y-49*(q.scl||1);up(cy0);if(q.k&&S3[q.k]&&S3[q.k].i3){const w=i3View(q.ang),k=q.vf||w;i3Draw(cx,q.k,i3Cell(q.k,'die',q.t/.62),k[0],k[1],q.x,q.y,q.scl,q.t<.07,q.tint)}else s3Draw(cx,q.k||'oni','die',q.t/.9,q.ang,q.x,q.y,q.scl,0,q.tint);dn(cy0)}cx.globalAlpha=1;G.corpses=G.corpses.filter(q=>q.t<1.5)}
 const drawE=e=>{up(e.y);if(e.type==='bat'&&ready('bt_')){batDraw(e,T);dn(e.y);return}const E3=S3E[e.type];if(E3&&s3Ready(E3.k)){drawInkE(e,E3,T);dn(e.y);return}
  const fr=Math.floor(T*e.sp/7+e.ph*1.27)%8,sp=enemyFrame(e.type,e.elite,fr,e.fl>0)||enemyImgSpr(e.type,e.elite,e.fl>0)||enemySpr(e.type,e.c,e.elite,e.fl>0),hz=e.fl>0?1.1:1;cx.save();cx.translate(e.x,e.y);cx.scale(e.dir*hz,hz);
  let sp2=sp;if(e.s.frz)sp2=tintSpr(sp,'saturate(.2) brightness(1.4)');else if(G.look&&G.look.f)sp2=tintSpr(sp,G.look.f);cx.drawImage(sp2,-sp.width/2,-sp.height/2);cx.restore();lookDeco(e,1,false,e.dir>0?0:Math.PI);
  const s2=e.s;if(s2.frz){cx.globalAlpha=.55;cx.drawImage(glowSpr('rgba(170,230,255,.7)',64),e.x-e.r*1.4,e.y-e.r*1.4,e.r*2.8,e.r*2.8);cx.globalAlpha=1}
  if(s2.burn&&R()<.35)addP('ember',e.x+rr(-e.r,e.r)*.6,e.y,rr(-10,10),-40,.6,3,'#ff7a2a');if(s2.shock&&R()<.25)addP('spark',e.x+rr(-e.r,e.r),e.y+rr(-e.r,e.r),rr(-80,80),rr(-80,80),.15,3,'#fff27a');if(s2.wet&&R()<.08)addP('drop',e.x+rr(-e.r,e.r)*.5,e.y-e.r,0,0,.5,2,'#7ac0ff');if(s2.bleed&&R()<.1)addP('drop',e.x,e.y,rr(-20,20),-20,.5,2,'#c8102a');
  if(s2.mark){cx.save();cx.translate(e.x,e.y-e.r-14);cx.rotate(T*2);cx.strokeStyle='#ff3a3a';cx.lineWidth=1.5;cx.strokeRect(-6,-6,12,12);cx.restore()}
  if(e.elite){cx.fillStyle='#000a';cx.fillRect(e.x-22,e.y-e.r*1.4-6,44,5);cx.fillStyle='#ffcc33';cx.fillRect(e.x-22,e.y-e.r*1.4-6,44*e.hp/e.mhp,5)}dn(e.y)};
 const HFt=G.py+56/TL,BB=G.boss,BF=BB?bFoot(BB):0;let oi=0,bd=!BB;const pass=lim=>{for(;oi<ord.length&&ord[oi]._ft<=lim;oi++){if(!bd&&ord[oi]._ft>BF){bd=true;drawBoss(BB,T)}drawE(ord[oi])}if(!bd&&BF<=lim){bd=true;drawBoss(BB,T)}};pass(HFt);
 // 재·연기
 for(const p of G.pt)if(p.t==='ash'||p.t==='smoke')drawPN(p);cx.globalAlpha=1;
 // 검사 (관절 애니메이션)
 const h=HU[G.hk],an=G.anim,mv=hyp(G.mx,G.my)>0;G.runS=(G.runS||0)+((mv?1:0)-(G.runS||0))*.2;G.runPh=(G.runPh||0)+(mv?P.speed*.2*(G.dashT>0?2:1):0);
 const act=an&&an.t<an.d?an.a:(G.hurtA>0?'hurt':G.dashT>0?'dash':'idle'),pr=an&&an.t<an.d?an.t/an.d:G.hurtA>0?1-G.hurtA/.2:0;
 const face=an&&an.t<an.d&&an.f?an.f:(G.mx<-.1?-1:G.mx>.1?1:(G.face||1));G.face=face;
 const A={t:T,run:G.runS,ph:G.runPh,act,p:pr,face,lean:0,ang:(an&&an.t<an.d&&G.lastAim!==undefined)?G.lastAim:Math.atan2(G.fy,G.fx)};G.rig=G.rig||{};
 const HF=s3Ready(G.hk)?56:30,PY=G.py,side=(y,f)=>{dn(PY);up(y);f();dn(y);up(PY)};up(PY);cx.fillStyle='rgba(0,0,0,.5)';cx.beginPath();cx.ellipse(G.px+2,G.py+HF+1,25,7.5,0,0,TAU);cx.fill();cx.fillStyle='rgba(0,0,0,.4)';cx.beginPath();cx.ellipse(G.px+1,G.py+HF,15,4.5,0,0,TAU);cx.fill();
 if(G.dashT>0||G.trail.length){for(const q of G.trail){if(G.dashT<=0&&q.t<.1)continue;cx.save();cx.globalAlpha=q.t*1.4*(G.dashT>0?1:.25);cx.translate(q.x,q.y+HF);cx.scale(1.22,1.22);cx.filter='brightness(2) sepia(1) hue-rotate(-20deg) saturate(3)';drawHunter(cx,G.hk,{...A,act:'dash',cheap:1});cx.filter='none';cx.restore()}}
 if(act==='ult'||G.ultBuff>0){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.5+Math.sin(T*10)*.2;cx.drawImage(glowSpr(h.col,96),G.px-60,G.py-70,120,120);cx.restore()}
 if(G.cat&&G.cat.y<G.py+HF)side(G.cat.y-HF,()=>catDraw(cx));if(G.pet&&G.pet.y<G.py+HF)side(G.pet.y-HF,petDraw);
 if(!META.opt.lowfx){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.1;cx.drawImage(glowSpr('rgba(150,185,255,.9)',96),G.px-80,G.py-75,160,170);cx.restore()}cx.save();cx.translate(G.px,G.py+HF);cx.scale(1.22,1.22);if(G.inv>0&&Math.floor(T*20)%2)cx.globalAlpha=.55;if(G.stealth>0)cx.globalAlpha=.3;const res=drawHunter(cx,G.hk,{...A,st:G.rig,dt:1/60,sh:!META.opt.lowfx&&!(G.stealth>0)});cx.restore();cx.globalAlpha=1;
 if(G.cat&&G.cat.y>=G.py+HF)side(G.cat.y-HF,()=>catDraw(cx));if(G.pet&&G.pet.y>=G.py+HF)side(G.pet.y-HF,petDraw);
 if(res.tip&&['slash','slash2','throw','ult','overhead','spin','thrust','stab'].includes(act)&&pr>.35&&pr<.85){G.swT=G.swT||[];G.swT.push({x:G.px+res.tip[0]*1.22,y:G.py+HF+res.tip[1]*1.22,t:.14})}
 if(G.swT&&G.swT.length){for(const q of G.swT)q.t-=1/60;G.swT=G.swT.filter(q=>q.t>0);if(G.swT.length>1){cx.save();cx.globalCompositeOperation='lighter';cx.lineCap='round';for(let i=1;i<G.swT.length;i++){const q=G.swT[i],q0=G.swT[i-1];cx.strokeStyle=RIG[G.hk].edge;cx.globalAlpha=q.t/.14*.8;cx.lineWidth=6*q.t/.14+1;cx.beginPath();cx.moveTo(q0.x,q0.y);cx.lineTo(q.x,q.y);cx.stroke()}cx.restore()}}
 dn(PY);pass(1e9);
 // 투사체
 for(const p of G.pr)drawProj(p);
 drawUlt();
 for(const o of FRONT){const sp=propSpr(o.kind),near2=Math.abs(o.x-G.px)<sp.width*.6&&o.y-sp.height<G.py+36&&o.y>G.py;const B0=G.boss,nb=B0&&!B0.dz&&Math.abs(o.x-B0.x)<sp.width*.5+B0.r*1.3&&o.y>B0.y-B0.r&&o.y-sp.height/TL<B0.y+B0.r;cx.globalAlpha=nb?.22:near2?.5:.95;up(o.y-56);propSh(o.kind,sp,o.x,o.y);cx.drawImage(propDim(o.kind,sp),o.x-sp.width/2,o.y-sp.height);cx.globalAlpha=1;if(sp===SPR.plantern){cx.globalCompositeOperation='lighter';cx.globalAlpha=.5;cx.drawImage(glowSpr('rgba(255,170,70,.55)',128),o.x-90,o.y-sp.height-44,180,180);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}dn(o.y-56)}
 if(META.opt.hitbox){cx.save();cx.lineWidth=1.5;cx.strokeStyle='rgba(80,255,120,.9)';for(const e of G.en){if(e.dead||!onScreen(e))continue;cx.beginPath();if(e.hh)cx.ellipse(e.x,e.y,e.hw,e.hh/TL,0,0,TAU);else cx.arc(e.x,e.y,e.r,0,TAU);cx.stroke()}if(G.boss){cx.beginPath();cx.arc(G.boss.x,G.boss.y,G.boss.r,0,TAU);cx.stroke()}cx.strokeStyle='rgba(80,200,255,.9)';cx.beginPath();cx.arc(G.px,G.py,14,0,TAU);cx.stroke();cx.strokeStyle='rgba(255,230,80,.9)';for(const f of G.eff)if(f.k==='arc'){cx.beginPath();cx.moveTo(f.x,f.y);cx.arc(f.x,f.y,f.r,f.a-f.h,f.a+f.h);cx.closePath();cx.stroke()}else if(f.k==='slam'||f.k==='nova'){cx.beginPath();cx.arc(f.x,f.y,f.r,0,TAU);cx.stroke()}for(const p of G.pr){cx.beginPath();cx.arc(p.x,p.y,p.r,0,TAU);cx.stroke()}cx.restore()}
 // 효과·입자
 cx.globalCompositeOperation='lighter';for(const f of G.eff)drawFx(f);for(const p of G.pt)if(p.t!=='ash'&&p.t!=='smoke')drawP(p);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 for(const f of G.eff)if(f.k==='stamp')drawStamp(f);
 uqDrawW();navDraw();pxDraw(camX,camY);
 for(const n of G.num){const a=Math.min(1,n.t*2.5),z=n.big?1+Math.max(0,n.t-.5)*1.4:1;cx.globalAlpha=a;up(n.y);cx.font=`900 ${Math.round((n.big?22:15)*z)}px "Noto Sans KR"`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.85)';cx.strokeText(n.txt,n.x,n.y);cx.fillStyle=n.c;cx.fillText(n.txt,n.x,n.y);dn(n.y)}cx.globalAlpha=1;
 ebTop();
 // 조명·날씨
 cx.setTransform(DPR,0,0,DPR,0,0);const W=innerWidth,H=innerHeight,dk=G.chal&&G.chal.dark,lr=(dk?140:Math.max(W,H)*.45);vignette(W,H,dk,lr);
 sitDraw(W,H,T);if(G.st.id==='s4'||G.st.id==='s7'){cx.fillStyle='rgba(120,0,10,.12)';cx.fillRect(0,0,W,H)}
 if(!META.opt.lowfx){while(WX.length<70)WX.push({x:R()*W,y:R()*H,v:rr(.4,1)});const fx=G.st.fx;for(const w of WX){w.y+=(fx==='ember'?-40:fx==='snow'?50:fx==='petal'?35:10)*w.v/60;w.x+=Math.sin(T+w.v*9)*.4-(G.mx*.6);if(w.y>H)w.y=0;if(w.y<0)w.y=H;if(w.x<0)w.x=W;if(w.x>W)w.x=0;
  cx.fillStyle=fx==='ember'?`rgba(255,140,60,${.45*w.v})`:fx==='snow'?`rgba(255,255,255,${.75*w.v})`:fx==='petal'?`rgba(255,180,200,${.75*w.v})`:fx==='fly'?`rgba(220,255,140,${.7*w.v*(Math.sin(T*3+w.v*20)>0?1:.2)})`:`rgba(220,200,255,${.45*w.v})`;
  if(fx==='petal'){cx.beginPath();cx.ellipse(w.x,w.y,4.5,2.2,T+w.v*5,0,TAU);cx.fill()}else{cx.beginPath();cx.arc(w.x,w.y,fx==='snow'?2.4*w.v:1.7,0,TAU);cx.fill()}}}
 for(const f of G.eff)if(f.k==='flash'&&META.opt.flash){cx.fillStyle=f.c||'#fff';cx.globalAlpha=f.t/f.T*.35;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
 if(G.hp<P.maxhp*.3){cx.strokeStyle=`rgba(200,20,30,${.3+Math.sin(T*6)*.15})`;cx.lineWidth=30;cx.strokeRect(0,0,W,H)}}
const near2=g=>Math.abs(g.x-G.px-(G.cox||0))<VW/2+20&&Math.abs(g.y-G.py-(G.coy||0))<VH/2+20;
function drawStamp(f){const a=f.t/f.T,z=1+Math.max(0,a-.7)*3;cx.save();up(f.y);cx.translate(f.x,f.y);cx.scale(z,z);cx.rotate(-.12);cx.globalAlpha=Math.min(1,a*1.6);cx.strokeStyle='#e8303a';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,17,0,TAU);cx.stroke();cx.fillStyle='rgba(200,30,40,.85)';cx.beginPath();cx.arc(0,0,15,0,TAU);cx.fill();
 cx.fillStyle='#fff6e0';cx.font='900 '+(f.ch.length>2?11:14)+'px "Noto Sans KR"';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(f.ch,0,1);cx.restore();cx.globalAlpha=1}
function drawFx(f){const a=f.t/f.T;cx.save();
 switch(f.k){
  case'arc':{cx.translate(f.x,f.y);cx.rotate(f.a);const r=f.r*(1.04-a*.04),sw=f.h*(1.06-a*.06);
   const g=cx.createRadialGradient(0,0,r*.35,0,0,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.62,f.c2);g.addColorStop(.86,f.c1);g.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=a*.85;cx.fillStyle=g;cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,r,-sw,sw);cx.closePath();cx.fill();
   cx.globalAlpha=a;for(let k=0;k<3;k++){cx.strokeStyle=k===2?'#ffffff':f.c2;cx.lineWidth=[16,8,2.5][k]*(.5+a*.5);cx.globalAlpha=a*[.25,.6,1][k];cx.beginPath();cx.arc(0,0,r*(.86+k*.04),-sw*(1-k*.1),sw*(1-k*.1));cx.stroke()}
   cx.globalAlpha=a*.5;cx.strokeStyle=f.c1;cx.lineWidth=1.2;for(let k=0;k<7;k++){const an=-sw+k*sw*2/6;cx.beginPath();cx.moveTo(Math.cos(an)*r*.55,Math.sin(an)*r*.55);cx.lineTo(Math.cos(an+.12)*r*1.05,Math.sin(an+.12)*r*1.05);cx.stroke()}break}
  case'blade':{cx.translate(f.x,f.y);cx.rotate(f.a);const g=cx.createLinearGradient(-f.r,0,f.r,0);g.addColorStop(0,'rgba(90,200,255,0)');g.addColorStop(.6,f.c);g.addColorStop(1,'#ffffff');cx.fillStyle=g;cx.beginPath();cx.moveTo(-f.r*1.3,0);cx.quadraticCurveTo(0,-f.r*.7,f.r,0);cx.quadraticCurveTo(0,-f.r*.25,-f.r*1.3,0);cx.fill();cx.globalAlpha=.5;cx.drawImage(glowSpr(f.c,48),-f.r,-f.r,f.r*2,f.r*2);if(R()<.15)addP('drop',f.x,f.y,rr(-60,60),rr(-60,10),.4,2,'#a8e0ff');break}
  case'lamp':{const sp=itemSpr('lantern'),fl=1+Math.sin(G.t*12+f.x)*.05;cx.globalAlpha=.9;cx.drawImage(sp,f.x-f.r*1.6*fl,f.y-f.r*1.6*fl,f.r*3.2*fl,f.r*3.2*fl);if(R()<.2)addP('ember',f.x,f.y+6,rr(-10,10),-30,.6,3,'#ffb060');break}
  case'aura':{const g=cx.createRadialGradient(f.x,f.y,f.r*.6,f.x,f.y,f.r);g.addColorStop(0,'rgba(255,170,200,0)');g.addColorStop(.85,'rgba(255,170,200,.22)');g.addColorStop(1,'rgba(255,210,230,0)');cx.fillStyle=g;cx.beginPath();cx.arc(f.x,f.y,f.r,0,TAU);cx.fill();
   cx.fillStyle='rgba(255,190,215,.85)';for(let k=0;k<10;k++){const an=G.t*1.4+k*TAU/10;cx.save();cx.translate(f.x+Math.cos(an)*f.r*.88,f.y+Math.sin(an)*f.r*.88);cx.rotate(an*3);cx.beginPath();cx.ellipse(0,0,5,2.6,0,0,TAU);cx.fill();cx.restore()}break}
  case'sky':{cx.globalAlpha=a;const pts=[[f.x+rr(-30,30),f.y-460]];let x=pts[0][0],y=pts[0][1];while(y<f.y){y+=34;x+=rr(-22,22)*(1-(y-f.y+460)/460*.6);pts.push([x,y])}pts.push([f.x,f.y]);
   for(const[lw,col]of[[14,'rgba(255,240,150,.18)'],[6,'rgba(255,250,190,.55)'],[2,'#ffffff']]){cx.strokeStyle=col;cx.lineWidth=lw;cx.beginPath();pts.forEach(([px,py],i)=>i?cx.lineTo(px,py):cx.moveTo(px,py));cx.stroke()}
   for(let k=2;k<pts.length-2;k+=3){cx.strokeStyle='rgba(255,250,200,.5)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(pts[k][0],pts[k][1]);cx.lineTo(pts[k][0]+rr(-40,40),pts[k][1]+rr(10,40));cx.stroke()}
   cx.drawImage(glowSpr('rgba(255,250,180,.9)',128),f.x-80,f.y-80,160,160);break}
  case'bolt':cx.globalAlpha=a;for(const[lw,col]of[[8,'rgba(255,240,120,.3)'],[2.5,'#fffbe0']]){cx.strokeStyle=col;cx.lineWidth=lw;cx.beginPath();cx.moveTo(f.x,f.y);const n=6;for(let i=1;i<=n;i++)cx.lineTo(f.x+(f.x2-f.x)*i/n+(i<n?rr(-12,12):0),f.y+(f.y2-f.y)*i/n+(i<n?rr(-12,12):0));cx.stroke()}break;
  case'nova':{const r=f.r*(1-a*.9);cx.globalAlpha=a;const g=cx.createRadialGradient(f.x,f.y,r*.7,f.x,f.y,r);g.addColorStop(0,'rgba(150,220,255,0)');g.addColorStop(.85,'rgba(190,240,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.fill();cx.strokeStyle='#e8faff';cx.lineWidth=3;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();break}
  case'ring':{const r=f.r*(1+(1-a)*.25);cx.globalAlpha=a;cx.strokeStyle=f.c;cx.lineWidth=5;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();break}
  case'slam':{const r=f.r*(1.15-a*.65);cx.globalAlpha=a;cx.strokeStyle='#ffe2a0';cx.lineWidth=14*a+2;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();cx.strokeStyle='rgba(255,200,120,.5)';cx.lineWidth=2;for(let k=0;k<12;k++){const an=k/12*TAU+f.x;cx.beginPath();cx.moveTo(f.x+Math.cos(an)*r*.3,f.y+Math.sin(an)*r*.3);cx.lineTo(f.x+Math.cos(an+.1)*r,f.y+Math.sin(an+.1)*r);cx.stroke()}break}
  case'boom':{const r=f.r*(1.25-a*.5);cx.globalAlpha=a;cx.drawImage(glowSpr(f.c,128),f.x-r,f.y-r,r*2,r*2);cx.drawImage(glowSpr('rgba(255,255,220,.9)',64),f.x-r*.5,f.y-r*.5,r,r);break}
  case'line':cx.globalCompositeOperation='source-over';cx.globalAlpha=.22+.3*Math.sin(f.t*30);cx.strokeStyle='#ff2a2a';cx.lineWidth=44;cx.beginPath();cx.moveTo(f.x,f.y);cx.lineTo(f.x+f.dx*440,f.y+f.dy*440);cx.stroke();cx.globalAlpha=.8;cx.lineWidth=2;cx.strokeStyle='#ffb0a0';cx.setLineDash([12,10]);cx.stroke();cx.setLineDash([]);break;
  case'warn':cx.globalCompositeOperation='source-over';cx.globalAlpha=.22+.22*Math.sin(f.t*25);cx.fillStyle='#7ad0ff';cx.beginPath();cx.arc(f.x,f.y,f.r,0,TAU);cx.fill();cx.globalAlpha=.9;cx.strokeStyle='#cfefff';cx.lineWidth=2;cx.beginPath();cx.arc(f.x,f.y,f.r*(1-a),0,TAU);cx.stroke();break;
  case'spark':cx.globalAlpha=a;cx.drawImage(glowSpr(f.c,32),f.x-6,f.y-(1-a)*14-6,12,12);break;
 }cx.restore()}

/* ================= HUD ================= */
const KB={atk:'z',dash:'x',ult:'c',s1:'q',s2:'w',s3:'e',s4:'r',s5:'a',s6:'s',uq:'d',ue:'f',mode:'t',tgt:'g',spd:'v',pause:'escape'},KBN={atk:'기본 공격',dash:'질주',ult:'오의',s1:'기술 1',s2:'기술 2',s3:'기술 3',s4:'기술 4',s5:'기술 5',s6:'기술 6',mode:'자동/수동 전환',tgt:'공격 대상 전환',spd:'배속',uq:'고유 기술 1',ue:'고유 기술 2',pause:'일시정지'};
const kl=k=>({' ':'Space','shift':'Shift','escape':'Esc','tab':'Tab','arrowup':'↑','arrowdown':'↓','arrowleft':'←','arrowright':'→','control':'Ctrl','alt':'Alt','enter':'Enter'}[k]||(k||'').toUpperCase());
function keysHtml(){const K=META.keys;return`<div class="keys">${Object.keys(KB).map(a=>`<div><span>${KBN[a]}</span><button data-kb="${a}"><kbd>${kl(K[a])}</kbd></button></div>`).join('')}<div><span>이동</span><kbd>방향키</kbd></div><div><span>조준 · 공격</span><kbd>마우스 · 좌클릭</kbd></div><div><span>질주(보조)</span><kbd>우클릭</kbd></div></div><button id="kbReset">기본 키로 되돌리기</button>`}
let KCAP=null;function bindKeys(){document.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-kb]').forEach(x=>x.classList.remove('cap'));KCAP=b.dataset.kb;b.classList.add('cap');b.firstChild.textContent='키 입력…'});const r=$('kbReset');if(r)r.onclick=()=>{META.keys={...KB};saveM();document.querySelectorAll('[data-kb]').forEach(b=>b.firstChild.textContent=kl(META.keys[b.dataset.kb]));if(G)hudSlots()}}
function hudSlots(){const man=META.opt.manual;$('bMode').classList.toggle('on',man);$('bAtk').classList.toggle('show',matchMedia('(pointer:coarse)').matches||man);const K=META.keys;$('bAtk').innerHTML=`베기<kbd>${kl(K.atk)}</kbd>`;$('bDash').innerHTML=`질주<kbd>${kl(K.dash)}</kbd>`;$('bUlt').innerHTML=`<span>오의</span><kbd>${kl(K.ult)}</kbd>`;$('bMode').innerHTML=`${man?'수동 조작':'자동 공격'} <kbd>${kl(K.mode)}</kbd>`;
 $('skb').innerHTML=G.wpn.map((w,i)=>{const f=w.fz?FUSE.find(x=>x[0]===w.fz[0]&&x[1]===w.fz[1]):null,au=['water','lantern','petal'].includes(w.k)&&!w.fz;return`<button data-sk="${i}" class="${au?'aura':''}" title="${esc(f?f[2]:WP[w.k].n)}${au?' (항상 펼쳐짐)':''}"><i>${kl(META.keys['s'+(i+1)])}</i><b class="sic">${wIco(w.k,40)}</b><em>${WP[w.k].k}</em></button>`}).join('');$('hW').innerHTML=G.wpn.map(w=>{const nm=w.fz?FUSE.find(f=>f[0]===w.fz[0]&&f[1]===w.fz[1]):null;return`<span class="${w.evo||w.fz?'ev':''}" title="${esc(nm?nm[2]:WP[w.k].n)}">${nm?FS(nm):WP[w.k].k}<b>${w.fz?'융':w.evo?'진':w.lv}</b></span>`}).join('');
 uqHud();$('hP').innerHTML=Object.entries(G.pas).map(([k,l])=>`<span>${PS[k].k}<b>${l}</b></span>`).join('')}
let hudT=0;function hud(){hudT-=1;if(hudT>0)return;hudT=3;
 $('hXp').style.width=(G.xp/G.xpn*100)+'%';$('hLv').textContent='Lv '+G.lv;$('hTm').textContent=fmt(G.t);$('hHp').style.width=clamp(G.hp/P.maxhp*100,0,100)+'%';
 $('hKc').innerHTML=`<span>처치 <b>${G.kills}</b></span><span>금화 <b>${G.gold}</b></span>`;{let c=$('hCombo');if(!c){c=document.createElement('div');c.id='hCombo';c.className='hcombo';$('hKc').parentNode.appendChild(c)}c.innerHTML=(G.combo>=10?`<b>${G.combo}</b> 연격`:'')+(G.reacts?`<small>연계 반응 ${G.reacts}</small>`:'')}
 const u=$('bUlt'),p=Math.min(100,G.ult/ultNeed()*100);u.style.setProperty('--p',p+'%');u.classList.toggle('ready',p>=100);
 $('bDash').style.opacity=G.dashCd>0?.45:1;
 const sb=$('skb').children;G.wpn.forEach((w,i)=>{const b=sb[i];if(!b)return;const S=wst(w,w.fz?w.fz[0]:w.k),tt=w.fz?(w.ta||0):(w.t||0),r=['water','lantern','petal'].includes(w.k)&&!w.fz?0:clamp(tt/S.cd,0,1);b.style.setProperty('--c',r);b.classList.toggle('rd',r<=0)});
 if(G.boss)$('hBossB').style.width=clamp(G.boss.hp/G.boss.mhp*100,0,100)+'%'}

/* ================= 레벨 업·상자 ================= */
function options(){const o=[],nw=(G.chal&&G.chal.wslot)||4,np=(G.chal&&G.chal.nopas)?0:6;
 G.wpn.forEach(w=>{if(!w.fz&&w.lv<8)o.push({t:'w',k:w.k})});
 if(G.wpn.length<nw)WK.filter(k=>!G.wpn.some(w=>w.k===k||(w.fz&&w.fz.includes(k)))&&!G.banish.has(k)&&wOpen(k)).forEach(k=>o.push({t:'w',k,n:1}));
 for(const k in G.pas)if(G.pas[k]<5)o.push({t:'p',k});
 if(Object.keys(G.pas).length<np)PK.filter(k=>!G.pas[k]&&!G.banish.has(k)).forEach(k=>o.push({t:'p',k,n:1}));
 uqOptions(o);return o}
const lvStep=()=>G.lv>12?2:1;
function levelUp(){if(!G.pendLv)return;const st2=lvStep();G.paused=true;sfx('lvl');const n=(G.chal&&G.chal.choices)||Math.min(4,(R()<(P.luck-1)*.5+.1?4:3)+(G.hk==='haru'?1:0));let pool=pairEnsure(options().sort(()=>R()-.5).slice(0,n));
 if(!pool.length)pool=[{t:'gold'},{t:'heal'}];
 $('lT').textContent=`Lv ${G.lv} · 수련의 순간`;$('lS').textContent=G.pendLv>1?`남은 선택 ${G.pendLv}`:'하나를 고르세요.';
 $('lC').innerHTML=pool.map((o,i)=>{let ic,nm,ds,lvTxt='';
  if(o.t==='w'){const W=WP[o.k],w=G.wpn.find(x=>x.k===o.k);ic=wIco(o.k,66);nm=W.n;const nl=o.n?1:Math.min(8,w.lv+st2),dl=o.n?1:nl-w.lv;ds=o.n?W.d:`피해 +${24*dl}%, 재사용 -${4*dl}%${Math.floor(nl/3)>Math.floor(w.lv/3)?', 개수 +1':''}`;lvTxt=o.n?'<span class="new">새 기술</span>':`Lv ${w.lv} → ${nl}`;if(!o.n&&nl===8)ds+=` · 8레벨 + 「${PS[W.p].n}」 = 최종기 「${W.ev}」`;ds+=` · 짝 비급 「${PS[W.p].n}」 ${G.pas[W.p]?'✓ 보유':'✗ 없음'}`;if(o.n){const q=KH[o.k];if(q){const mate=G.wpn.some(w=>w.k===q.h+q.b+(q.j?'a':'b'));if(mate)ds+=` · 갈래 통달: 피해 +25%`;else if(!q.j)ds+=` · Lv 3에 「${WP[q.h+q.b+'b'].n}」 열림`}}}
  else if(o.t==='p'){const S2=PS[o.k];ic=S2.k;nm=S2.n;{const wk=WK.find(k=>WP[k].p===o.k),hw=G.wpn.find(w=>w.k===wk);ds=S2.d+(wk?` · 짝 기술 「${WP[wk].n}」 ${hw?`✓ 보유 (Lv ${hw.lv}/8)`:'✗ 없음'}`:'')}lvTxt=o.n?'<span class="new">새 비급</span>':`Lv ${G.pas[o.k]} → ${Math.min(5,G.pas[o.k]+st2)}`}
  else if(o.t==='u'){const c=uqCard(o);ic=c.ic;nm=c.nm;ds=c.ds;lvTxt=`<span class="new">${c.lvTxt}</span>`}
  else if(o.t==='gold'){ic='金';nm='금화 꾸러미';ds='금화 +30'}else{ic='米';nm='주먹밥';ds='체력 30 회복'}
  const ec=o.t==='u'?HU[G.hk].col:o.t==='w'?({fire:'#ff7a3a',water:'#4ab8ff',thunder:'#ffe04a',frost:'#9ae8ff',wind:'#6ae0a0',blood:'#e0304a',mark:'#d06aff',phys:'#e8e0d0'}[ELEM[o.k]]||'#e8d0a0'):o.t==='p'?'#d9a441':'#a0c070',tl={u:'고유 기술',w:(WP[o.k]&&WP[o.k].br?WP[o.k].br+' · ':'')+(o.n?'새 기술':'강화'),p:o.n?'새 비급':'비급 강화',gold:'보급',heal:'보급'}[o.t];
  return`<button class="ch" data-t="${o.t}" style="--ec:${ec}" data-i="${i}"><em class="tl">${tl}</em><kbd class="kn">${i+1}</kbd><span class="ico">${ic}</span><span><b>${esc(nm)}</b> <span class="mute">${lvTxt}</span><br><span class="mute">${esc(ds)}</span></span></button>`}).join('');
 $('lB').innerHTML=`<button id="lRe" ${G.rerolls?'':'disabled'}>새로 고침 ${G.rerolls}</button><button id="lSk" ${G.skips?'':'disabled'}>건너뛰기 ${G.skips}</button><button id="lBa" ${G.bans?'':'disabled'}>봉인 ${G.bans}</button>`;
 let banMode=false;
 $('lC').onclick=e=>{const b=e.target.closest('.ch');if(!b)return;const o=pool[+b.dataset.i];if(banMode){if(o.k)G.banish.add(o.t==='u'?'u'+o.k:o.k);G.bans--;sfx('click');levelUp2();return}choose(o)};
 $('lRe').onclick=()=>{G.rerolls--;levelUp2()};$('lSk').onclick=()=>{G.skips--;G.pendLv--;G.gold+=5;closeL()};$('lBa').onclick=()=>{banMode=true;$('lS').textContent='봉인할 선택지를 고르세요. 이번 판에서 다시 나오지 않습니다.'};
 $('ovL').classList.add('on')}
function levelUp2(){levelUp()}
addEventListener('keydown',e=>{if(!$('ovL').classList.contains('on'))return;const n=+(/^(Digit|Numpad)[1-4]$/.test(e.code||'')?e.code.slice(-1):e.key);if(n>=1&&n<=4){const b=document.querySelectorAll('#lC .ch')[n-1];if(b){e.preventDefault();b.click()}}});
function choose(o){sfx('click');if(o.t==='w'){const w=G.wpn.find(x=>x.k===o.k);if(w)w.lv=Math.min(8,w.lv+lvStep());else addWeapon(o.k)}else if(o.t==='p'){G.pas[o.k]=G.pas[o.k]?Math.min(5,G.pas[o.k]+lvStep()):1;pasApply()}else if(o.t==='u'){G.us[o.k].lv=Math.min(5,G.us[o.k].lv+lvStep())}else if(o.t==='gold')G.gold+=30;else heal(30);
 if(P.p_lvheal)heal(P.maxhp*.2);if(R()<.18)bark('lv');G.pendLv--;pairEvolve();hudSlots();closeL()}
function closeL(){if(G.pendLv>0){levelUp();return}$('ovL').classList.remove('on');G.paused=false;G.last=performance.now()}
function openChest(big){G.paused=true;sfx('chest');const got=[];let n=big?3:1;const r=R()*(P.luck+(G.arc==='luck'?.5:0));if(r>1.25)n+=2;else if(r>.95)n+=1;if(G.arc==='hundred')n+=1;if(P.s3_baekgwi&&!big)n+=1;
 for(let i=0;i<n;i++){
  // 융합 우선
  const ev=G.wpn.filter(w=>w.evo&&!w.fz);let done=false;
  for(const f of FUSE){const a=ev.find(w=>w.k===f[0]),b=ev.find(w=>w.k===f[1]);if(a&&b){G.wpn=G.wpn.filter(w=>w!==a&&w!==b);G.wpn.push({k:f[0],lv:8,evo:1,fz:[f[0],f[1]],hitMap:new Map()});got.push(['융합',`융합 오의 「${f[2]}」`,f[3]]);META.fus=META.fus||{};META.fus[f[2]]=1;sfx('evo');done=true;break}}
  if(done)continue;
  const can=G.wpn.find(w=>!w.evo&&!w.fz&&w.lv>=8&&G.pas[WP[w.k].p]);if(can){can.evo=1;got.push([wIco(can.k,46),`최종기 「${WP[can.k].ev}」 진화`,'기술이 완성됐다']);META.evos=META.evos||{};META.evos[can.k]=1;META.st.evo=(META.st.evo||0)+1;sfx('evo');bark('evo',1);continue}
  const opts=options().filter(o=>!o.n);if(opts.length){const o=pick(opts);if(o.t==='w'){{const ww=G.wpn.find(x=>x.k===o.k);if(ww)ww.lv++}got.push([wIco(o.k,46),WP[o.k].n+' 레벨 업',''])}else if(o.t==='u'){const U=UQ[G.hk][o.k];G.us[o.k].lv=Math.min(5,G.us[o.k].lv+1);got.push(['고유',U.n+' 레벨 업',''])}else{G.pas[o.k]++;pasApply();got.push([PS[o.k].k,PS[o.k].n+' 레벨 업',''])}}else{G.gold+=50;got.push(['金','금화 50',''])}}
 hudSlots();$('lT').textContent=big?'칠야귀의 보물':'보물 상자';$('lS').textContent='';$('lC').innerHTML=got.map(g=>`<div class="ch ${g[0]==='융합'||g[1].includes('진화')?'evo':''}" style="border:1px solid #5a3a34;border-radius:6px"><span class="ico">${g[0]}</span><span><b>${esc(g[1])}</b><br><span class="mute">${esc(g[2])}</span></span></div>`).join('');
 $('lB').innerHTML='<button class="red" id="lOk">계속 <kbd>Enter</kbd></button>';$('lOk').onclick=()=>{$('ovL').classList.remove('on');G.paused=false;G.last=performance.now();if(G.pendLv)levelUp()};$('lC').onclick=null;$('ovL').classList.add('on')}

/* ================= 판 종료·보상 ================= */
function rollGear(bonus){const x=R()*100-bonus;const rar=x<1.5?4:x<7?3:x<22?2:x<50?1:0;const c=pick(CAT.filter(it=>it.rar===rar));return{u:META.uid++,c:c.i,lv:0,ex:[]}}
function endRun(clear){if(G.over)return;G.over=true;tutHide();petEnd();G.paused=true;const st=G.st,M=META,dm=DIF[G.diff];
 const gold=Math.round((G.gold+(G.kw||G.kills)*.35+G.t*.4)*P.greed*dm.gold*((G.chal&&G.chal.gold)||1)*(clear?1.5:1));M.gold+=gold;
 M.st.kills+=G.kills;M.st.gold+=gold;M.st.best=Math.max(M.st.best,G.t);M.st.maxlv=Math.max(M.st.maxlv,G.lv);M.st.runs=(M.st.runs||0)+1;M.st.heal=(M.st.heal||0)+G.heal;M.st.time=(M.st.time||0)+G.t;if(st.endless)M.st.endless=Math.max(M.st.endless||0,G.t);
 const hm=M.hu[G.hk];const mx=Math.round((G.kw||G.kills)*.6+G.t*.8+(clear?300:0));hm.xp=(hm.xp||0)+mx;let lvup=0;while(hm.lv<50&&hm.xp>=hm.lv*400){hm.xp-=hm.lv*400;hm.lv++;lvup++}
 const first=clear&&!M.clr[st.id],dfirst=clear&&G.diff>0&&(M.clrD[st.id]||0)<G.diff+1;if(dfirst)G.stones+=G.diff*2;if(clear){M.clr[st.id]=1;M.clrD[st.id]=Math.max(M.clrD[st.id]||0,G.diff+1);if(G.diff>=2){M.st.nm=(M.st.nm||0)+1;M.nmclr=M.nmclr||{};M.nmclr[st.id]=1}if(G.chalId){M.chal=M.chal||{};if(!M.chal[G.chalId]){M.chal[G.chalId]=1;M.gold+=CHAL.find(c=>c[0]===G.chalId)[4]}}}
 M.stones+=G.stones;let ore=Math.round((G.kw||G.kills)/60+(clear?10:0)*(1+G.diff));M.ore+=ore;
 const gears=[];const bag=G.bag||[],ng=bag.length+Math.min(12,G.loot);for(let i=0;i<ng;i++){const g=bag[i]||rollGear(G.si*3+(G.diff>3?32:G.diff*10)+(P.luck-1)*20);if(bag[i])g.u=M.uid++;gears.push(gearTake(g));if(CAT[g.c].rar===4)M.st.leg=(M.st.leg||0)+1;M.seenG=M.seenG||{};M.seenG[g.c]=1}
 const locked=AK.filter(k=>!M.arcs.includes(k));let newArc=null;if(G.bossDone&&locked.length&&R()<.7){newArc=pick(locked);M.arcs.push(newArc)}
 const misH=misAward();checkAch();saveM();bgm(clear?'win':'lose');
 const rows=[['생존 시간',fmt(G.t)],['처치',G.kills],['최고 연격',G.maxCombo],['연계 반응',G.reacts],['레벨',G.lv],['금화',`+${gold}`],['옥강',`+${ore}`],['각성석',`+${G.stones}`],[HU[G.hk].n+' 숙련',`+${mx}${lvup?` (Lv ${hm.lv})`:''}`]];
 modal(clear?'정화 완료':'쓰러졌다',`${!clear&&G.hitBy?`<p class="by">마지막 일격 · <b>${esc(G.hitBy)}</b>${G.boss?` · 칠야귀 체력 ${Math.ceil(G.boss.hp/G.boss.mhp*100)}% 남음`:''}</p>`:''}<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 18px">${rows.map(r=>`<div class="row sb"><span class="mute">${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>
 ${dfirst?`<p class="by"><b style="color:${dm.col}">${dm.n} 첫 정화</b> · 각성석 +${G.diff*2}</p>`:''}${dmgHtml()}${gears.length?`<h3 class="serif" style="margin:14px 0 6px">획득 무구 ${gears.length}</h3>${gears.map(g=>gearLine(g)).join('')}`:''}${misH}${newArc?`<p style="margin-top:12px">비전 두루마리 「${ARC[newArc][0]}」을(를) 얻었다.</p>`:''}`,
 endBtns(clear,st,nx=>{const home=nx||(()=>{show('hub');hubTab('lobby')});if(first&&STORY[st.id])playScene(STORY[st.id].post,st.bg,home,st.boss);else home()}))}

/* ================= 장면 ================= */
let SQ=[],SI=0,SDone=null,SCB='red';
function playScene(lines,bgName,cb,bk){SCB=bk||SCB;SQ=lines;SI=0;SDone=cb;$('sBg').style.backgroundImage=`url(img/${bgName}.webp)`;show('scene',1);bgm('scene');showLine();$('sVo').textContent=META.opt.voice?'음성 켬':'음성 끔'}
function showLine(){const[w,t]=SQ[SI];let nm='',im=null,vo='glassy',side='left';
 if(HU[w]){nm=HU[w].n;im=HU[w].img;vo=HU[w].vo;vox(w,'tiny')}else if(w==='chief'){nm='단주 시라누이';im='i_mask';vo='buttery';side='right'}else if(w==='boss'){const B=BOSS[SCB];nm=B.n;im=B.img;vo='rounded';side='right'}
 $('sWho').textContent=nm;$('sWho').style.display=nm?'block':'none';$('sTx').textContent=t;$('sJp').textContent=SQ[SI][2]||'';const pt=$('sPt');pt.style.opacity=im?1:0;if(im){pt.style.backgroundImage=`url(img/${im}.webp)`;pt.style.left=side==='left'?'4%':'auto';pt.style.right=side==='right'?'4%':'auto'}
 sfx('click');sayL()}
function sayL(){const w=SQ[SI][0];sayV(SQ[SI][2],w==='boss'?'b_'+SCB:w,6000)}
function nextLine(){SI++;if(SI>=SQ.length){$('scene').classList.remove('on');vStop();const c=SDone;SDone=null;c&&c()}else showLine()}
$('scene').addEventListener('click',e=>{if(e.target.id==='sSk'){SI=SQ.length-1;nextLine();return}if(e.target.id==='sVo'){META.opt.voice=!META.opt.voice;saveM();e.target.textContent=META.opt.voice?'음성 켬':'음성 끔';if(!META.opt.voice)vStop();else sayL();return}nextLine()});

/* ================= 화면 전환·모달 ================= */
function show(id,overlay){if(!overlay)document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));else $(id).classList.add('on')}
function modal(t,body,btns){$('mT').textContent=t;$('mB').innerHTML=body;$('mBtn').innerHTML='';btns.forEach(([l,f,c])=>{const b=document.createElement('button');b.textContent=l;if(c)b.className=c;b.onclick=()=>{sfx('click');f()};$('mBtn').append(b)});$('ovM').classList.add('on')}
function closeM(){$('ovM').classList.remove('on')}
function pause(){if(!G||G.over||$('ovL').classList.contains('on'))return;if(G.paused){closeM();G.paused=false;G.last=performance.now();return}G.paused=true;
 modal('일시정지',`<p class="mute">${esc(G.st.n)} · ${HU[G.hk].n} · ${DIF[G.diff].n}${G.arc?' · '+ARC[G.arc][0]:''}</p>
 <div class="row">${G.wpn.map(w=>{const f=w.fz?FUSE.find(x=>x[0]===w.fz[0]&&x[1]===w.fz[1]):null;return`<span class="ico" title="${esc(f?f[2]:WP[w.k].n)}">${f?FS(f):WP[w.k].k}</span>`}).join('')}</div>
 <p class="mute" style="margin-top:8px">공격 ×${P.might.toFixed(2)} · 범위 ×${P.area.toFixed(2)} · 재사용 ×${P.cooldown.toFixed(2)} · 투사체 +${P.amount} · 방어 ${P.armor} · 치명 ${(P.crit*100).toFixed(0)}% · 회복 ${P.regen.toFixed(1)}/초</p>${goalHtml()}${optHtml()}<details class="card" style="margin-top:10px" open><summary><b>단축키</b></summary>${keysHtml()}</details>`,
 [['포기하고 돌아가기',()=>{closeM();endRun(false)}],['계속',()=>{closeM();G.paused=false;G.last=performance.now()},'red']]);bindOpt()}
/* ================= y7: pixelfx 효과층 · 고유 기술(Q·E·오의·특성) · 고유 콤보 · 새 공용 무기 ================= */
// ---------- pixelfx 층 (도트 2배) ----------
const PX={list:[],fr:null,cv:null,cx:null,img:null};
const XPAL={spirit:['#0a1424','#173a5a','#2f86b0','#7ad8f0','#e8fbff'],petal:['#2a0a1a','#7a2a4a','#e0608e','#ffb0d0','#fff4f8'],metal:['#1a1820','#4a4858','#8a8aa0','#d0d4e0','#ffffff'],soul:['#1a0a24','#4a1a6a','#9a4ad0','#e0a0ff','#ffffff']};
function pfx(id,x,y,o={}){if(!window.PFX||!PFX.FX[id]||!G)return null;const cap=META.opt.lowfx?10:26;if(PX.list.length>=cap){const old=PX.list.shift();}
 const opt={x:x/2,y:y/2,flip:!!o.flip,angle:o.angle||0,seed:(R()*1e6)|0,light:o.light??.75};if(o.pal)opt.palette=XPAL[o.pal]||PFX.PAL[o.pal]||o.pal;if(o.opt)Object.assign(opt,o.opt);
 const f=PFX.createFx(PFX.FX[id],opt),it={f,sp:o.sp||1,life:o.life||(PFX.FX[id].meta&&PFX.FX[id].meta.loop&&!o.fol?4:0),fol:o.fol||null,t:0};PX.list.push(it);return it}
function pfxFace(a){// 방향 효과: 오른쪽 기준. 왼쪽이면 뒤집고 각도 보정
 const c=Math.cos(a);return c<0?{flip:true,angle:-(Math.PI-a)}:{flip:false,angle:a}}
function pxUpd(dt){for(const it of PX.list){it.t+=dt;if(it.t>20)it.f.stop();if(it.fol){const p=it.fol(it);if(p){it.f.options.x=p[0]/2;it.f.options.y=p[1]/2;if(p[2]!==undefined)it.f.options.angle=p[2]}else it.f.stop()}it.f.update(dt*it.sp);if(it.life&&it.t>it.life)it.f.stop()}PX.list=PX.list.filter(it=>!it.f.done())}
const PXP=new Map();
// 효과 그림은 서 있는 모양 그대로 두고 놓이는 자리만 기울기에 맞춘다
function pxDraw(camX,camY){if(TL>=1)return pxDraw0(camX,camY);const S=PX.list.map(it=>it.f.options.y);PX.list.forEach(it=>{const o=it.f.options;o.y=(o.y-22)*TL+22});cx.save();cx.transform(1,0,0,1/TL,0,0);try{pxDraw0(camX,camY*TL)}finally{PX.list.forEach((it,i)=>it.f.options.y=S[i]);cx.restore()}}
function pxDraw0(camX,camY){if(!PX.list.length||!window.PFX){PX.last=null;return}
 if(!(PX.last&&(PX.tk=(PX.tk||0)+1)%(QL>=2?3:2))){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const it of PX.list){const o=it.f.options,m=Math.max(150,(o.reach||0)*1.25+50);x0=Math.min(x0,o.x-m);x1=Math.max(x1,o.x+m);y0=Math.min(y0,o.y-m-30);y1=Math.max(y1,o.y+m*.8)}
  const vx=Math.floor(camX/2)-2,vy=Math.floor(camY/2)-2,vw=Math.ceil(VW/2)+4,vh=Math.ceil(VH/2)+4;x0=Math.max(vx,Math.floor(x0));y0=Math.max(vy,Math.floor(y0));x1=Math.min(vx+vw,Math.ceil(x1));y1=Math.min(vy+vh,Math.ceil(y1));
  if(x1<=x0||y1<=y0){PX.last=null;return}
  const w=Math.ceil((x1-x0)/128)*128,h=Math.ceil((y1-y0)/96)*96,k=w+'x'+h;let B=PXP.get(k);
  if(!B){if(PXP.size>14)PXP.delete(PXP.keys().next().value);const cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;const c2=cv2.getContext('2d');B={fr:PFX.createFrame(w,h),cv:cv2,cx:c2,img:c2.createImageData(w,h),w,h};PXP.set(k,B)}
  B.fr.ox=x0;B.fr.oy=y0;PFX.clearFrame(B.fr);for(const it of PX.list)it.f.draw(B.fr);PFX.composite(B.fr,B.img.data,null);B.cx.putImageData(B.img,0,0);PX.last=B;B.ox=x0;B.oy=y0}
 const B=PX.last;cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.filter='none';const sm=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=false;cx.drawImage(B.cv,B.ox*2,B.oy*2,B.w*2,B.h*2);cx.imageSmoothingEnabled=sm}

// ---------- 공통 도우미 ----------
const HFOOT=()=>G.py+(s3Ready(G.hk)?56:30);
const efoot=e=>e.scl?e.y+(e.fo||49)*e.scl:e.y+e.r;
function aoe(x,y,r,d,el,kb){let n=0;for(const e of near(x,y,r)){if(!e.boss){const ax=(e.x-x)/(r+(e.hw||e.r)),ay=(e.y-y)/(r*.72+(e.hh||e.r)/TL);if(ax*ax+ay*ay>1)continue}hit(e,d,el,0,kb||0);n++}return n}
function cone(a,r,half,d,el,kb){let n=0;for(const e of near(G.px,G.py,r)){if(inArc(e,G.px,G.py,a,half)){hit(e,d,el,0,kb||0);n++}}return n}
function segHit(x0,y0,x1,y1,w,d,el,kb,seen){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1;for(const e of near((x0+x1)/2,(y0+y1)/2,L/2+w)){if(seen&&seen.has(e))continue;const t=clamp(((e.x-x0)*dx+(e.y-y0)*dy)/(L*L),0,1),px=x0+dx*t,py=y0+dy*t;if(Math.hypot(e.x-px,e.y-py)<w+(e.r||16)){if(seen)seen.add(e);hit(e,d,el,0,kb||0)}}}
function uAim(){if(MAN())return aimA();const t=tgtN(G.px,G.py,360);return t?Math.atan2(t.y-G.py,t.x-G.px):Math.atan2(G.fy,G.fx)}
const snap8=a=>Math.round(a/(Math.PI/4))*(Math.PI/4);
function onScr(){const L=G.en.filter(e=>!e.dead&&onScreen(e));if(G.boss&&!G.boss.dead&&onScreen(G.boss))L.push(G.boss);return L}
function ruDash(a,dist,t,o={}){G.ud={vx:Math.cos(a)*dist/t,vy:Math.sin(a)*dist/t,t,hit:o.hit,end:o.end,seen:new Set(),lx:G.px,ly:G.py};G.inv=Math.max(G.inv,t+.15)}
function udmg(b,L){return b*(1+.32*(L-1))*P.might*(MAN()?1.15:1)*(G.uBoost||1)}
function ushake(v){G.shake=Math.max(G.shake,META.opt.shake?v:0)}
function soulPal(){return G.uc&&G.hk==='tsubaki'?'petal':'spirit'}

// ---------- 고유 기술 정의 ----------
// 각 검사: t=[특성 이름, 설명], q·e={n,d,cd,f(L,a)}, ult(D), c={w:짝 무기, s:'q'|'e', n, d}
const UQ={
 kaede:{t:['열기','적을 벨 때마다 열기가 쌓이고, 가득 차면 다음 고유 기술이 폭발한다'],
  q:{n:'불꽃 돌진',d:'앞으로 돌진하며 지나간 자리를 불태운다',cd:6,f(L,a){const d=udmg(30,L);pfx('melee/thrust',G.px,HFOOT()-30,{...pfxFace(a),pal:'fire',sp:1.2});sfx('dash');
   ruDash(a,170+L*12,.22,{hit:(x0,y0,x1,y1,seen)=>segHit(x0,y0,x1,y1,34,d,'fire',40,seen),end:()=>{for(let i=0;i<4;i++){const fx=G.px-Math.cos(a)*i*45,fy=G.py-Math.sin(a)*i*45;G.pools.push({x:fx,y:fy,r:36*P.area,t:2.2,tick:0,dmg:d*.2,el:'fire',c:'rgba(255,110,40,0)'});pfx('fire/spirit-flame',fx,fy+40,{life:2,sp:1.4,pal:'fire'})}pfx('impacts/hit-spark',G.px,G.py,{...pfxFace(a),pal:'fire',sp:1.2});if(L>=5){pfx('fire/fire-ring',G.px,HFOOT(),{sp:2.4,pal:'fire'});aoe(G.px,G.py,150*P.area,d,'fire',60)}}})}},
  e:{n:'홍련 고리',d:'몸 주위로 불의 고리를 터뜨려 태운다',cd:9,f(L,a){const d=udmg(26,L),R0=(L>=5?200:160)*P.area;const C=castPt(a);pfx('fire/fire-ring',C.x,C.y+40,{c:'#ff5a3c!',opt:{reach:Math.round(R0/2)}});G.dq.push({t:.16,f:()=>pfx('fire/fire-ring',C.x,C.y+40,{c:'#ff5a3c!',opt:{reach:Math.round(R0/3.4)}})});sfx('boom');
   for(let k=0;k<(L>=5?3:2);k++)G.dq.push({t:.18+k*.17,f:()=>{aoe(C.x,C.y,R0,d,'fire',30);ushake(5)}});
   if(G.uc){for(let i=0;i<3;i++){const ph=i*TAU/3;let hitT=0;pfx('fire/fire-tornado',G.px,G.py,{life:4.5,sp:1.3,pal:'fire',fol:it=>{const an=ph+it.t*2.2,x=G.px+Math.cos(an)*120,y=HFOOT()+Math.sin(an)*70;hitT-=1/60;if(hitT<=0){hitT=.3;aoe(x,y-30,46,d*.35,'fire',10)}return[x,y]}})}}}},
  ult(D){let tk=0;pfx('fire/fire-tornado',G.px,HFOOT(),{life:2.6,sp:1.5,pal:'fire',opt:{height:120},fol:it=>{tk-=1/60;if(tk<=0){tk=.25;aoe(G.px,G.py,230*P.area,D*.18,'fire',40)}return[G.px,HFOOT()]}});
   G.dq.push({t:2.4,f:()=>{pfx('explosions/big-explosion',G.px,HFOOT(),{sp:3.2,pal:'fire'});aoe(G.px,G.py,320*P.area,D,'fire',120);ushake(24);G.hs=.1;sfx('boom')}})},
  c:{w:'wind',s:'e',n:'불꽃 회오리 고리',d:'홍련 고리에 불 회오리 셋이 몸 주위를 돈다'}},
 ren:{t:['질풍 연격','연속으로 맞힐수록 기술이 빨라진다'],
  q:{n:'뇌광 도약',d:'노린 곳으로 뛰어올라 번개와 함께 내려찍는다',cd:6.5,f(L,a){const d=udmg(36,L),dist=Math.min(230,MAN()&&G.mouse?Math.hypot(G.aimX-G.px,G.aimY-G.py):200);sfx('dash');
   ruDash(a,dist,.28,{end:()=>{pfx('impacts/heavy-landing',G.px,HFOOT(),{pal:'volt',sp:1.4});pfx('lightning/thunderclap',G.px,HFOOT(),{sp:1.5});aoe(G.px,G.py,(L>=5?170:130)*P.area,d,'thunder',90);ushake(9);G.hs=Math.max(G.hs||0,.06);sfx('thunder')}})}},
  e:{n:'낙뢰',d:'가깝고 먼 적들에게 번개를 떨어뜨린다',cd:8,f(L,a){const d=udmg(32,L),n=3+Math.floor(L/2)+(L>=5?2:0),T=pickMix(n);
   T.forEach((e,i)=>G.dq.push({t:i*.08,f:()=>{if(e.dead)return;G.eff.push({k:'sky',x:e.x,y:efoot(e)-40,t:.34,T:.34,c:'#4aa8ff',z:300,wd:.8});G.eff.push({k:'ring',x:e.x,y:efoot(e),r:70*P.area,t:.4,T:.4,c:'#6fc0ff'});G.dq.push({t:.12,f:()=>{aoe(e.x,e.y,64*P.area,d,'thunder',20);sfx('thunder')}})}}));
   if(G.uc){let tk=.5;pfx('lightning/storm-cloud',G.px,G.py,{life:6,z:.85,c:'#4aa8ff',dy:-26,fol:it=>{tk-=1/60;if(tk<=0){tk=.7;const c=near(G.px,G.py,280).filter(o=>!o.dead);const e=tgtOf(c);if(e){G.eff.push({k:'bolt',x:G.px,y:G.py-(CLOUDY+30)/TL,x2:e.x,y2:e.y,t:.24,T:.24,c:'#4aa8ff',h:48});aoe(e.x,e.y,60,d*.6,'thunder',10);if(!e.boss)e.s.wet=3}}return[G.px,G.py]}})}}},
  ult(D){let ck=0;pfx('lightning/storm-cloud',G.px,G.py,{life:3,z:1.4,dy:-14,sp:1.4,fol:()=>{ck-=1/60;if(ck<=0){ck=.35;const c=near(G.px,G.py,300).filter(o=>!o.dead);const e=c[Math.floor(R()*c.length)];if(e){pfx('lightning/lightning-strike',e.x,efoot(e),{sp:2.6});hit(e,D*.12,'thunder',0,20)}}return[G.px,G.py]}});const T=onScr().slice(0,14);
   T.forEach((e,i)=>G.dq.push({t:.06*i,f:()=>{if(e.dead)return;pfx('lightning/lightning-strike',e.x,efoot(e),{sp:2.4});hit(e,D,'thunder',0,60);chain(e,2,D*.4)}}));ushake(18)},
  c:{w:'water',s:'e',n:'뇌우',d:'낙뢰 뒤 먹구름이 따라다니며 번개비를 뿌린다'}},
 shizuku:{t:['물방울','적을 맞히면 물방울이 떨어지고, 주우면 체력이 회복된다'],
  q:{n:'소용돌이',d:'적을 빨아들이는 소용돌이를 만들고 체력을 회복한다',cd:9,f(L,a){const d=udmg(11,L),C0=castPt(a),x=C0.x,y=C0.y,ice=!!G.uc,life=3+(L>=5?1.5:0);let tk=0;heal(3+L*1.5);sfx('water');
   pfx('water/whirlpool',x,y+20,{life,sp:1.2,pal:ice?'ice':undefined,opt:{},fol:it=>{tk-=1/60;for(const e of near(x,y,190*P.area)){if(e.boss)continue;const dx=x-e.x,dy=y-e.y,l=Math.hypot(dx,dy)||1;e.x+=dx/l*90/60;e.y+=dy/l*90/60}if(tk<=0){tk=.4;aoe(x,y,110*P.area,d,ice?'frost':'water',0)}if(it.t>=life-.1&&ice){for(const e of near(x,y,150))if(!e.boss)e.s.frz=1.6}return[x,y+20]}})}},
  e:{n:'물결 연참',d:'앞쪽으로 파도를 일으켜 베고 밀어낸다',cd:7,f(L,a){const d=udmg(34,L);const go=a2=>{pfx('water/wave-crash',G.px+Math.cos(a2)*60,HFOOT()+Math.sin(a2)*40,{...pfxFace(a2),c:'#2fd0b4'});cone(a2,190*P.area,.65,d,'water',90)};go(a);if(L>=5)G.dq.push({t:.2,f:()=>go(a+Math.PI)});sfx('water');ushake(5)}},
  ult(D){const pts=[];for(let i=0;i<6;i++){const an=i*TAU/6;pts.push([G.px+Math.cos(an)*150,G.py+Math.sin(an)*110])}onScr().slice(0,6).forEach(e=>pts.push([e.x,e.y]));
   pts.forEach((p,i)=>G.dq.push({t:i*.07,f:()=>{pfx('water/geyser',p[0],p[1]+30,{sp:2.4});aoe(p[0],p[1],90*P.area,D*.8,'water',80)}}));heal(25);ushake(16)},
  c:{w:'frost',s:'q',n:'얼음 소용돌이',d:'소용돌이가 얼음으로 바뀌고 끝날 때 적을 얼린다'}},
 akane:{t:['반격','맞은 직후 1.5초 동안 주는 피해가 2배가 된다'],
  q:{n:'방패 돌격',d:'방패를 앞세워 돌진하며 적을 밀쳐낸다',cd:6,f(L,a){const d=udmg(30,L);sfx('dash');ruDash(a,150+L*10,.24,{hit:(x0,y0,x1,y1,seen)=>segHit(x0,y0,x1,y1,44,d,'phys',150,seen),end:()=>{pfx('impacts/shield-block',G.px+Math.cos(a)*30,HFOOT()-20,{...pfxFace(a),sp:1.4});pfx('impacts/blunt-hit',G.px+Math.cos(a)*50,HFOOT(),{sp:1.4});if(L>=5)aoe(G.px+Math.cos(a)*60,G.py+Math.sin(a)*60,110*P.area,d,'phys',160);ushake(8);sfx('boom')}})}},
  e:{n:'철벽',d:'잠시 받는 피해가 크게 줄고, 맞으면 주변을 되받아친다',cd:12,f(L,a){G.wallT=2.5+L*.3;G.wallL=L;pfx('holy/divine-shield',G.px,HFOOT(),{al:.65,life:G.wallT,pal:'metal',opt:{radius:34},fol:()=>G.wallT>0?[G.px,HFOOT()]:null});sfx('click')}},
  ult(D){const a=snap8(uAim());pfx('melee/heavy-cleave',G.px,HFOOT(),{...pfxFace(a),sp:1.6});G.dq.push({t:.22,f:()=>{pfx('impacts/ground-slam',G.px+Math.cos(a)*80,HFOOT()+Math.sin(a)*50,{sp:2.2});pfx('nature/quake',G.px,HFOOT(),{sp:2});aoe(G.px,G.py,280*P.area,D,'phys',200);ushake(26);G.hs=.12;sfx('boom')}})},
  c:{w:'blade',s:'e',n:'반격 대참',d:'철벽 중에 맞으면 거대한 내려베기로 되받아친다'}},
 genzo:{t:['질풍','오래 달릴수록 다음 고유 기술이 넓고 강해진다'],
  q:{n:'질풍 미끄러지기',d:'미끄러지듯 파고들며 두 번 벤다',cd:5.5,f(L,a){const d=udmg(28,L);sfx('wind');ruDash(a,200+L*12,.26,{hit:(x0,y0,x1,y1,seen)=>segHit(x0,y0,x1,y1,38,d,'wind',30,seen),end:()=>{pfx('melee/double-slash',G.px,HFOOT()-10,{...pfxFace(a),sp:1.2,pal:'leaf'});cone(a,120*P.area,1,d*(L>=5?1.4:.8),'wind',40);sfx('slash')}})}},
  e:{n:'회오리',d:'앞으로 나아가며 적을 휘감는 회오리를 날린다',cd:8,f(L,a){const d=udmg(12,L);const one=a2=>{let x=G.px,y=G.py,tk=0,kt=0;const sp=170;pfx('nature/tornado',x,y,{c:'#ff8a3a',z:1.1,life:2.6,sp:1.2,fol:it=>{x+=Math.cos(a2)*sp/60;y+=Math.sin(a2)*sp/60;tk-=1/60;kt-=1/60;if(tk<=0){tk=.28;for(const e of near(x,y,70*P.area)){hit(e,d,'wind',0,0);if(!e.boss){e.x+=(x-e.x)*.3;e.y+=(y-e.y)*.3}}}
     if(G.uc&&kt<=0){kt=.45;for(let k=0;k<6;k++){const ka=k*TAU/6+it.t;proj({x,y,vx:Math.cos(ka)*480,vy:Math.sin(ka)*480,r:8,dmg:d*1.4,pierce:1,t:.7,el:'phys',kind:'kunai'})}}return[x,y+40]}})};one(a);if(L>=5){one(a+.45);one(a-.45)}sfx('wind')}},
  ult(D){pfx('melee/spin-slash',G.px,HFOOT()-10,{life:.9,pal:'leaf',fol:()=>[G.px,HFOOT()-10]});aoe(G.px,G.py,150*P.area,D*.6,'wind',80);for(let i=0;i<4;i++){const ph=i*TAU/4;let tk=0;pfx('nature/tornado',G.px,G.py,{life:3,sp:1.3,fol:it=>{const r=60+it.t*120,an=ph+it.t*2.5,x=G.px+Math.cos(an)*r,y=G.py+Math.sin(an)*r*.75;tk-=1/60;if(tk<=0){tk=.25;aoe(x,y,80,D*.15,'wind',30)}return[x,y+40]}})}ushake(14)},
  c:{w:'kunai',s:'e',n:'칼날 회오리',d:'회오리가 사방으로 쿠나이를 흩뿌린다'}},
 yuki:{t:['빙결 표식','서리에 세 번 맞은 적은 얼고, 언 적을 치면 깨지며 주변을 벤다'],
  q:{n:'빙결 결계',d:'발밑에서 얼음을 터뜨려 주변 적을 얼린다',cd:8,f(L,a){const d=udmg(22,L),R0=(L>=5?190:150)*P.area;const C=castPt(a);pfx('ice/frost-nova',C.x,C.y+40,{c:'#6f8fe0',opt:{reach:Math.round(R0/2)}});for(let i=0;i<6;i++)G.dq.push({t:.05,f:()=>pfx('ice/ice-shatter',C.x+Math.cos(i*TAU/6)*R0*.7,C.y+40+Math.sin(i*TAU/6)*R0*.6,{z:.75,c:'#6f8fe0'})});sfx('ice');G.dq.push({t:.22,f:()=>{for(const e of near(C.x,C.y,R0)){hit(e,d,'frost',0,20);if(!e.boss)e.s.frz=1+L*.2}ushake(6)}})}},
  e:{n:'얼음창',d:'적을 꿰뚫는 얼음창을 던진다',cd:6,f(L,a){const d=udmg(30,L),n=1+(L>=5?2:0)+(G.uc?1:0);for(let i=0;i<n;i++){const a2=a+(i-(n-1)/2)*.18,o={x:G.px,y:G.py,vx:Math.cos(a2)*560,vy:Math.sin(a2)*560,r:14,dmg:d,pierce:3+L,t:1.1,el:'frost',kind:'none'};if(G.uc){o.ret=.5;o.pierce=99}proj(o);pfx('ice/ice-lance',o.x,o.y,{c:'#9d90dc',z:1.35,fol:()=>o.t>0?[o.x,o.y,Math.atan2(o.vy,o.vx)]:null,sp:1})}sfx('ice')}},
  ult(D){let bk=0;pfx('ice/blizzard-vortex',G.px,HFOOT(),{life:3.5,sp:1.2,opt:{height:110},fol:()=>{bk-=1/60;if(bk<=0){bk=.4;aoe(G.px,G.py,210*P.area,D*.05,'frost',15)}return[G.px,HFOOT()]}});onScr().forEach(e=>{if(!e.boss)e.s.chill=4});
   onScr().slice(0,12).forEach((e,i)=>G.dq.push({t:.1+i*.09,f:()=>{if(e.dead)return;pfx('ice/icicle-fall',e.x,efoot(e),{sp:2});G.dq.push({t:.25,f:()=>{hit(e,D,'frost',0,30);if(!e.boss&&!e.dead)e.s.frz=2}})}}));ushake(14);sfx('ice')},
  c:{w:'moon',s:'e',n:'빙월창',d:'얼음창이 하나 늘고 날아갔다 되돌아온다'}},
 haru:{t:['고양이 부적사','고양이가 부적을 물고 달려가 적에게 붙인다'],
  q:{n:'치유 부적진',d:'부적진을 펼쳐 체력을 회복하고 주변 적을 친다',cd:10,f(L,a){const d=udmg(20,L);pfx('holy/heal-aoe',G.px,HFOOT(),{life:1.3,c:'#58d884',al:.85,fol:()=>[G.px,HFOOT()]});heal(10+L*4+(L>=5?15:0));const C=castPt(a);pfx('holy/smite',C.x,C.y+40,{sp:2});G.dq.push({t:.3,f:()=>aoe(C.x,C.y,170*P.area,d,'mark',40)});sfx('heal')}},
  e:{n:'부적 폭탄',d:'적을 쫓아가 터지는 부적을 여러 장 날린다',cd:7,f(L,a){const d=udmg(20,L),n=3+Math.floor(L/2)+(L>=5?2:0);for(let i=0;i<n;i++){const a2=a+(i-(n-1)/2)*.35;proj({x:G.px,y:G.py,vx:Math.cos(a2)*300,vy:Math.sin(a2)*300,r:10,dmg:d,pierce:0,t:3,el:'mark',kind:'tal',home:1,c:'#ff5040',sz:58,glow:'rgba(255,60,40,.7)',ex:55*P.area,pfx:'arcane/mana-burst'})}
   if(G.uc){onScr().slice(0,8).forEach((e,i)=>G.dq.push({t:.4+i*.1,f:()=>{if(e.dead)return;pfx('holy/smite',e.x,efoot(e),{sp:2.4,pal:'fire'});aoe(e.x,e.y,70,d*1.2,'fire',20)}}))}sfx('throw')}},
  ult(D){pfx('arcane/magic-circle-cast',G.px,HFOOT(),{life:1.6,fol:()=>[G.px,HFOOT()]});heal(30);G.dq.push({t:.5,f:()=>{onScr().slice(0,6).forEach((e,i)=>G.dq.push({t:i*.08,f:()=>{if(e.dead)return;pfx('holy/holy-pillar',e.x,efoot(e),{sp:2.2});aoe(e.x,e.y,90,D,'mark',40)}}));ushake(14)}})},
  c:{w:'lantern',s:'e',n:'등불 부적 폭우',d:'부적 폭탄 뒤 불붙은 부적이 적들 위로 쏟아진다'}},
 kage:{t:['은신','질주하면 2초간 모습을 감추고, 그동안 첫 공격은 큰 치명타가 된다'],
  q:{n:'연막 구르기',d:'연막을 터뜨리고 굴러 빠지며 모습을 감춘다',cd:7,f(L,a){pfx('explosions/smoke-bomb',G.px,HFOOT(),{sp:2.2,pal:'night'});for(const e of near(G.px,G.py,150))if(!e.boss){e.s.chill=2+L*.3}const b=Math.atan2(G.fy,G.fx);ruDash(b,130,.2);G.stealth=2+L*.3;sfx('dash');if(L>=5)aoe(G.px,G.py,140,udmg(26,L),'phys',60)}},
  e:{n:'그림자 도약',d:'적 뒤로 순간이동해 난도질한다',cd:6,f(L,a){const d=udmg(11,L),t=tgtN(G.px,G.py,340);if(!t){toast('대상 없음');G.us.e.cd=0;return}pfx('arcane/blink-out',G.px,HFOOT(),{sp:2,pal:'shadow'});
   const an=Math.atan2(t.y-G.py,t.x-G.px);G.px=t.x+Math.cos(an)*40;G.py=t.y+Math.sin(an)*40;G.inv=Math.max(G.inv,.4);pfx('arcane/blink-in',G.px,HFOOT(),{sp:2.2,pal:'shadow'});pfx('melee/dagger-flurry',G.px,HFOOT()-10,{...pfxFace(an+Math.PI),sp:.8,light:1.2});pfx('impacts/crit-hit',t.x,efoot(t)-10,{...pfxFace(an+Math.PI),sp:1,pal:'shadow',light:1.2});
   for(let k=0;k<5+(L>=5?3:0);k++)G.dq.push({t:.05+k*.055,f:()=>aoe(t.x,t.y,70,d,'phys',5)});
   if(G.uc){for(const e of near(t.x,t.y,160)){e.s.mark=5;}pfx('shadow/hex-sigil',t.x,efoot(t),{sp:2.2});G.dq.push({t:.8,f:()=>{boom(t.x,t.y,120*P.area,d*4);ushake(8)}})}sfx('slash')}},
  ult(D){for(let i=0;i<4;i++){const an=i*TAU/4+.4,tx=G.px+Math.cos(an)*120,ty=G.py+Math.sin(an)*90;let sk=0;pfx('shadow/shadow-tendrils',tx,ty+40,{sp:1.8,life:1.8,fol:()=>{sk-=1/60;if(sk<=0){sk=.3;for(const e of near(tx,ty,90)){hit(e,D*.06,'phys',0,0);if(!e.boss)e.s.chill=1}}return[tx,ty+40]}})}aoe(G.px,G.py,220*P.area,D*.5,'phys',40);
   onScr().slice(0,8).forEach((e,i)=>G.dq.push({t:.15+i*.09,f:()=>{if(e.dead)return;pfx('melee/dagger-flurry',e.x-20,efoot(e)-10,{sp:1.4,pal:'shadow'});hit(e,D,'phys',0,30)}}));G.stealth=2;ushake(12)},
  c:{w:'talisman',s:'e',n:'봉인 난도질',d:'그림자 도약 후 주변 적에 봉인을 새기고 터뜨린다'}},
 tsubaki:{t:['영혼 수집','처치한 적의 영혼이 모여 도깨비불이 늘어난다. 고양이가 영혼을 주워 온다'],
  q:{n:'도깨비불',d:'몸 주위를 도는 도깨비불을 띄운다',cd:10,f(L,a){const d=udmg(14,L),n=3+Math.floor(L/2)+Math.min(3,Math.floor((G.souls||0)/15)),life=6+(L>=5?3:0);for(let i=0;i<n;i++){const ph=i*TAU/n;let tk=0;
   pfx('fire/spirit-flame',G.px,G.py,{life,sp:1.3,pal:soulPal(),fol:it=>{const an=ph+it.t*2.4,x=G.px+Math.cos(an)*150,y=G.py+Math.sin(an)*105;tk-=1/60;if(tk<=0){tk=.35;aoe(x,y,34*P.area,d,'fire',10);if(G.uc&&R()<.2)G.pools.push({x,y,r:40,t:2,tick:0,dmg:d*.3,el:'phys',c:'rgba(255,160,200,.3)',petal:1})}return[x,y+30]}})}sfx('fire')}},
  e:{n:'등불 휘두르기',d:'등불을 휘둘러 앞쪽을 영혼불로 쓸어낸다',cd:6,f(L,a){const d=udmg(30,L);pfx('melee/whip-crack',G.px,HFOOT()-20,{...pfxFace(a),sp:1.2,pal:soulPal(),opt:{length:L>=5?100:80}});G.dq.push({t:.16,f:()=>{cone(a,(L>=5?220:170)*P.area,.55,d,'fire',60);for(const r of[70,130])pfx('impacts/hit-spark',G.px+Math.cos(a)*r,G.py+Math.sin(a)*r,{...pfxFace(a),pal:soulPal(),sp:1.2,light:1.2});ushake(4)}});sfx('slash')}},
  ult(D){pfx('shadow/dark-explosion',G.px,HFOOT(),{sp:2,pal:'spirit'});aoe(G.px,G.py,260*P.area,D,'fire',100);onScr().slice(0,10).forEach((e,i)=>G.dq.push({t:.2+i*.07,f:()=>{if(e.dead)return;pfx('spawn/soul-rise',e.x,efoot(e),{sp:2,pal:'spirit'});hit(e,D*.5,'fire')}}));G.souls=(G.souls||0)+10;ushake(14)},
  c:{w:'petal',s:'q',n:'벚꽃 도깨비불',d:'도깨비불이 벚꽃빛이 되어 꽃잎 장판을 남긴다'}}
};

// ---------- 시전 ----------
function uqInit(){if(!G)return;G.us={q:{lv:1,cd:1},e:{lv:1,cd:2}};G.uc=0;G.heat=0;G.rs=0;G.rsT=0;G.drops=[];G.souls=0;G.runC=0;G.stealth=0;G.wallT=0;G.cntT=0;G.catT=2;G.lhp=G.hp;G.flames=0;uqHud()}
function uCd(s){const U=UQ[G.hk][s],L=G.us[s].lv;return U.cd*(1-.06*(L-1))*P.cooldown*(G.hk==='ren'?1-Math.min(.35,(G.rs||0)/30*.35):1)}
function castU(s){if(!G||G.paused||G.over||!UQ[G.hk]||!G.us)return;const st=G.us[s];if(st.cd>0){const b=$('b'+s.toUpperCase());if(b){b.classList.remove('deny');void b.offsetWidth;b.classList.add('deny')}return}
 const U=UQ[G.hk][s];if(U._dash===undefined)U._dash=String(U.f).includes('ruDash')&&!U.n.includes('연막');const a=snap8(U._dash?faceAng():uAim());if(U._dash){G.fx=Math.cos(a);G.fy=Math.sin(a)}G.lastAim=a;st.cd=uCd(s);if(G.tut&&G.tut.u)G.tut.u[s]=1;setAct(s==='q'?'s1':'s2',.5,Math.cos(a)<0?-1:1);
 // 특성: 카에데 열기 / 이부키 질풍
 G.uBoost=1;if(G.hk==='kaede'&&G.heat>=100){G.uBoost=1.7;G.heat=0;G.dq.push({t:.15,f:()=>{pfx('explosions/big-explosion',G.px,HFOOT(),{sp:4,pal:'fire'});aoe(G.px,G.py,170*P.area,udmg(40,st.lv),'fire',80);ushake(10)}})}
 if(G.hk==='genzo'&&G.runC>.2){G.uBoost=1+G.runC*.8;P.area*=1+G.runC*.5;const ra=G.runC;G.dq.push({t:.4,f:()=>{P.area/=1+ra*.5}});G.runC=0}
 U.f(st.lv,a);G.uBoost=1;if(R()<.5)vox(G.hk,'skill');const b=$('b'+s.toUpperCase());if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}}

// ---------- 레벨 업 카드 ----------
function uqOptions(o){if(!G.us||!UQ[G.hk])return;for(const s of['q','e'])if(G.us[s].lv<5&&!G.banish.has('u'+s)){o.push({t:'u',k:s});o.push({t:'u',k:s})}}
function uqCard(o){const U=UQ[G.hk][o.k],L=G.us[o.k].lv;return{ic:kl(META.keys['u'+o.k]),nm:U.n,lvTxt:`고유 Lv ${L} → ${Math.min(5,L+lvStep())}`,ds:L+lvStep()>=5?'최대 강화: 형태가 바뀐다':`피해 +32%, 대기 -6%`}}

// ---------- 매 프레임 ----------
let uqHT=0;
function y7Upd(dt){if(!G)return;pxUpd(dt);petStep(dt);bwUpd(dt);if(G.ultDark>0)G.ultDark-=dt;if(G.uaft>0){G.uaft-=dt;if(R()<.25&&G.trail.length<5)G.trail.push({x:G.px+rr(-40,40),y:G.py+rr(-25,25),t:.4})}for(const q of G.trail)q.t-=dt;G.trail=G.trail.filter(q=>q.t>0);if(G.camZ>1)G.camZ=Math.max(1,G.camZ-dt*.35);if(!G.us||!UQ[G.hk])return;const U=UQ[G.hk];
 for(const s of['q','e'])G.us[s].cd-=dt;
 // 돌진
 if(G.ud){const d=G.ud,x0=G.px,y0=G.py;G.px+=d.vx*dt;G.py+=d.vy*dt;{const FO=s3Ready(G.hk)?56:28,q=pushOut(G.px,G.py+FO,14);G.px=q[0];G.py=q[1]-FO}if(d.hit)d.hit(x0,y0,G.px,G.py,d.seen);if(R()<.7)burst('smoke',G.px,G.py+40,1,40,.4,12,'rgba(200,200,210,.5)');d.t-=dt;if(d.t<=0){G.ud=null;if(d.end)d.end()}}
 // 자동 모드: 적이 가까우면 스스로 쓴다
 if(!G.ud){const t=nearest(G.px,G.py,300);if(t){for(const s of['q','e'])if(isAuto(s)&&G.us[s].cd<=0&&!(G.anim&&G.anim.t<G.anim.d)){castU(s);break}if(isAuto('u')&&G.ult>=ultNeed()&&near(G.px,G.py,260).length>=4)useUlt()}}
 // 특성
 const h=G.hk;
 if(h==='ren'){G.rsT-=dt;if(G.rsT<=0)G.rs=Math.max(0,G.rs-dt*12);for(const w of G.wpn){if(w.t!==undefined&&w.t>0)w.t-=dt*(G.rs/30)*.6}}
 if(h==='genzo'){if(hyp(G.mx,G.my)>0)G.runC=Math.min(1,G.runC+dt/3);}
 if(h==='akane'){G.wallT-=dt;G.cntT-=dt;if(G.hp<G.lhp-.5){G.cntT=1.5;if(G.wallT>0)akCounter()}}
 if(h==='kage'){if(G.dashT>0&&!G._kd){G.stealth=Math.max(G.stealth,2)}G._kd=G.dashT>0;G.stealth-=dt}
 if(h==='shizuku'){for(const d of G.drops){d.t-=dt;const dx=G.px-d.x,dy=G.py-d.y,l=Math.hypot(dx,dy);if(l<90*P.magnet){d.x+=dx/l*360*dt;d.y+=dy/l*360*dt}if(l<26){d.t=0;heal(2);G.ult=Math.min(ultNeed(),G.ult+.6);sfx('heal')}}G.drops=G.drops.filter(d=>d.t>0)}
 if(h==='haru'&&G.cat){G.catT-=dt;const c=G.cat;if(c.task){c.task.t-=dt;if(Math.hypot(c.x-c.task.x,c.y-c.task.y)<30||c.task.t<=0){const e=c.task.e;if(e&&!e.dead){pfx('arcane/mana-burst',e.x,efoot(e),{sp:2.6});aoe(e.x,e.y,70*P.area,udmg(18,G.us.e.lv),'mark',30)}c.task=null}}
  else if(G.catT<=0){G.catT=Math.max(1.4,3.2-G.us.e.lv*.3);const e=nearest(G.px,G.py,320);if(e)c.task={x:e.x,y:e.y+40,e,t:1.6}}}
 if(h==='tsubaki'&&G.cat){for(const so of (G.soulO||[])){so.t-=dt;const tx=G.cat.x,ty=G.cat.y-10,dx=tx-so.x,dy=ty-so.y,l=Math.hypot(dx,dy)||1;so.x+=dx/l*Math.min(l,300*dt);so.y+=dy/l*Math.min(l,300*dt);if(l<20){so.t=0;G.souls++;if(G.souls%10===0){heal(3)}}}G.soulO=(G.soulO||[]).filter(s=>s.t>0)}
 G.lhp=G.hp;
 G.dmgM=(h==='akane'&&G.cntT>0?2:1)*(h==='kage'&&G.stealth>0?(x3('kage')?3.5:2.5):1)*(G.hk==='genzo'?1:1);
 // 콤보 개방
 if(!G.uc&&U.c&&G.us[U.c.s].lv>=5&&G.wpn.some(w=>w.k===U.c.w||(w.fz&&w.fz.includes(U.c.w)))){G.uc=1;say(U.c.n+'!',U.c.d,null,3.2);sfx('lvl');pfx('ui/level-up',G.px,G.py,{})}
 uqHT-=dt;if(uqHT<=0){uqHT=.1;uqHudT()}}
function akCounter(){if(G._akc>G.t)return;G._akc=G.t+.5;const L=G.wallL||1,d=udmg(40,L)*(G.uc?2:1);pfx('impacts/parry',G.px,HFOOT()-20,{sp:1.5});if(G.uc){const a=snap8(uAim());pfx('melee/heavy-cleave',G.px,HFOOT(),{...pfxFace(a),sp:2});aoe(G.px,G.py,190*P.area,d,'phys',160);ushake(14)}else aoe(G.px,G.py,130*P.area,d,'phys',120);sfx('slash')}
// 맞혔을 때 / 처치했을 때 (y4의 hit·kill에서 부른다)
function uqOnHit(e,v,el){if(!G.us)return;const h=G.hk;
 if(h==='kaede')G.heat=Math.min(100,G.heat+(el==='fire'?1.2:.6));
 else if(h==='ren'){G.rs=Math.min(30,G.rs+.6);G.rsT=1.2}
 else if(h==='shizuku'){if(R()<.07&&G.drops.length<20)G.drops.push({x:e.x,y:e.y,t:8})}
 else if(h==='yuki'&&!e.boss){if(el==='frost'){e.ym=(e.ym||0)+1;if(e.ym>=3){e.ym=0;e.s.frz=1.4;pfx('status/frozen',e.x,efoot(e),{life:1.4,fol:()=>e.dead?null:[e.x,efoot(e)]})}}else if(e.s.frz&&!(e._sh>G.t)){e._sh=G.t+1;delete e.s.frz;pfx('ice/ice-shatter',e.x,efoot(e),{sp:2.4});G.dq.push({t:0,f:()=>aoe(e.x,e.y,80*P.area,udmg(18,G.us.q.lv),'phys',40)})}}
 else if(h==='kage'&&G.stealth>0){G.dq.push({t:.05,f:()=>{G.stealth=0}})}}
function uqOnKill(e){if(!G.us)return;if(G.hk==='tsubaki'&&(G.soulO||[]).length<40)(G.soulO=G.soulO||[]).push({x:e.x,y:e.y,t:6})}
function uqHurtMul(){return G.us&&G.hk==='akane'&&G.wallT>0?.3:1}
// 물방울·영혼 그리기 (월드 좌표)
function uqDrawW(){bwDraw();ultSlashDraw();if(!G.us)return;if(G.drops&&G.drops.length){cx.fillStyle='#7ad8ff';for(const d of G.drops){cx.globalAlpha=Math.min(1,d.t);cx.beginPath();cx.ellipse(d.x,d.y,5,7,0,0,TAU);cx.fill();cx.globalAlpha=1}}
 if(G.soulO&&G.soulO.length){cx.globalCompositeOperation='lighter';for(const s of G.soulO)cx.drawImage(glowSpr('rgba(120,220,255,.9)',32),s.x-9,s.y-9,18,18);cx.globalCompositeOperation='source-over'}}

// ---------- HUD (Q·E 버튼, 특성 막대) ----------
function uqHud(){const K=META.keys,U=G&&UQ[G.hk];for(const s of['q','e']){const b=$('b'+s.toUpperCase());if(!b)continue;b.style.display=U?'grid':'none';if(U)b.innerHTML=`<span>${U[s].n.replace(' ','<br>')}</span><kbd>${kl(K['u'+s])}</kbd>`;b.title=U?U[s].d:''}
 const t=$('hTr');if(t){t.style.display=U?'block':'none';if(U)t.querySelector('i').textContent=U.t[0]}autoMarks()}
function uqHudT(){const U=UQ[G.hk];for(const s of['q','e']){const b=$('b'+s.toUpperCase());if(!b)continue;const r=clamp(G.us[s].cd/uCd(s),0,1);b.style.setProperty('--c',r);b.classList.toggle('rd',r<=0)}
 const v={kaede:G.heat/100,ren:G.rs/30,shizuku:Math.min(1,G.drops.length/10),akane:G.wallT>0?1:Math.max(0,G.cntT/1.5),genzo:G.runC,yuki:G.us.q.cd<=0?1:1-clamp(G.us.q.cd/uCd('q'),0,1),haru:1-clamp(G.catT/3,0,1),kage:G.stealth>0?G.stealth/2:0,tsubaki:Math.min(1,(G.souls%10)/10)}[G.hk]||0;
 const t=$('hTr');if(t)t.querySelector('b').style.width=(v*100)+'%'}

// ---------- 새 공용 무기 8종 ----------
Object.assign(WP,{
 sickle:{n:'사슬낫',k:'사슬낫',d:'사슬낫을 휘둘러 베고 적을 끌어당긴다.',p:'life',ev:'혈사 쇄겸',cd:1.6,dmg:15},
 hammer:{n:'철퇴',k:'철퇴',d:'앞쪽 땅을 내려찍어 적을 기절시킨다.',p:'armorP',ev:'파산퇴',cd:2.4,dmg:38},
 bow:{n:'활',k:'활',d:'적을 꿰뚫는 화살을 쏜다.',p:'feather',ev:'천궁 연사',cd:.9,dmg:15},
 poison:{n:'독안개',k:'독안개',d:'적이 모인 곳에 독안개를 피운다.',p:'incense',ev:'만독 안개',cd:3,dmg:7},
 crow:{n:'까마귀',k:'까마귀',d:'까마귀가 날아가 적을 쪼고 돌아온다.',p:'shadow',ev:'까마귀 떼',cd:1.8,dmg:13},
 bell:{n:'범종',k:'범종',d:'종소리 충격파가 주변 적을 밀어낸다.',p:'drum',ev:'백팔 번뇌종',cd:2.8,dmg:28},
 fan:{n:'부채',k:'부채',d:'부채질로 앞쪽 적을 멀리 날려 보낸다.',p:'mirror',ev:'천구 대선풍',cd:1.9,dmg:20},
 umbrella:{n:'우산검',k:'우산검',d:'우산으로 막아 내고 그대로 찌른다.',p:'pin',ev:'백화 우산진',cd:1.5,dmg:22}});
WK.push('sickle','hammer','bow','poison','crow','bell','fan','umbrella');
Object.assign(SNW,{sickle:'사슬낫',hammer:'철퇴',bow:'활',poison:'독안개',crow:'까마귀',bell:'범종',fan:'부채',umbrella:'우산검'});
Object.assign(ELEM,{sickle:'blood',hammer:'phys',bow:'phys',poison:'blood',crow:'phys',bell:'thunder',fan:'wind',umbrella:'water'});
const NWACT={sickle:'slash',hammer:'overhead',bow:'throw',poison:'cast',crow:'cast',bell:'cast',fan:'slash',umbrella:'thrust'};
const NEWW={
 sickle(S,fa){const a=snap8(fa),ox=G.px+Math.cos(a)*170,oy=G.py+Math.sin(a)*130;pfx('melee/scythe-reap',ox,oy+30,{...pfxFace(a),sp:1.6,pal:S.ev?'blood':undefined});G.eff.push({k:'arc',x:G.px,y:G.py,a,r:280*S.area,h:.95,t:.26,T:.26,c1:'#e8d0ff',c2:S.ev?'#c0102a':'#6a3aa0'});G.dq.push({t:.1,f:()=>{for(const e of near(G.px,G.py,290*S.area)){let da=Math.atan2(e.y-G.py,e.x-G.px)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.95){hit(e,S.dmg,'blood');if(!e.boss){e.x+=(G.px-e.x)*.35;e.y+=(G.py-e.y)*.35}}}sfx('chain')}})},
 hammer(S,fa){const a=snap8(fa),C=castPt(a,240,150),x=C.x,y=C.y;pfx('melee/hammer-smash',x,y+40,{...pfxFace(a),sp:1.5});G.dq.push({t:.1,f:()=>{G.eff.push({k:'slam',x,y,r:(S.ev?145:110)*S.area,t:.35,T:.35});for(const e of near(x,y,(S.ev?145:110)*S.area)){hit(e,S.dmg,'phys',0,60);if(!e.boss)e.s.frz=.5}ushake(6);sfx('heavy')}})},
 bow(S,fa){const t=nearest(G.px,G.py,500),a0=t?Math.atan2(t.y-G.py,t.x-G.px):fa,n=S.n+(S.ev?2:0);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.1,o={x:G.px,y:G.py-10,vx:Math.cos(a)*700*S.ps,vy:Math.sin(a)*700*S.ps,r:8,dmg:S.dmg,pierce:2+Math.floor(S.n/2),t:.9,el:'phys',kind:'none'};proj(o);pfx('projectiles/arrow',o.x,o.y,{fol:()=>o.t>0?[o.x,o.y,Math.atan2(o.vy,o.vx)]:null})}sfx('bow')},
 poison(S,fa){sfx('hiss');const pk=pickMix(Math.min(S.n,4));for(let i=0;i<Math.min(S.n,4);i++){const e=pk[i]||{x:G.px+rr(-150,150),y:G.py+rr(-120,120)};const life=3*S.dur;G.pools.push({x:e.x,y:e.y,r:70*S.area,t:life,tick:0,dmg:S.dmg,el:'blood',c:'rgba(120,200,80,.12)'});pfx('nature/poison-cloud',e.x,e.y+30,{life,sp:1,pal:S.ev?'shadow':undefined,opt:{spread:.7}})}},
 crow(S,fa){const n=S.n+(S.ev?2:0);for(let i=0;i<n;i++){const a=R()*TAU,o={x:G.px,y:G.py-20,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:16,dmg:S.dmg,pierce:2,t:1.6,el:'phys',kind:'none',home:1,ret:1.1,rh:.3,bleed:.3};proj(o);pfx('critters/bird',o.x,o.y,{pal:'night',fol:()=>o.t>0?[o.x,o.y]:null,opt:{}})}sfx('caw')},
 bell(S,fa){const R0=(S.ev?200:150)*S.area;pfx('impacts/ground-slam',G.px,HFOOT(),{sp:2.6,pal:'gold',opt:{reach:Math.round(R0/2)},fol:()=>[G.px,HFOOT()]});G.dq.push({t:.08,f:()=>{aoe(G.px,G.py,R0,S.dmg,'thunder',110);sfx('gong')}})},
 fan(S,fa){const a=snap8(fa);pfx('melee/spear-sweep',G.px,HFOOT()-10,{...pfxFace(a),sp:1.6,pal:'leaf'});cone(a,180*S.area,.7,S.dmg,'wind',S.ev?260:180);sfx('fan')},
 umbrella(S,fa){const a=snap8(fa);G.wallT=Math.max(G.wallT||0,S.ev?.8:.45);pfx('impacts/parry',G.px,HFOOT()-20,{sp:1.8,pal:'petal'});pfx('melee/thrust',G.px,HFOOT()-25,{...pfxFace(a),sp:1.4,pal:'petal'});G.dq.push({t:.08,f:()=>cone(a,150*S.area,.35,S.dmg*(S.ev?1.5:1),'water',50)});sfx('parry')}};
// 새 무기 융합 2종 (공용 콤보)
FUSE.push(['sickle','crow','혈조 쇄겸','까마귀 떼가 사슬낫이 벤 적을 쫓아 피를 빤다'],['bell','fan','뇌명 선풍','종소리 바람이 번개를 실어 퍼진다']);
window.__PX=PX;

// ---------- 기술별 자동 시전 ----------
// 기본: 무기·Q·E는 전체 모드(R)를 따르고, 오의는 꺼짐. 기술마다 따로 켜고 끈 값은 META.opt.ak에 저장
function isAuto(id){const a=META.opt.ak||{};if(a[id]!==undefined)return !!a[id];return id==='u'?false:!MAN()}
function toggleAuto(id,nm){META.opt.ak=META.opt.ak||{};META.opt.ak[id]=!isAuto(id);saveM();toast((nm||'')+' 자동 '+(isAuto(id)?'켬':'끔'));sfx('click');autoMarks()}
function autoMarks(){if(!G)return;const set=(el,id)=>{if(el)el.classList.toggle('au',isAuto(id))};set($('bQ'),'q');set($('bE'),'e');set($('bUlt'),'u');
 document.querySelectorAll('#skb [data-sk]').forEach(b=>{const w=G.wpn[+b.dataset.sk];if(w&&!b.classList.contains('aura'))set(b,'w:'+w.k)})}
function skId(el){if(!G||!el)return null;if(el.id==='bQ')return['q',UQ[G.hk]&&UQ[G.hk].q.n];if(el.id==='bE')return['e',UQ[G.hk]&&UQ[G.hk].e.n];if(el.id==='bUlt')return['u','오의'];
 if(el.dataset&&el.dataset.sk!==undefined&&!el.classList.contains('aura')){const w=G.wpn[+el.dataset.sk];if(w)return['w:'+w.k,WP[w.k].n]}return null}
// 우클릭 또는 길게 누르기(0.5초)로 전환. 길게 누른 뒤의 클릭은 시전하지 않는다
let lpT=null,lpEat=0;
function autoBind(){const tgt=e=>e.target.closest('#bQ,#bE,#bUlt,#skb [data-sk]');
 document.addEventListener('contextmenu',e=>{const b=tgt(e);if(!b)return;e.preventDefault();const s=skId(b);if(s)toggleAuto(s[0],s[1])},true);
 document.addEventListener('pointerdown',e=>{const b=tgt(e);if(!b||e.pointerType==='mouse')return;clearTimeout(lpT);lpT=setTimeout(()=>{const s=skId(b);if(s){toggleAuto(s[0],s[1]);lpEat=performance.now()}},500)},true);
 const cancel=()=>clearTimeout(lpT);document.addEventListener('pointerup',cancel,true);document.addEventListener('pointercancel',cancel,true);
 document.addEventListener('click',e=>{if(performance.now()-lpEat<800&&tgt(e)){e.stopPropagation();e.preventDefault();lpEat=0}},true)}
autoBind();
// ---------- 시야(확대·축소) ----------
// 조절하는 동안 창을 비춰 게임 화면이 보이게
function peek(){const m=$('ovM');if(!m||!m.classList.contains('on')||!G)return;m.style.transition='opacity .15s';m.style.opacity=.22;clearTimeout(peek.t);peek.t=setTimeout(()=>m.style.opacity='',1100)}
function setTilt(d){peek();META.opt.tilt=clamp(Math.round(d),35,90);window.__tilt=META.opt.tilt;saveM();resize();const v=$('oTiltV');if(v)v.textContent=META.opt.tilt+'°'}
function setZoom(z){META.opt.zoom=clamp(Math.round(z*100)/100,.6,1.2);window.__zoom=META.opt.zoom;saveM();resize();const s=$('oZoom');if(s)s.value=META.opt.zoom}
addEventListener('wheel',e=>{if(!G||G.paused||!$('game').classList.contains('on'))return;if(e.target.closest&&e.target.closest('.ov,.card'))return;e.preventDefault();setZoom((META.opt.zoom||.9)*(e.deltaY>0?.95:1.05));toastZoom()},{passive:false});
let zT=0;function toastZoom(){const n=performance.now();if(n-zT<400)return;zT=n;toast('시야 '+Math.round(100/(META.opt.zoom||.9))+'%')}
// 두 손가락 벌리기·오므리기 (휴대폰)
const PIN={m:new Map(),d0:0,z0:1};
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;PIN.m.set(e.pointerId,[e.clientX,e.clientY]);if(PIN.m.size===2){const [a,b]=[...PIN.m.values()];PIN.d0=Math.hypot(a[0]-b[0],a[1]-b[1]);PIN.z0=META.opt.zoom||1}});
cv.addEventListener('pointermove',e=>{if(!PIN.m.has(e.pointerId))return;PIN.m.set(e.pointerId,[e.clientX,e.clientY]);if(PIN.m.size===2&&PIN.d0>40){const [a,b]=[...PIN.m.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);setZoom(PIN.z0*d/PIN.d0)}});
const pinEnd=e=>{PIN.m.delete(e.pointerId);if(PIN.m.size<2)PIN.d0=0};cv.addEventListener('pointerup',pinEnd);cv.addEventListener('pointercancel',pinEnd);

// ---------- 적 등장 순서 (약한 종류부터 하나씩) ----------
function stTypes(){if(!G._types){const set=new Set();G.st.w.forEach(l=>l.forEach(t=>set.add(t)));if(!G.st.endless||1)set.add('caster');if(G.si>=1||G.st.endless)set.add('charger');if(G.si>=2||G.st.endless)set.add('splitter');const pw=t=>EN[t].hp*EN[t].dmg;const all=Object.keys(EN).sort((a,b)=>pw(a)-pw(b));
  for(const t of all){if(set.size>=6)break;if(t!=='giant'&&t!=='wisp'&&!set.has(t))set.add(t)}G._types=[...set].sort((a,b)=>pw(a)-pw(b))}
 const n=Math.min(G._types.length,1+Math.floor(G.t/80));if(n!==G._tn){if(G._tn&&n>G._tn)msg('새 귀신 · '+EN[G._types[n-1]].n,1.6);G._tn=n}return G._types.slice(0,n)}

// ---------- 오의: 피해·연출 ----------
function ultDmg(m){let best=0;for(const w of G.wpn){const S=wst(w,w.fz?w.fz[0]:w.k);best=Math.max(best,S.dmg)}if(G.us)for(const s of['q','e'])best=Math.max(best,udmg(32,G.us[s].lv));return Math.max((90+G.lv*6)*P.might,best*25)*m}
function ultStart(h,D){G.ultDark=2.4;G.camZ=1.2;G.inv=Math.max(G.inv,2.6);ultExtra(h,D);const pal={fire:'fire',thunder:'volt',water:'water',blade:'metal',wind:'leaf',frost:'ice',talisman:'arcane',kunai:'shadow',lantern:'spirit'}[h.u]||'fire';
 pfx('melee/spin-slash',G.px,HFOOT()-10,{sp:1.1,pal,light:1.2,fol:()=>[G.px,HFOOT()-10]});
 for(let i=0;i<7;i++)G.dq.push({t:.12+i*.14,f:()=>{const c=near(G.px,G.py,340).filter(e=>!e.dead);const e=c[Math.floor(R()*c.length)];if(!e)return;const a=Math.atan2(e.y-G.py,e.x-G.px);pfx(i%2?'impacts/crit-hit':'melee/double-slash',e.x,efoot(e)-10,{...pfxFace(a),pal,sp:1.4,light:1.2});hit(e,D*.15,null,0,40);G.hs=Math.max(G.hs||0,.045);G.shake=META.opt.shake?10:0;sfx('slash')}});
 G.dq.push({t:1.35,f:()=>{G.eff.push({k:'flash',t:.45,T:.45,c:'#ffffff'});pfx('explosions/implosion',G.px,G.py,{sp:1.6,light:1.3});
  aoe(G.px,G.py,300*P.area,D*.6,null,140);ultEnd(h)}})}
function ultDarkW(camX,camY){if(!G||!(G.ultDark>0||G.cine>0))return;const a=G.cine>0?.6:Math.min(.5,G.ultDark*.4);cx.fillStyle=`rgba(4,2,8,${a})`;cx.fillRect(camX-40,camY-40,VW+80,VH+80)}

// ---------- 보스 새 패턴 ----------
const BNEW={
 cleave(b,ux,uy){const a=Math.atan2(uy,ux),Rr=b.r+135;G.eff.push({k:'cone',b,a,r:Rr,t:.6,T:.6});sfx('warn');b.state='swing';b.tt=.6;G.dq.push({t:.6,f:()=>{if(b.dead||G.over)return;if(b.state==='swing')b.state='chase';pfx('melee/heavy-cleave',b.x,b.y,{...pfxFace(a),sp:1.5,pal:'blood'});sfx('heavy');G.shake=META.opt.shake?14:0;const x=G.px-b.x,y=G.py-b.y;let da=Math.atan2(y,x)-a;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(hyp(x,y)<Rr&&da<.95){G.hitBy=b.n;hurt(b.dmg*1.15)}}})},
 slam(b){for(let i=0;i<3;i++)G.dq.push({t:i*.55,f:()=>{if(b.dead)return;G.bw.push({x:G.px,y:G.py,r:110,t:.9,T:.9,dmg:b.dmg*1.3,c:b.c})}});growl(60,.5,.35)},
 barrage(b,ux,uy){const a0=Math.atan2(uy,ux);bTell(b,.5);for(let w=0;w<4;w++)G.dq.push({t:.5+w*.34,f:()=>{if(b.dead)return;const a1=Math.atan2(G.py-b.y,G.px-b.x);for(let i=0;i<9;i++){ebShot(b.x,b.y,a1+(i-4)*.21,205,9,4.6,b.dmg*.6,b.c)}sfx('throw')}})},
 leap(b){b.state='leap';b.lt=0;b.l0=[b.x,b.y];b.l1=[G.px,G.py];G.bw.push({x:G.px,y:G.py,r:140,t:.95,T:.95,dmg:0,c:b.c,vis:1});growl(50,.5,.45)}};
function bossLeap(b,dt){b.lt+=dt;const k=Math.min(1,b.lt/.95),e=k*k*(3-2*k);b.x=b.l0[0]+(b.l1[0]-b.l0[0])*e;b.y=b.l0[1]+(b.l1[1]-b.l0[1])*e-Math.sin(k*Math.PI)*120;
 if(k>=1){b.state='chase';pfx('impacts/ground-slam',b.x,b.y+b.r,{sp:2.2});if(hyp(G.px-b.x,G.py-b.y)<140)hurt(b.dmg*1.5);for(let i=0;i<12;i++){ebShot(b.x,b.y,i/12*TAU,170,9,4,b.dmg*.5,b.c)}G.shake=META.opt.shake?16:0;sfx('boom')}}
function bwUpd(dt){if(!G.bw)G.bw=[];for(const w of G.bw){w.t-=dt;if(w.t<=0&&!w.done){w.done=1;if(w.dmg){pfx('explosions/implosion',w.x,w.y,{sp:2.4,pal:'blood'});if(hyp(G.px-w.x,G.py-w.y)<w.r)hurt(w.dmg);sfx('boom')}}}G.bw=G.bw.filter(w=>w.t>-.1)}
function bwDraw(){if(!G.bw||!G.bw.length)return;for(const w of G.bw){if(w.t<0)continue;const k=1-w.t/w.T;cx.save();cx.globalAlpha=.25+k*.35;cx.fillStyle='rgba(220,30,40,.35)';cx.beginPath();cx.ellipse(w.x,w.y+30,w.r*k,w.r*k*.6,0,0,TAU);cx.fill();cx.globalAlpha=.9;cx.strokeStyle='#ff3a3a';cx.lineWidth=3;cx.beginPath();cx.ellipse(w.x,w.y+30,w.r,w.r*.6,0,0,TAU);cx.stroke();cx.restore()}}

// ---------- 펫 ----------
const PETM={"fox":{"W":136,"H":112,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":3.3333332538604736},"run":{"row":5,"F":8,"loop":true,"dur":0.5416666865348816},"atk":{"row":10,"F":6,"loop":false,"dur":1.3333333730697632}},"dirs":[0,7,6,5,4],"fy":71},"koma":{"W":128,"H":112,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":3.3333332538604736},"run":{"row":5,"F":8,"loop":true,"dur":0.5416666865348816},"atk":{"row":10,"F":6,"loop":false,"dur":1.1666666269302368}},"dirs":[0,7,6,5,4],"fy":72},"wolf":{"W":140,"H":116,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":3.3333332538604736},"run":{"row":5,"F":8,"loop":true,"dur":0.5416666865348816},"atk":{"row":10,"F":6,"loop":false,"dur":1.3333333730697632}},"dirs":[0,7,6,5,4],"fy":74},"stag":{"W":140,"H":150,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":3.3333332538604736},"run":{"row":5,"F":8,"loop":true,"dur":0.5},"atk":{"row":10,"F":6,"loop":false,"dur":0.7916666865348816}},"dirs":[0,7,6,5,4],"fy":100},"toad":{"W":112,"H":92,"anims":{"idle":{"row":0,"F":8,"loop":true,"dur":2.5},"run":{"row":5,"F":8,"loop":true,"dur":0.875},"atk":{"row":10,"F":6,"loop":false,"dur":0.75}},"dirs":[0,7,6,5,4],"fy":55}};
const PETS={
 fox:{n:'백호 여우',d:'푸른 여우불을 쏘아 적을 태운다',price:300,c:'#7ad8ff'},
 koma:{n:'고마이누',d:'주기적으로 보호막을 펼쳐 피해를 막는다',price:500,c:'#c8a040'},
 wolf:{n:'산신 늑대',d:'적에게 달려들어 물고 기절시킨다',price:500,c:'#7af0ff'},
 stag:{n:'신록 사슴',d:'계속 체력을 회복시키고 가끔 크게 치유한다',price:600,c:'#ffe08a'},
 toad:{n:'금두꺼비',d:'금화를 더 얻고 구슬을 끌어오며 가끔 주먹밥·금화를 물어 온다',price:400,c:'#ffd24a'}};
function petM(){const pm=META.pet=META.pet||{own:{},sel:null,xp:{}};const MAP={crane:'toad',tanuki:'toad',hotaru:'stag'};for(const o in MAP){if(pm.own[o]){if(pm.own[MAP[o]])META.gold+=300;pm.own[MAP[o]]=1;pm.xp[MAP[o]]=Math.max(pm.xp[MAP[o]]||0,pm.xp[o]||0);delete pm.own[o];delete pm.xp[o]}if(pm.sel===o)pm.sel=MAP[o]}return pm}
function petLv(k){const x=(petM().xp[k]||0);return Math.min(10,1+Math.floor(Math.sqrt(x/40)))}
function petInit(){const pm=petM(),k=pm.sel;if(!k||!pm.own[k]){G.pet=null;return}const L=petLv(k);G.pet={k,L,x:G.px+40,y:G.py+50,a:0,run:0,ph:0,cd:1.5,sh:0};
 if(k==='toad'){for(const o of[P,P.base])if(o){o.magnet*=1.25+.04*L;o.greed=(o.greed||1)*(1.15+.03*L)}}}
function petStep(dt){const p=G.pet;if(!p)return;const side=(G.face||1)>0?1:-1,tx=G.px+side*95*(G.cat?1:-1),ty=G.py+78;
 const dx=(p.task?p.task.x:tx)-p.x,dy=(p.task?p.task.y:ty)-p.y,d=Math.hypot(dx,dy);if(d>320&&!p.task){p.x=tx;p.y=ty}const want=d>14,sp=p.task?360:Math.min(d*4,165*(P.speed||1)*(G.dashT>0?3.2:1.1));
 if(want){p.x+=dx/d*sp*dt;p.y+=dy/d*sp*dt;p.a=Math.atan2(dy,dx)}else if(G.fx!==undefined)p.a=Math.atan2(G.fy,G.fx);p.run+=((want?1:0)-p.run)*.25;p.ph+=dt;p.cd-=dt;const L=p.L;
 if(p.k==='fox'&&p.cd<=0){const e=nearest(p.x,p.y,360);if(e){p.cd=Math.max(.7,1.6-L*.08);p.atkT=.5;const a=Math.atan2(e.y-p.y,e.x-p.x),o={x:p.x,y:p.y-20,vx:Math.cos(a)*420,vy:Math.sin(a)*420,r:12,dmg:(10+L*4)*P.might,pierce:1+Math.floor(L/4),t:1.2,el:'fire',kind:'none',home:1};proj(o);pfx('fire/spirit-flame',o.x,o.y,{sp:2,pal:'spirit',fol:()=>o.t>0?[o.x,o.y+30]:null})}}
 if(p.k==='koma'&&p.cd<=0){p.cd=Math.max(7,14-L*.6);G.pshield=20+L*6;p.atkT=.5;pfx('holy/divine-shield',G.px,HFOOT(),{life:6,al:.5,pal:'earth',fol:()=>G.pshield>0?[G.px,HFOOT()]:null});sfx('click')}
 if(p.k==='wolf'){if(p.task){if(Math.hypot(p.x-p.task.x,p.y-p.task.y)<26||(p.task.t-=dt)<=0){const e=p.task.e;if(e&&!e.dead){hit(e,(18+L*6)*P.might,'phys',0,60);if(!e.boss)e.s.frz=.5+L*.04;pfx('impacts/hit-spark',e.x,efoot(e)-10,{pal:'ice',sp:1.4})}p.task=null;p.atkT=.5}}else if(p.cd<=0){const e=nearest(p.x,p.y,320);if(e){p.cd=Math.max(1.2,2.6-L*.12);p.task={x:e.x,y:e.y+30,e,t:1}}}}
 if(p.k==='toad'&&p.cd<=0){p.cd=Math.max(6,12-L*.5);for(const g of G.gm){if(Math.hypot(g.x-G.px,g.y-G.py)<420)g.pull=1}if(R()<.6)G.pk.push({k:R()<.5?'food':'coin',x:p.x,y:p.y,v:10+L*2});p.atkT=.6}
 if(p.k==='stag'){heal((.35+L*.1)*dt,1);if(p.cd<=0){p.cd=Math.max(6,11-L*.4);heal(4+L*1.5);G.slowT=0;pfx('holy/heal',G.px,HFOOT(),{sp:1.6});p.atkT=.6}}
 p.atkT=(p.atkT||0)-dt}
function petDraw(){const p=G.pet;if(!p)return;const M=PETM[p.k],im=img('p3_'+p.k);if(!im||!im.width)return;const at=p.atkT>0&&M.anims.atk;const an=at?'atk':p.run>.5?'run':'idle',A=M.anims[an],[d,fl]=s3Dir(p.a),fi=at?Math.min(A.F-1,Math.floor((1-p.atkT/.5)*A.F)):Math.floor(p.ph/A.dur*A.F)%A.F,s=.93*1.22,W=M.W,H=M.H;
 cx.fillStyle='rgba(0,0,0,.32)';cx.beginPath();cx.ellipse(p.x,p.y,W*.16,5,0,0,TAU);cx.fill();cx.save();cx.translate(p.x,p.y);if(fl)cx.scale(-1,1);cx.drawImage(im,fi*W,(A.row+d)*H,W,H,-W/2*s,-M.fy*s,W*s,H*s);cx.restore();
 if(p.k==='fox'||p.k==='wolf'||p.k==='stag'){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.18+.08*Math.sin(p.ph*4);cx.drawImage(glowSpr(PETS[p.k].c,32),p.x-34,p.y-70,68,68);cx.restore()}}
function petEnd(){const p=G&&G.pet;if(!p)return;const pm=petM();const before=petLv(p.k);pm.xp[p.k]=(pm.xp[p.k]||0)+Math.min(400,Math.round((G.kw||G.kills)/6+G.t/30));if(petLv(p.k)>before)toast(PETS[p.k].n+' Lv '+petLv(p.k))}
function shieldAbsorb(d){if(G.pshield>0){const a=Math.min(G.pshield,d);G.pshield-=a;d-=a}return d}
function panePet(){const pm=petM();$('hpane').innerHTML='<h3>펫</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">'+Object.entries(PETS).map(([k,p])=>{const own=pm.own[k],sel=pm.sel===k,L=petLv(k),x=pm.xp[k]||0,nx=40*L*L;
  return '<div class="card" style="'+(sel?'border-color:#d9a441':'')+'"><div class="row" style="flex-wrap:nowrap;gap:10px"><div style="width:96px;height:96px;flex:none;background:radial-gradient(circle,#2a2230,#120c10) ;border-radius:12px;overflow:hidden"><img src="img/pi_'+k+'.webp" style="width:100%;height:100%;object-fit:contain"></div><div><b>'+p.n+'</b> '+(own?'<span class="mute">Lv '+L+(L<10?' · '+x+'/'+nx:'')+'</span>':'')+'<br><span class="mute">'+p.d+'</span></div></div><div class="row" style="margin-top:8px">'+
  (own?'<button data-pet="'+k+'" '+(sel?'class="red"':'')+'>'+(sel?'함께하는 중':'데려가기')+'</button>':'<button data-petb="'+k+'" '+(META.gold<p.price?'disabled':'')+'>금화 '+p.price+'에 맞이하기</button>')+'</div></div>'}).join('')+'</div><p class="mute" style="margin-top:10px">판을 할수록 펫이 자란다 (최대 Lv 10)</p>';
 $('hpane').querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{const k=b.dataset.pet;pm.sel=pm.sel===k?null:k;saveM();sfx('click');panePet()});
 $('hpane').querySelectorAll('[data-petb]').forEach(b=>b.onclick=()=>{const k=b.dataset.petb,p=PETS[k];if(META.gold<p.price)return;META.gold-=p.price;pm.own[k]=1;pm.sel=k;saveM();sfx('coin');toast(p.n+' 합류!');$('hres').innerHTML='金 '+META.gold+' · 玉 '+META.ore+' · 石 '+META.stones;panePet()})}

// 각성기 추가 연출: 화면 가로지르는 참격선·충격파·속성 효과 원형 배치·잔상·마무리 대폭발
const UPFX={fire:['fire/fire-tornado','fire'],thunder:['lightning/lightning-strike','volt'],water:['water/geyser','water'],blade:['impacts/ground-slam','metal'],wind:['nature/tornado','leaf'],frost:['ice/frost-nova','ice'],talisman:['holy/holy-pillar','arcane'],kunai:['shadow/shadow-tendrils','shadow'],lantern:['fire/spirit-flame','spirit']};
function ultExtra(h,D){const U=UPFX[h.u]||UPFX.fire,col=h.col||'#ff5a3a';G.uslash=[];
 for(let i=0;i<4;i++)G.dq.push({t:.05+i*.16,f:()=>{const a=-.5+i*.9+R()*.3;G.uslash.push({a,t:.35,T:.35,c:col});G.shake=META.opt.shake?14:0;sfx('slash');for(const e of near(G.px,G.py,420)){const d=Math.abs((e.x-G.px)*Math.sin(a)-(e.y-G.py)*Math.cos(a));if(d<60)hit(e,D*.08,null,0,30)}}});
 for(let i=0;i<3;i++)G.dq.push({t:.2+i*.35,f:()=>{G.eff.push({k:'ring',x:G.px,y:G.py,r:120+i*70,t:.5,T:.5,c:col});G.eff.push({k:'ring',x:G.px,y:G.py,r:90+i*70,t:.4,T:.4,c:'#ffffff'})}});
 for(let i=0;i<6;i++)G.dq.push({t:.3+i*.09,f:()=>{const an=i/6*TAU,x=G.px+Math.cos(an)*170,y=G.py+Math.sin(an)*120;let tk=0;pfx(U[0],x,y+40,{sp:2.2,pal:U[1],light:1.2,life:1.8,fol:it=>{tk-=1/60;if(tk<=0){tk=.3;aoe(x,y,90*P.area,D*.05,null,20)}return[x,y+40]}});aoe(x,y,90*P.area,D*.1,null,40)}});
 G.uaft=1.4;
 G.dq.push({t:1.3,f:()=>{pfx('explosions/big-explosion',G.px,HFOOT(),{sp:3.4,pal:U[1],light:1.3});pfx('shadow/dark-explosion',G.px,HFOOT(),{sp:2.6,pal:U[1]});G.sm=.35;for(let i=0;i<4;i++)G.eff.push({k:'ring',x:G.px,y:G.py,r:160+i*90,t:.6+i*.1,T:.6+i*.1,c:i%2?'#ffffff':col})}})}
function ultSlashDraw(){if(!G||!G.uslash||!G.uslash.length)return;const L=Math.max(VW,VH);cx.save();cx.globalCompositeOperation='lighter';cx.lineCap='round';
 for(const q of G.uslash){q.t-=1/60;const k=Math.max(0,q.t/q.T),ca=Math.cos(q.a),sa=Math.sin(q.a),ext=L*(1.2-k*.4);
  for(const [w,c,al] of [[34*k+4,q.c,.35],[14*k+2,'#ffffff',.9]]){cx.globalAlpha=al*k;cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(G.px-ca*ext,G.py-sa*ext);cx.lineTo(G.px+ca*ext,G.py+sa*ext);cx.stroke()}}
 G.uslash=G.uslash.filter(q=>q.t>0);cx.restore()}

// 기술 발현 위치: 가까운 적(사거리 안)이 있으면 그 자리, 없으면 바라보는 쪽 앞
function castPt(a,rng,fw){const t=tgtN(G.px,G.py,rng||380);if(t&&Math.hypot(t.x-G.px,t.y-G.py)>60)return{x:t.x,y:t.y};const an=a!==undefined?a:Math.atan2(G.fy,G.fx),f=fw||170;return{x:G.px+Math.cos(an)*f,y:G.py+Math.sin(an)*f}}

// 원거리 기술 대상: 화면 안 적 중 가까운 쪽 반, 아무 곳 반 섞어서
function pickMix(n){if(TGT()!=='mix'){const L=onScr().filter(e=>Math.abs(e.x-G.px)<VW/2-30&&Math.abs(e.y-G.py)<VH/2-30);L.sort((p,q)=>tgtCmp(p,q,G.px,G.py));return L.slice(0,n)}const L=onScr().filter(e=>Math.abs(e.x-G.px)<VW/2-30&&Math.abs(e.y-G.py)<VH/2-30);L.sort((p,q)=>Math.hypot(p.x-G.px,p.y-G.py)-Math.hypot(q.x-G.px,q.y-G.py));const out=[];for(let i=0;i<n&&L.length;i++){const nr=Math.max(3,Math.ceil(L.length*.3)),j=R()<.5?Math.floor(R()*Math.min(nr,L.length)):Math.floor(R()*L.length);out.push(L.splice(j,1)[0])}return out}

// 화면에 보이는 캐릭터의 방향 (공격 동작 중이면 그 방향, 아니면 이동 방향)
function faceAng(){const an=G.anim;return(an&&an.t<an.d&&G.lastAim!==undefined)?G.lastAim:Math.atan2(G.fy,G.fx)}
/* ================= y8: 60막·삼현(상현·하현·삭망)·임무·두루마리 출진·위치 표시·타이틀 연출·검사 이야기 ================= */
// ---------- 60막 만들기 ----------
const TIERS=[{n:'상현',k:'上弦',hp:1,dm:1,c:'#e8d08a',boss:''},{n:'하현',k:'下弦',hp:2.6,dm:1.6,c:'#8ab8ff',boss:'하현 '},{n:'삭망',k:'朔望',hp:8.5,dm:3.2,c:'#ff5a6a',boss:'삭망 '}];
const PLACES=['등불 마을','대나무 숲','꽃등 거리','붉은 도리이','설산 사찰','만귀의 문','흑월성','안개 호수','버려진 신사','달빛 다리','불타는 성하마을','여우비 숲','지하 수로','해골 언덕','벚꽃 묘역','폐광 마을','얼음 폭포','피의 연못','천수각','황천 입구'];
const PDESC=['꺼진 등불 사이로 무언가 기어 다닌다.','바람 소리에 발소리가 묻힌다.','축제의 북소리 뒤에 웃음이 섞여 있다.','천 개의 도리이를 지나면 돌아올 수 없다.','눈 속에 얼어붙은 종소리.','수천 개의 얼굴이 문을 두드린다.','붉은 달 아래 성이 숨을 쉰다.','물안개 속에서 이름을 부르는 목소리.','신이 떠난 신사에 다른 것이 들어앉았다.','다리를 건너는 자는 그림자를 두고 간다.','꺼지지 않는 불이 사람을 부른다.','맑은 날에 비가 내리면 여우가 시집간다.','물길 아래로 끌려간 사람들.','뼈가 쌓여 언덕이 되었다.','벚꽃은 피를 먹고 핀다.','광산이 닫힌 날 광부들은 나오지 않았다.','폭포가 얼어붙은 채 울고 있다.','연못은 붉게 끓는다.','성의 꼭대기에서 무언가 내려다본다.','이승과 저승의 경계. 마지막 문.'];
const BGS=['b_village','b_bamboo','b_town','b_torii','b_snowman','b_temple','b_castle','b_lake','b_temple2','b_bamboo2','b_village2','b_sakura','b_pagoda','b_torii2'];
(function buildActs(){const base=ST.slice(0,7),endl=ST[ST.length-1],out=[];
 for(let t=0;t<3;t++)for(let i=0;i<20;i++){const n=t*20+i+1;if(n<=7){const s=base[n-1];Object.assign(s,{act:n,tier:0,hpM:1,dmM:1});out.push(s);continue}
  const b=base[i%7],bk=b.boss+'_'+n,B0=BOSS[b.boss];BOSS[bk]={...B0,n:(t?TIERS[t].boss:'재림 ')+B0.n,hp:BOSS.moon.hp,sp:B0.sp*(1+t*.08)};BOSSJ[bk]=BOSSJ[b.boss];
  const id='a'+n;PROPS[id]=PROPS[b.id];
  const T0=TR[b.mus];TR['m'+n]={...T0,seed:T0.seed+n*7,bpm:T0.bpm+((n*13)%23)-11,root:T0.root+((n*5)%7)-3,lead:['shami','koto','shaku'][n%3],dens:Math.min(.85,T0.dens+((n%4)-1.5)*.05)};
  out.push({...b,id,act:n,tier:t,n:`${n}막 · ${PLACES[i]}`,bg:BGS[(i+t*5)%BGS.length],mus:'m'+n,boss:bk,hpM:t?TIERS[t].hp*(1+i*.11):1+(i-6)*.11,dmM:t?TIERS[t].dm*(1+i*.05):1+(i-6)*.04,d:PDESC[i]})}
 endl.act=61;endl.tier=0;endl.hpM=1;endl.dmM=1;ST.length=0;ST.push(...out,endl)})();
const actName=s=>s.endless?s.n:`${TIERS[s.tier].n} ${s.n}`;

// ---------- 임무 (막마다 3개) ----------
const MT=[['kills',n=>150+n*25,v=>`귀신 ${v}마리 처치`],['combo',n=>50+n*4,v=>`연격 ${v} 달성`],['nohit',n=>45+Math.min(120,n*3),v=>`${v}초 동안 피격 없이 버티기`],['lv',n=>10+Math.floor(n/3),v=>`레벨 ${v} 달성`],['react',n=>25+n*3,v=>`연계 반응 ${v}회`],['bossfast',n=>Math.max(45,120-n),v=>`칠야귀를 ${v}초 안에 격파`],['ult',n=>2+Math.floor(n/20),v=>`오의 ${v}회 사용`]];
function missions(st){if(st.endless)return[];const n=st.act,L=[],used=new Set();let h=n*2654435761>>>0;while(L.length<3){h=(h*1103515245+12345)>>>0;const k=h%MT.length;if(used.has(k))continue;used.add(k);const m=MT[k],v=m[1](n);L.push({k:m[0],v,t:m[2](v),gold:120+n*25,st:1+Math.floor(n/12)})}return L}
function misSaved(id){META.mis=META.mis||{};return META.mis[id]||0}
function misInit(){G.mis=missions(G.st);G.misDone=G.mis.map(()=>0);G.lastHurt=0;G.ultN=0;G.bossT0=0;G.misOld=misSaved(G.st.id);misHud()}
function misVal(m){switch(m.k){case'kills':return G.kills;case'combo':return G.maxCombo;case'nohit':return Math.floor(G.t-(G.lastHurt||0));case'lv':return G.lv;case'react':return G.reacts;case'ult':return G.ultN;case'bossfast':return G.bossDone&&G.bossT1?Math.round(G.bossT1-G.bossT0):0}return 0}
function misOk(m){const v=misVal(m);return m.k==='bossfast'?(v>0&&v<=m.v):v>=m.v}
let misT=0;
function misUpd(dt){if(!G||!G.mis)return;if(G.boss&&!G.bossT0)G.bossT0=G.t;if(G.bossDone&&!G.bossT1)G.bossT1=G.t;
 misT-=dt;if(misT>0)return;misT=.5;G.mis.forEach((m,i)=>{if(!G.misDone[i]&&misOk(m)){G.misDone[i]=1;toast('임무 달성 · '+m.t);sfx('lvl')}});misHud();
}
function misHud(){let el=$('hMis');if(!el){el=document.createElement('div');el.id='hMis';el.className='hmis';const k=$('hKc');k&&k.parentNode.insertBefore(el,k.nextSibling)}if(!G||!G.mis||!G.mis.length){el.innerHTML='';return}
 el.innerHTML=G.mis.map((m,i)=>{const done=G.misDone[i]||(G.misOld>>i&1);return`<div class="${done?'ok':''}"><i>${done?'✓':'·'}</i>${esc(m.t)}${done||m.k==='bossfast'||m.k==='nohit'?'':` <b>${Math.min(misVal(m),m.v)}/${m.v}</b>`}</div>`}).join('')}
function misAward(){if(!G||!G.mis||!G.mis.length)return'';let bits=misSaved(G.st.id),gold=0,stn=0;const rows=[];G.mis.forEach((m,i)=>{const was=bits>>i&1,now=G.misDone[i];if(now&&!was){bits|=1<<i;gold+=m.gold;stn+=m.st}rows.push(`<div class="row sb"><span>${now||was?'✓':'✗'} ${esc(m.t)}</span><b class="mute">${now&&!was?`금화 +${m.gold} · 각성석 +${m.st}`:was?'이미 받음':''}</b></div>`)});
 META.mis[G.st.id]=bits;META.gold+=gold;META.stones+=stn;return`<h3 class="serif" style="margin:14px 0 6px">막 임무</h3>${rows.join('')}`}

// ---------- 정예·보스 위치 표시 ----------
function navDraw(){if(!G)return;casterDraw();footHp();const CX=G.px+(G.cox||0),CY=G.py+(G.coy||0),cz=Math.max(1,G.camZ||1),hw=VW/2/cz,hh=VH/2/cz,T=G.t,L=[];for(const e of G.en)if(e.elite&&!e.dead)L.push([e,'#ffcc33']);if(G.boss&&!G.boss.dead)L.push([G.boss,'#ff3a3a']);
 for(const [e,c] of L){const dx=e.x-CX,dy=e.y-CY;if(Math.abs(dx)<hw-20&&Math.abs(dy)<hh-20){const fy=e.boss?e.y+e.r*.9:e.y+(e.scl?(e.fo||49)*e.scl:e.r);cx.save();up(e.y);cx.globalAlpha=.55+.3*Math.sin(T*6);cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.ellipse(e.x,fy,(e.r||20)*1.5,(e.r||20)*.55,0,0,TAU);cx.stroke();cx.restore();continue}
  const k=Math.min((hw-46)/Math.abs(dx||1e-6),(hh-46)/Math.abs(dy||1e-6)),ax=CX+dx*k,ay=CY+dy*k,an=Math.atan2(dy*TL,dx);cx.save();up(ay);cx.translate(ax,ay);cx.rotate(an);cx.globalAlpha=.85+.15*Math.sin(T*8);cx.fillStyle=c;cx.strokeStyle='#120a0c';cx.lineWidth=3;
  cx.beginPath();cx.moveTo(22,0);cx.lineTo(-10,-14);cx.lineTo(-4,0);cx.lineTo(-10,14);cx.closePath();cx.stroke();cx.fill();cx.rotate(-an);cx.font='700 13px "Noto Sans KR"';cx.textAlign='center';cx.lineWidth=3;const tx=(e.boss?'칠야귀 ':'정예 ')+Math.round(Math.hypot(dx,dy)/10)+'m';cx.strokeText(tx,-Math.cos(an)*30,-Math.sin(an)*30+4);cx.fillText(tx,-Math.cos(an)*30,-Math.sin(an)*30+4);cx.restore()}}

// ---------- 시야 버튼 ----------
function zoomBtns(){if($('bZi'))return;const h=document.querySelector('#game .hud')||$('game');for(const [id,t,f] of [['bZi','＋',1.08],['bZo','－',.92]]){const b=document.createElement('button');b.id=id;b.className='zbtn';b.textContent=t;b.setAttribute('aria-label',id==='bZi'?'가까이':'멀리');b.onclick=()=>{setZoom((META.opt.zoom||.9)*f);toastZoom()};h.appendChild(b)}}

// ---------- 출진: 두루마리 ----------
function actOpen(i){const s=ST[i];if(!s)return false;if(s.endless)return!!META.clr.s1;return i===0||!!META.clr[ST[i-1].id]}
function tierOpen(t){return t===0||!!META.clr[ST[t*20-1].id]}
function actIntroSeen(id){META.intro=META.intro||{};return META.intro[id]}
function scrollHtml(){const S=META.sel;let cur=S.si||0;if(!actOpen(cur))cur=0;const tier=ST[cur].endless?(S.tier||0):ST[cur].tier;S.tier=tier;
 const list=ST.map((s,i)=>[s,i]).filter(([s,i])=>!s.endless&&s.tier===tier&&actOpen(i));const endl=ST[ST.length-1],eo=actOpen(ST.length-1);
 const tabs=TIERS.map((T,t)=>`<button class="tt ${t===tier?'on':''}" data-tier="${t}" ${tierOpen(t)?'':'disabled'} style="--tc:${T.c}"><b>${T.n}</b><i>${T.k}</i>${tierOpen(t)?'':'<em>封</em>'}</button>`).join('')+`<button class="tt" id="tutAgain" style="--tc:#c8c0b0"><b>수련장</b><i>修練</i></button><button class="tt ${ST[cur].endless?'on':''}" data-si="${ST.length-1}" ${eo?'':'disabled'} style="--tc:#3affd0"><b>끝없는 밤</b><i>無限</i>${eo?'':'<em>封</em>'}</button>`;
 const cards=(ST[cur].endless?[[endl,ST.length-1]]:list).map(([s,i])=>{const B=BOSS[s.boss],ms=missions(s),bits=misSaved(s.id),sel=i===cur;
  return`<div class="scl ${sel?'sel':''}" data-si="${i}" style="--bg:url(img/${s.bg}.webp);--tc:${TIERS[s.tier||0].c}"><div class="sp"></div><div class="rod l"></div><div class="rod r"></div>
   <div class="sct"><div class="ano">${s.endless?'∞':s.act}<small>${s.endless?'':'막'}</small></div><h4>${esc(s.endless?s.n:s.n.split(' · ')[1])}</h4><p class="mute">${esc(s.d||'')}</p>
   <div class="bossl"><div class="bimg" style="background-image:url(img/${B.img}.webp)"></div><div><b>${esc(B.n)}</b><small>승리: 칠야귀 격파 · 패배: 체력 0</small></div></div>
   ${ms.length?`<div class="mis">${ms.map((m,k)=>`<div class="${bits>>k&1?'ok':''}"><i>${bits>>k&1?'✓':'◇'}</i>${esc(m.t)}<span>금화 ${m.gold}</span></div>`).join('')}</div>`:''}
   ${META.clr[s.id]?'<span class="stamp">淨</span>':''}</div></div>`}).join('');
 return`<div class="scroll-wrap"><div class="tiers">${tabs}</div><div class="scrl" id="scrl">${cards}<div class="scl ghost"><div class="sct"><div class="ano">?</div><h4>다음 막</h4><p class="mute">이 막을 정화하면 다음 두루마리가 펼쳐진다.</p></div></div></div>
 <div class="scnav"><button id="scPrev" aria-label="이전 막">◀</button><span id="scInfo">${esc(actName(ST[cur]))}</span><button id="scNext" aria-label="다음 막">▶</button></div></div>`}
function paneGo(){paneGoOld();const g=$('hpane').querySelector('.grid');if(g)g.outerHTML=scrollHtml();const h3=$('hpane').querySelector('h3');
 const box=$('scrl');if(!box)return;const sel=box.querySelector('.scl.sel');if(sel)requestAnimationFrame(()=>box.scrollTo({left:sel.offsetLeft-box.clientWidth/2+sel.clientWidth/2,behavior:'instant'}));
 const S=META.sel;const go=d=>{const L=[...box.querySelectorAll('.scl[data-si]')].map(x=>+x.dataset.si);const k=L.indexOf(S.si);const nk=Math.max(0,Math.min(L.length-1,k+d));if(L[nk]!==undefined&&L[nk]!==S.si){S.si=L[nk];sfx('click');paneGo()}};
 $('scPrev').onclick=()=>go(-1);const ta=$('tutAgain');if(ta)ta.onclick=e=>{e.stopPropagation();sfx('click');tutStart()};$('scNext').onclick=()=>go(1);
 $('hpane').querySelectorAll('[data-tier]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=+b.dataset.tier;if(!tierOpen(t))return;const L=ST.map((s,i)=>[s,i]).filter(([s,i])=>!s.endless&&s.tier===t&&actOpen(i));S.si=L.length?L[L.length-1][1]:t*20;S.tier=t;sfx('click');paneGo()});
 // 새로 열린 막 소개
 const st=ST[S.si];if(!st.endless&&st.act>1&&!META.clr[st.id]&&!actIntroSeen(st.id))actIntro(st)}
function actIntro(st){META.intro[st.id]=1;saveM();const B=BOSS[st.boss],T=TIERS[st.tier];const o=document.createElement('div');o.className='aintro';o.style.setProperty('--bg',`url(img/${st.bg}.webp)`);o.style.setProperty('--tc',T.c);
 o.innerHTML=`<div class="ai-bg"></div><div class="ai-in"><small>${T.n} · ${T.k}</small><h2>${st.act}막</h2><h3>${esc(st.n.split(' · ')[1])}</h3><p>${esc(st.d)}</p><div class="ai-boss"><div class="bimg" style="background-image:url(img/${B.img}.webp)"></div><div><b>${esc(B.n)}</b><span>칠야귀 출현 · 9분</span><span>승리: 칠야귀 격파 / 패배: 체력 0</span></div></div><button class="red">두루마리를 받는다</button></div>`;
 document.body.appendChild(o);sfx('boss');o.querySelector('button').onclick=()=>{sfx('click');o.classList.add('out');setTimeout(()=>o.remove(),400)}}

// ---------- 타이틀 연출 ----------
const TF={on:0,t:0,cl:[],cv:null,cx:null,ph:0};

// 타이틀: 어두운 하늘 → 작은 달(달 위 구름이 천천히 흐름) → 대나무 줄기 → 바람에 흔들리는 잎 무리 → 두 검사
function titleFx(){if(TF.cv)return;const host=$('title');host.querySelector('.bg').style.display='none';const c=document.createElement('canvas');c.id='tFx';host.insertBefore(c,host.querySelector('.in'));TF.cv=c;TF.cx=c.getContext('2d');
 TF.im={b:img('b_title')};let last=performance.now();
 const loop=now=>{const dt=clamp((now-last)/1000,0,.05);last=now;if(host.classList.contains('on'))titleDraw(dt);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function tLeaf(i){const L=TF.lf||(TF.lf=[]);if(L[i])return L[i];const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.translate(24,26);x.fillStyle=['#b3302a','#8f1f22','#cf4a30'][i];x.strokeStyle='rgba(20,4,6,.75)';x.lineWidth=1.3;x.beginPath();for(let k=0;k<=14;k++){const a=-Math.PI/2+(k-7)*.4,r=k%2?20-Math.abs(k-7)*1.5:7;k?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(0,-14);x.lineTo(0,17);x.stroke();return L[i]=c}
function tFog(){if(TF.fg)return TF.fg;const c=document.createElement('canvas');c.width=900;c.height=220;const x=c.getContext('2d');for(let i=0;i<46;i++){const px=90+Math.random()*720,py=80+Math.random()*70,r=40+Math.random()*78,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(176,190,214,.075)');g.addColorStop(1,'rgba(176,190,214,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}return TF.fg=c}
// 타이틀: 수묵 대표 그림이 천천히 숨 쉬고, 안개·단풍·불티가 앞뒤로 흐른다
function titleDraw(dt){const c=TF.cv,x=TF.cx,R2=Math.min(1.5,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight,I=TF.im.b;if(c.width!==Math.round(W*R2)||c.height!==Math.round(H*R2)){c.width=Math.round(W*R2);c.height=Math.round(H*R2)}TF.t+=dt;const t=window.__TFt!==undefined?window.__TFt:TF.t;x.setTransform(R2,0,0,R2,0,0);x.fillStyle='#0b0e15';x.fillRect(0,0,W,H);if(!(I.complete&&I.naturalWidth))return;
 const IW=I.naturalWidth,IH=I.naturalHeight,tall=W/H<1.05,zo=1.035+.018*Math.sin(t*.16),k=(tall?H*.74/IH:Math.max(W/IW,H/IH))*zo,w=IW*k,h=IH*k,mx=Math.sin(t*.11)*W*.006;
 const px=tall?W/2-w*.775:clamp(W/2-w*.5+mx,W-w,0),py=tall?-h*.035:(H-h)*.45+Math.sin(t*.13)*H*.004;x.imageSmoothingQuality='high';x.drawImage(I,px,py,w,h);
 const P=(u,v)=>[px+u*w,py+v*h];
 if(tall){let g=x.createLinearGradient(0,H*.5,0,H*.74);g.addColorStop(0,'rgba(9,10,16,0)');g.addColorStop(1,'#090a10');x.fillStyle=g;x.fillRect(0,H*.5,W,H*.5)}
 x.globalCompositeOperation='lighter';
 // 달무리 · 귀신의 눈 · 카에데의 불칼 · 츠바키의 등불
 const gl=(u,v,r,col,a)=>{const[X,Y]=P(u,v),q=r*w;x.globalAlpha=a;x.drawImage(glowSpr(col,128),X-q,Y-q,q*2,q*2)};
 gl(.575,.2,.24,'rgba(255,226,160,.5)',.2+.06*Math.sin(t*.7));const ey=Math.pow(Math.max(0,Math.sin(t*.55)),10);gl(.5655,.145,.016,'rgba(255,60,30,.95)',.25+.75*ey);gl(.5885,.133,.014,'rgba(255,60,30,.95)',.25+.75*ey);
 gl(.838,.55,.085,'rgba(255,60,24,.75)',.42+.13*Math.sin(t*9)+.07*Math.sin(t*23));gl(.967,.475,.06,'rgba(255,150,60,.8)',.42+.1*Math.sin(t*7+1));
 x.globalAlpha=1;x.globalCompositeOperation='source-over';
 // 안개 두 겹
 const F=tFog();for(let i=0;i<5;i++){const s=1.1+i*.22,fw=w*.55*s,fh=h*.3*s,X=((t*(9+i*4)+i*w*.31)%(W+fw*1.4))-fw*1.2;x.globalAlpha=.75;x.drawImage(F,X,H*(tall?.42:.62)+i*H*.055-fh*.3+Math.sin(t*.3+i)*8,fw,fh)}x.globalAlpha=1;
 // 단풍
 const L=TF.lv||(TF.lv=Array.from({length:17},(_,i)=>({x:Math.random(),y:Math.random(),d:.5+Math.random()*.9,a:Math.random()*6.28,s:Math.random()*9,c:i%3})));for(const f of L){f.y+=dt*(.035+.035*f.d);f.x-=dt*(.02+.035*f.d)+Math.sin(t*1.1+f.s)*dt*.025;f.a+=dt*(.6+.5*Math.sin(t+f.s));if(f.y>1.08||f.x<-.08){f.y=-.08;f.x=.15+Math.random()*1.05}const z=(tall?.5:.62)*f.d*Math.max(.7,H/900);x.save();x.translate(f.x*W,f.y*H);x.rotate(f.a);x.scale(z,z*Math.max(.18,Math.abs(Math.cos(t*1.6*f.d+f.s))));x.globalAlpha=f.d>1.2?.75:.92;x.drawImage(tLeaf(f.c),-24,-24);x.restore()}
 // 불티: 불칼에서 피어오른다
 const E=TF.em||(TF.em=[]);if(E.length<34&&Math.random()<dt*20){const s=Math.random()<.7,[X,Y]=s?P(.815+Math.random()*.05,.45+Math.random()*.25):P(.95+Math.random()*.03,.46);E.push({x:X,y:Y,vx:(Math.random()-.6)*26,vy:-30-Math.random()*50,l:1.4+Math.random()*1.4,s:1+Math.random()*1.8})}
 x.globalCompositeOperation='lighter';for(const p of E){p.l-=dt;p.vx+=Math.sin(t*4+p.y*.05)*30*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.min(1,p.l);const q=p.s*5;x.drawImage(glowSpr('rgba(255,120,40,.95)',32),p.x-q,p.y-q,q*2,q*2)}TF.em=E.filter(p=>p.l>0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 // 글자가 놓이는 왼쪽을 가라앉히고 가장자리를 어둡게
 if(!tall){const g=x.createLinearGradient(0,0,W*.5,0);g.addColorStop(0,'rgba(5,6,12,.72)');g.addColorStop(1,'rgba(5,6,12,0)');x.fillStyle=g;x.fillRect(0,0,W*.5,H)}const g=x.createRadialGradient(W*.55,H*.45,Math.min(W,H)*.45,W*.5,H*.5,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,3,8,.72)');x.fillStyle=g;x.fillRect(0,0,W,H)}

// ---------- 검사 이야기 (검사당 5편) ----------
const HACT=[1,8,21,35,50];
const HSTORY={
 kaede:[[['narr','등불 마을이 불타던 밤, 아이 하나가 아버지의 붉은 칼을 끌어안고 살아남았다.'],['kaede','아버지는 마지막에 웃었어. 등불은 꺼지지 않는다고.','父は最後に笑った。灯は消えない、って。'],['kaede','이번엔 내가 등불을 지킬 차례야.']],
  [['kaede','이 칼날, 귀신을 벨 때마다 조금씩 뜨거워져.'],['chief','그 칼은 홍련. 쓰는 자의 분노를 먹고 타오르지. 다 먹히지 않게 조심해라.'],['kaede','…분노가 아니라 약속으로 쓸게요.','怒りじゃなく、約束で振るう。']],
  [['narr','하현의 밤. 꿈속에서 아버지의 목소리가 들렸다.'],['kaede','아버지…? 왜 귀신들 사이에 서 있어요?','父さん…？どうして鬼の中に。'],['kaede','아니야. 저건 아버지가 아니야. 아버지의 얼굴을 빌린 것뿐.']],
  [['chief','네 아버지는 귀신에게 진 게 아니다. 마을 사람들을 내보내려고 문을 막았던 거다.'],['kaede','그럼 그 문은… 아직 닫혀 있는 거군요.','あの門は…まだ閉じたまま。'],['kaede','열어서 모두 데려올게요.']],
  [['narr','삭망의 밤, 홍련이 처음으로 맑은 불꽃을 피웠다.'],['kaede','아버지, 보고 있어요? 이 불은 이제 아무도 태우지 않아요.','父さん、見てる？この炎は、もう誰も焼かない。'],['kaede','등불은 꺼지지 않아. 내가 있는 한.']]],
 ren:[[['ren','나는 렌. 제도에서 가장 빠른 칼.'],['ren','…였지. 귀신 하나를 놓치기 전까진.','一匹の鬼を逃すまでは。'],['ren','이번엔 번개보다 먼저 닿는다.']],
  [['ren','하얀 외투는 스승의 것이다. 피 한 방울 묻히지 않는 게 그분의 가르침이었지.'],['kaede','그래서 늘 그렇게 깨끗하구나.'],['ren','아니. 아직 한 번도 못 지켰어.','まだ一度も守れていない。']],
  [['narr','폭풍의 밤, 렌은 자신과 똑같이 생긴 그림자를 보았다.'],['ren','너는… 내가 놓친 그 귀신이군. 내 얼굴을 쓰고 있었나.','俺の顔を被っていたのか。'],['ren','좋아. 이번엔 나 자신부터 벤다.']],
  [['ren','스승은 귀신에게 죽은 게 아니었다. 나를 지키느라 칼을 늦게 뽑았던 거다.'],['chief','그래서 너는 늘 빨라야 했던 거군.'],['ren','이제 안다. 빠른 건 지키기 위해서야.','速さは、守るためにある。']],
  [['narr','삭망의 하늘에 흰 번개가 그어졌다.'],['ren','스승님, 외투를 더럽혔습니다. 하지만 모두 살렸어요.','外套を汚しました。でも、皆を守れた。'],['ren','…이걸로 됐다.']]],
 shizuku:[[['shizuku','시즈쿠. 산사에서 검을 배웠어요.'],['shizuku','아무도 다치지 않는 싸움… 그런 게 있다면 제가 해 보고 싶어요.','誰も傷つかない戦いを。'],['narr','물결검은 베기보다 막는 데 더 많이 쓰였다.']],
  [['shizuku','물소리가 울어요. 이 강 아래에 누가 갇혀 있어.'],['ren','물속까지 들어갈 셈이야?'],['shizuku','물은 제 편이에요. 걱정 마세요.','水は私の味方です。']],
  [['narr','하현의 밤, 시즈쿠의 칼이 처음으로 사람을 다치게 했다. 귀신에 씐 마을 청년이었다.'],['shizuku','…미안해요. 미안해요.','ごめんなさい…'],['kaede','시즈쿠 덕분에 그 사람은 살았어. 귀신만 벤 거야.']],
  [['chief','산사의 주지는 너를 귀신의 강에서 건져 올렸다. 너는 강에 버려진 아이였다.'],['shizuku','그래서 물소리가 늘 그리웠던 거군요.'],['shizuku','버려졌어도… 저는 지키는 쪽을 고를래요.','それでも、守る方を選びます。']],
  [['narr','삭망의 밤, 물결이 사람들을 감싸고 귀신만 휩쓸어 갔다.'],['shizuku','봐요. 아무도 다치지 않았어요.','ほら、誰も傷ついてない。'],['shizuku','꿈이 아니었어. 할 수 있었어.']]],
 akane:[[['akane','아카네. 무가의 막내딸이다.'],['akane','칼보다 무거운 갑옷을 입는 건, 뒤에 선 사람들을 위해서다.','後ろの者たちのために。'],['narr','붉은 투구의 장식은 할아버지가 남긴 단 하나의 유품이었다.']],
  [['akane','철벽이라 불러도 좋아. 나는 물러서지 않아.'],['genzo','부러지지 않는 나무는 없다던데.'],['akane','그럼 뿌리째 버틴다.','なら根ごと耐える。']],
  [['narr','하현의 성문 앞. 귀신들이 가문의 깃발을 들고 서 있었다.'],['akane','우리 가문의 깃발을… 귀신이 들고 있다고?','我が家の旗を、鬼が…？'],['akane','깃발은 되찾는다. 이름은 내가 다시 세운다.']],
  [['chief','네 가문은 귀신과 계약을 맺어 번영했다. 그 대가가 지금 돌아오는 거다.'],['akane','…그래도 나는 아카네다. 계약이 아니라 내 칼로 선다.','契約ではなく、己の刃で立つ。']],
  [['narr','삭망의 밤, 무너진 성 위에 새 깃발이 꽂혔다.'],['akane','할아버지, 갑옷을 돌려받았습니다. 이제 이 갑옷은 사람을 지키는 데만 쓰겠어요.','この鎧は、人を守るためだけに。'],['akane','무가의 이름, 내가 끝까지 짊어진다.']]],
 genzo:[[['genzo','이부키. 교관님의 수제자다.'],['genzo','베고 나서 머리꽃을 고쳐 꽂는 건… 버릇이야. 교관님이 준 꽃이거든.','師匠にもらった花だ。'],['kaede','그럼 꽃이 떨어지면 안 되겠네.']],
  [['genzo','빨리 달릴수록 칼이 가벼워진다. 이상하지?'],['ren','달리기라면 나도 지지 않아.'],['genzo','그럼 내기다. 귀신 먼저 베는 쪽이 이긴다.','先に斬った方の勝ちだ。']],
  [['narr','하현의 밤, 교관이 순찰에서 돌아오지 않았다.'],['genzo','교관님이 늦을 리 없어. 바람보다 빠른 분인데.','あの人が遅れるはずない。'],['genzo','…찾으러 간다. 말리지 마.']],
  [['chief','교관은 귀신의 대장을 혼자 막고 있다. 너희를 보내지 않으려고.'],['genzo','바보 같은 사람. 수제자를 두고 혼자 가다니.'],['genzo','이번엔 제가 먼저 베고, 교관님 머리꽃을 고쳐 드릴게요.','今度は俺が先に斬る。']],
  [['narr','삭망의 밤, 질풍이 귀신의 대장을 꿰뚫었다. 지친 교관이 웃었다.'],['genzo','늦었습니다, 교관님. 꽃은 무사해요.','遅くなりました。花は無事です。'],['genzo','…이제 바람보다 먼저, 당신보다 먼저 벨게요.']]],
 yuki:[[['yuki','눈이 오면 그 귀신이 와. 내 마을을 얼린 설녀가.','雪女が来る。'],['narr','얼어붙은 마을에서 홀로 살아남은 무녀 유키. 그녀의 숨결에도 서리가 맺혔다.'],['yuki','그 서리로, 이번엔 내가 귀신을 얼려 줄게.']],
  [['yuki','다들 내 손을 잡으면 차갑다고 해.'],['haru','그럼 내가 따뜻한 약을 지어 줄게! 고양이도 빌려줄게.'],['yuki','…고양이는, 따뜻하네.','猫は、あったかい。']],
  [['narr','하현의 눈보라 속, 설녀가 유키의 이름을 불렀다.'],['yuki','왜 나만 살려 뒀어? 대답해!','なぜ私だけ生かしたの？'],['narr','눈보라는 대답 대신 더 세게 몰아쳤다.']],
  [['chief','설녀는 네 어머니였다. 마을을 덮친 귀신에게서 너를 숨기려고 모두를 얼린 거다.'],['yuki','…엄마가, 나를 지키려고?','母が、私を守るために…？'],['yuki','그럼 이번엔 내가 엄마를 풀어 줄게.']],
  [['narr','삭망의 아침, 얼음 꽃이 피었다가 천천히 녹아내렸다.'],['yuki','엄마, 이제 춥지 않아. 친구들이 생겼어.','母さん、もう寒くない。友達ができたよ。'],['yuki','봄이 와도… 가끔은 눈을 내려 줘.']]],
 haru:[[['haru','하루! 부적 약사야. 귀? 진짜 고양이 귀 맞아. 이 녀석은 미케.','薬師のハルです！'],['narr','하루가 쓰는 부적은 사람을 낫게도, 귀신을 태우게도 했다.'],['haru','아픈 사람이 있으면 어디든 가. 귀신이 있어도!']],
  [['haru','미케가 자꾸 어딘가로 달려가. 따라가 보자!'],['kage','고양이를 믿는 거야?'],['haru','미케는 한 번도 틀린 적 없어!','ミケは間違えないの！']],
  [['narr','하현의 밤, 미케가 처음으로 하루를 할퀴고 도망쳤다.'],['haru','미케…? 왜 그래? 저기는 위험해!','ミケ！そっちは危ない！'],['haru','…아니, 위험한 건 나였구나. 부적이 검게 변했어.']],
  [['chief','네 부적은 귀신의 힘을 빌려 쓰는 것이다. 너무 많이 쓰면 네가 귀신이 된다.'],['haru','그래서 미케가 막았던 거구나.'],['haru','그럼 이제 내 힘으로 쓸게. 조금 느려도.','少し遅くても、自分の力で。']],
  [['narr','삭망의 밤, 하얀 부적 수백 장이 별처럼 흩날렸다.'],['haru','미케, 고마워. 나를 사람으로 남겨 줘서.','ミケ、ありがとう。'],['haru','자, 다친 사람 없지? 약 줄게!']]],
 kage:[[['kage','…카게. 그림자에서 왔다.'],['narr','이름도 출신도 말하지 않는 쿠노이치. 여우 가면만이 그녀의 얼굴이었다.'],['kage','명령이 있으면 벤다. 그뿐.','命があれば斬る。それだけ。']],
  [['kaede','카게, 가면 벗으면 안 돼?'],['kage','가면이 없으면 내가 누군지 모르게 돼.'],['kaede','그럼 우리가 기억해 줄게.','なら私たちが覚えてる。']],
  [['narr','하현의 밤, 카게에게 옛 주인의 밀서가 도착했다. 야경단 단주를 베라는 명령.'],['kage','…명령이 있으면 벤다.','命があれば…'],['kage','…그런데, 손이 움직이지 않아.']],
  [['chief','네 옛 주인은 귀신과 손잡은 자다. 너는 그걸 알고 있었지?'],['kage','알았다. 그래서 도망쳤다. 그리고 여기서… 처음으로 이름을 불렸다.','ここで初めて、名を呼ばれた。']],
  [['narr','삭망의 밤, 여우 가면이 바닥에 떨어졌다.'],['kage','이제 그림자가 아니야. 야경단의 카게다.','影じゃない。夜警団のカゲだ。'],['kage','…다들, 내 얼굴 기억해 둬.']]],
 tsubaki:[[['tsubaki','츠바키예요. 길 잃은 영혼을 등불로 데려다줘요.','迷った魂を灯で送ります。'],['narr','등불을 든 무녀 곁에는 언제나 주황 고양이가 따라다녔다.'],['tsubaki','이 아이는 코하쿠. 영혼을 찾는 데 저보다 빨라요.']],
  [['tsubaki','영혼들이 말해요. 이 마을에 아직 돌아가지 못한 사람이 많대요.'],['shizuku','다 데려다줄 수 있어요?'],['tsubaki','등불이 꺼지지 않는 한은요.','灯が消えない限りは。']],
  [['narr','하현의 밤, 등불 속에서 츠바키를 부르는 목소리가 있었다.'],['tsubaki','언니…? 언니가 왜 여기에.','姉さん…？'],['tsubaki','안 돼. 언니를 등불에 넣으면, 다시는 못 만나.']],
  [['chief','네 언니는 백귀를 이 등불에 봉인하고 스스로 마지막 등불이 됐다.'],['tsubaki','그래서 저한테 등불을 넘겨준 거군요.'],['tsubaki','언니가 지킨 걸, 이번엔 제가 지켜요.','姉さんが守ったものを、今度は私が。']],
  [['narr','삭망의 밤, 백 개의 등불이 하늘로 올라갔다.'],['tsubaki','언니, 잘 가. 길은 내가 밝혀 줄게.','姉さん、さよなら。道は私が照らす。'],['tsubaki','코하쿠, 가자. 아직 데려다줄 영혼이 많아.']]]};
function heroEvent(hk,st){const L=HSTORY[hk];if(!L||st.endless)return null;META.hev=META.hev||{};const seen=META.hev[hk]||0;if(seen>=5)return null;if(st.act>=HACT[seen])return seen;return null}
function playHeroEvent(hk,k,st,cb){META.hev[hk]=k+1;saveM();const sc=$('scene');sc.classList.add('cine');let cp=sc.querySelector('.chp');if(!cp){cp=document.createElement('div');cp.className='chp';sc.appendChild(cp)}cp.textContent=`${HU[hk].n} 이야기 · 제${k+1}화`;playScene(HSTORY[hk][k],BGS[(k*3+HK.indexOf(hk))%BGS.length],()=>{sc.classList.remove('cine');cp.remove();cb()},st.boss)}

// ---------- 매 프레임 · 시작 ----------
function y8Upd(dt){misUpd(dt);tutUpd(dt);ultLimit(dt)}
function y8Start(){tutHide();spdHud();G.look=actLook(G.st);misInit();mobileLand();zoomBtns();const st=G.st;if(!st.endless)msg(`${actName(st)}  ·  승리: 칠야귀 격파`,2.6)}

// ---------- 막마다 다른 귀신 모습 ----------
const DECO=['','부적','혼불','뿔','가면','사슬'];
function actLook(st){if(!st||st.endless)return{f:'',bf:'',deco:0,eye:null,aura:null,t:0};const n=st.act,t=st.tier,h=((n*47)%90)-45;
 if(t===0)return{f:n<=7?'':`hue-rotate(${h}deg) saturate(1.15)`,bf:n<=7?'':`hue-rotate(${h}deg)`,deco:n<=7?0:n%6,eye:n>=14?'#ffb040':null,aura:null,t};
 if(t===1)return{f:`hue-rotate(${190+h}deg) saturate(.75) brightness(.82) contrast(1.15)`,bf:`hue-rotate(${190+h}deg) saturate(.8) brightness(.85)`,deco:n%6,eye:'#6ae8ff',aura:'rgba(120,200,255,.28)',t};
 return{f:`grayscale(.9) sepia(.45) brightness(1.25) contrast(1.3) hue-rotate(${h*.4}deg)`,bf:`grayscale(.6) sepia(.3) contrast(1.4) brightness(.8) hue-rotate(-15deg) saturate(2)`,deco:n%6||3,eye:'#ff2a2a',aura:'rgba(200,20,30,.32)',t}}
function eTint(base){const f=G&&G.look?G.look.f:'';return base&&f?base+' '+f:(base||f||undefined)}
function lookDeco(e,scl,quad,ang){const L=G.look;if(!L||(!L.deco&&!L.eye&&!L.aura))return;const T=G.t,hh=(e.hh||e.r*1.6)*(e.elite?1.2:1),fx=Math.cos(ang),hx=e.x+(quad?fx*(e.hw||e.r)*.55:fx*4),hy=e.y-(quad?hh*.1:hh*.78);cx.save();
 if(L.aura){cx.globalCompositeOperation='lighter';const r=(e.hw||e.r)*1.3;const g=cx.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,L.aura);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.globalAlpha=.7+.3*Math.sin(T*3+e.ph);cx.fillRect(e.x-r,e.y-r,r*2,r*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  if(L.t===2&&R()<.06)addP('ember',e.x+rr(-e.r,e.r),e.y+rr(-e.r,e.r)*.5,0,-30,.7,2.5,'#ff3a2a');if(L.t===1&&R()<.04)addP('smoke',e.x+rr(-e.r,e.r),e.y+hh*.6,0,-8,1,10,'rgba(160,220,255,.35)')}
 const D=L.deco;
 if(D===1){cx.save();cx.translate(hx,hy-6);cx.rotate(Math.sin(T*4+e.ph)*.15);cx.fillStyle='#f0e0a0';cx.fillRect(-4,-2,8,16);cx.fillStyle='#b01818';cx.fillRect(-2,1,4,10);cx.restore()}
 else if(D===2){for(let i=0;i<2;i++){const a=T*2.4+e.ph+i*Math.PI,wx=e.x+Math.cos(a)*(e.hw||e.r)*1.1,wy=hy+Math.sin(a)*8;cx.globalCompositeOperation='lighter';cx.fillStyle=L.t===2?'#ff5a3a':L.t===1?'#7ad8ff':'#a8ffb0';cx.globalAlpha=.8;cx.beginPath();cx.arc(wx,wy,4,0,TAU);cx.fill();cx.globalAlpha=.3;cx.beginPath();cx.arc(wx,wy,9,0,TAU);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 else if(D===3){cx.fillStyle=L.t===2?'#e8e0d0':'#d8c890';cx.strokeStyle='#1a0e0e';cx.lineWidth=1.5;for(const s of[-1,1]){cx.beginPath();cx.moveTo(hx+s*5,hy-6);cx.quadraticCurveTo(hx+s*13,hy-14,hx+s*9,hy-24);cx.lineTo(hx+s*3,hy-8);cx.closePath();cx.fill();cx.stroke()}}
 else if(D===4){cx.fillStyle='#f4f0e8';cx.strokeStyle='#2a1010';cx.lineWidth=1.2;cx.beginPath();cx.ellipse(hx,hy,7,8.5,0,0,TAU);cx.fill();cx.stroke();cx.fillStyle='#c01020';cx.fillRect(hx-5,hy-2,3,1.5);cx.fillRect(hx+2,hy-2,3,1.5);cx.beginPath();cx.moveTo(hx,hy+2);cx.lineTo(hx-2,hy+6);cx.lineTo(hx+2,hy+6);cx.fill()}
 else if(D===5){cx.strokeStyle=L.t===2?'#8a2a2a':'#7a7a80';cx.lineWidth=2.5;cx.setLineDash([5,3]);cx.beginPath();cx.ellipse(e.x,e.y+hh*.55,(e.hw||e.r)*.8,(e.hw||e.r)*.25,0,0,TAU);cx.stroke();cx.setLineDash([])}
 if(L.eye&&D!==4){cx.globalCompositeOperation='lighter';cx.fillStyle=L.eye;cx.shadowBlur=0;const ex=fx*2;for(const s of[-1,1]){cx.globalAlpha=.9;cx.fillRect(hx+ex+s*3-1.5,hy-1,3,2);cx.globalAlpha=.35;cx.beginPath();cx.arc(hx+ex+s*3,hy,4.5,0,TAU);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 cx.restore()}
titleFx();

function mobileLand(){if(!matchMedia('(pointer:coarse) and (hover:none)').matches)return;const d=document.documentElement;
 try{if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}
 if(innerHeight>innerWidth&&!mobileLand.said){mobileLand.said=1;toast('가로로 돌리면 더 넓게 보여요')}}

// ---------- v6.0 ----------
// 오의 게이지: 한 막(10분)에 최대 3번 정도만 차도록 초당 상승량 상한
function ultLimit(dt){if(G._up===undefined||G.ult<G._up-1){G._up=G.ult;G._bank=0;return}G._bank=Math.min(400,(G._bank||0)+Math.max(0,G.ult-G._up));const cap=2.4*(P.ultc||1)*dt,take=Math.min(cap,G._bank);G._bank-=take;G.ult=Math.min(ultNeed(),G._up+take);G._up=G.ult}
// 칠야귀 한 방: 가장 센 기술(×1.5)이 기준 체력 100의 40% → 2.5대에 쓰러짐. 막이 오를수록 조금씩 세짐
function bossHitDmg(){const st=G.st,a=st.act||1,t=st.tier||0;return 26.7*(1+(Math.min(a,60)-1)*.015)*[1,1.2,1.4][t]*(st.endless?1+G.t/900:1)}
// 원거리 적: 기를 모았다가 원혼 구슬을 쏜다
function casterShoot(e,d,dx,dy,dt){if(e.sh===undefined)e.sh=1+R()*2;if(e.cst>0){e.cst-=dt;if(e.cst<=0){const a=Math.atan2(dy,dx),v=150*(1+DIF[G.diff].eb*.03);G.eb.push({x:e.x+Math.cos(a)*14,y:e.y-18,by:'원귀 술사',vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:8,t:5.4,dmg:e.dmg*.6,c:'#c79aff'});e.sh=2.2+R()*1.2;sfx('throw')}return}
 e.sh-=dt;if(e.sh<=0&&d>240&&d<560&&onScreen(e)&&G.eb.length<8+G.t/60+DIF[G.diff].eb*2){e.cst=.8;e.atkT=.9}}
function casterDraw(){for(const e of G.en){if(e.type!=='caster'||e.dead||!(e.cst>0))continue;const k=clamp(1-e.cst/.8,0,1),x=e.x,y=e.y-18,r=4+k*7;cx.save();up(e.y);cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,`rgba(230,210,255,${.9})`);g.addColorStop(.4,`rgba(170,110,255,${.7})`);g.addColorStop(1,'rgba(120,60,255,0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*2.4,0,TAU);cx.fill();const a=Math.atan2(G.py-y,G.px-x);cx.globalAlpha=.12+.3*k;cx.strokeStyle='#c79aff';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+Math.cos(a)*18,y+Math.sin(a)*18);cx.lineTo(x+Math.cos(a)*(40+90*k),y+Math.sin(a)*(40+90*k));cx.stroke();cx.restore()}}
// 발밑 체력바
function footHp(){if(!G||G.over)return;up(G.py);footHp0();dn(G.py)}
function footHp0(){const w=60,h=7,x=G.px-w/2,y=G.py+(s3Ready(G.hk)?64:38),r=clamp(G.hp/P.maxhp,0,1);cx.save();cx.fillStyle='rgba(0,0,0,.65)';cx.fillRect(x-1,y-1,w+2,h+2);cx.fillStyle=r>.5?'#5fd36a':r>.25?'#f0c040':'#ff4a3a';cx.fillRect(x,y,w*r,h);cx.fillStyle='rgba(255,255,255,.25)';cx.fillRect(x,y,w*r,2);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1;cx.strokeRect(x-.5,y-.5,w+1,h+1);cx.restore()}

// ---------- Enter 키로 확인 / 방향키로 레벨업 카드 고르기 ----------
let LKF=0;
addEventListener('keydown',e=>{const k=e.key;if(k!=='Enter'&&!(k.startsWith('Arrow')&&$('ovL').classList.contains('on')))return;
 if($('scene').classList.contains('on'))return;
 const ai=document.querySelector('.aintro:not(.out) button');if(ai&&k==='Enter'){e.preventDefault();ai.click();return}
 const rh=document.querySelector('.rothint');if(rh&&k==='Enter'){rh.remove();return}
 if($('ovL').classList.contains('on')){const ok=$('lOk');if(ok){if(k==='Enter'){e.preventDefault();ok.click()}return}const cs=[...document.querySelectorAll('#lC .ch')];if(!cs.length)return;e.preventDefault();
  if(k==='ArrowRight'||k==='ArrowDown')LKF=(LKF+1)%cs.length;else if(k==='ArrowLeft'||k==='ArrowUp')LKF=(LKF+cs.length-1)%cs.length;else if(k==='Enter'){const b=cs[Math.min(LKF,cs.length-1)];LKF=0;b.click();return}
  cs.forEach((c,i)=>c.classList.toggle('kf',i===LKF));sfx('click');return}
 if($('ovM').classList.contains('on')){const bs=[...document.querySelectorAll('#mBtn button')];const b=bs.find(x=>x.classList.contains('red'))||bs[0];if(b){e.preventDefault();b.click()}return}},true);
const lkReset=()=>{if($('ovL').classList.contains('on')){LKF=0;if($('lOk')){document.querySelectorAll('#lC .ch').forEach(x=>x.classList.remove('kf'));return}document.querySelectorAll('#lC .ch').forEach((x,i)=>x.classList.toggle('kf',i===0))}};new MutationObserver(lkReset).observe($('ovL'),{attributes:true,attributeFilter:['class']});new MutationObserver(lkReset).observe($('lC'),{childList:true});

// ---------- 배속 (x1~x4) ----------
function spdHud(){let b=$('bSpd');if(!b){b=document.createElement('button');b.id='bSpd';b.className='pz spd';b.setAttribute('aria-label','배속');b.onclick=e=>{e.stopPropagation();cycleSpd()};const q=$('bQuit');q&&q.parentNode.insertBefore(b,q)}const v=META.opt.spd||1;b.innerHTML=`x${v}<kbd>${kl(META.keys.spd||'v')}</kbd>`;b.classList.toggle('on',v>1)}
function cycleSpd(){if(G&&G.tut){toast('수련장에서는 기본 속도');return}{const L=[1,1.5,2,3,4];META.opt.spd=L[(L.indexOf(META.opt.spd||1)+1)%L.length]};saveM();spdHud();toast(`배속 x${META.opt.spd}`);sfx('click')}

// ---------- 짝 기술: 반드시 보이게 + 조건 채우면 바로 연계 오의로 ----------
function pairEnsure(pool){const np=(G.chal&&G.chal.nopas)?0:6,nw=(G.chal&&G.chal.wslot)||4;const has=o=>pool.some(p=>p.t===o.t&&p.k===o.k);let want=null;
 // 가진 기술의 짝 비급이 없으면 그 비급을, 가진 비급의 짝 기술이 없으면 그 기술을
 for(const w of G.wpn){if(w.fz||w.evo)continue;const pk=WP[w.k].p;if(!G.pas[pk]&&Object.keys(G.pas).length<np&&!G.banish.has(pk)){want={t:'p',k:pk,n:1};break}}
 if(!want)for(const pk in G.pas){const wk=WK.find(k=>WP[k].p===pk);if(wk&&!G.wpn.some(w=>w.k===wk||(w.fz&&w.fz.includes(wk)))&&G.wpn.length<nw&&!G.banish.has(wk)&&wOpen(wk)){want={t:'w',k:wk,n:1};break}}
 // 진화 직전(8레벨)인데 짝 비급이 있으면 그 기술 강화도 보이게
 if(!want){const w=G.wpn.find(w=>!w.fz&&!w.evo&&w.lv===7&&G.pas[WP[w.k].p]);if(w)want={t:'w',k:w.k}}
 if(want&&!has(want)){if(pool.length)pool[pool.length-1]=want;else pool.push(want)}return pool}
function pairEvolve(){const can=G.wpn.find(w=>!w.evo&&!w.fz&&w.lv>=8&&G.pas[WP[w.k].p]);if(!can)return;can.evo=1;const W=WP[can.k];META.evos=META.evos||{};META.evos[can.k]=1;META.st.evo=(META.st.evo||0)+1;saveM();
 sfx('evo');say(`${W.ev}!`,`최종기 「${W.ev}」 완성`,null,3);bark('evo',1);toast(`${W.n} + ${PS[W.p].n} → 「${W.ev}」`);G.shake=Math.max(G.shake,10);
 try{pfx('explosions/big-explosion',G.px,G.py+40,{sp:3,pal:'fire'});pfx('holy/smite',G.px,G.py+40,{sp:2})}catch(e){}
 // 진화한 둘이 융합 짝이면 바로 융합
 const ev=G.wpn.filter(w=>w.evo&&!w.fz);for(const f of FUSE){const a=ev.find(w=>w.k===f[0]),b=ev.find(w=>w.k===f[1]);if(a&&b){G.wpn=G.wpn.filter(w=>w!==a&&w!==b);G.wpn.push({k:f[0],lv:8,evo:1,fz:[f[0],f[1]],hitMap:new Map()});META.fus=META.fus||{};META.fus[f[2]]=1;saveM();G.dq.push({t:1.2,f:()=>{msg(`융합 오의 「${f[2]}」`,3);sfx('evo')}});break}}}
// ---------- 검사 이야기 일본어 대본 보충 (음성용) ----------
{const J={
kaede:{'0_0':'灯の村が燃えた夜、ひとりの子どもが、父の赤い刀を抱いて生き残った。','0_2':'今度は、私が灯を守る番。','1_0':'この刃、鬼を斬るたびに、少しずつ熱くなる。','1_1':'その刀は紅蓮。使い手の怒りを食って燃える。食い尽くされるなよ。','2_0':'下弦の夜。夢の中で、父の声が聞こえた。','2_2':'違う。あれは父さんじゃない。顔を借りているだけ。','3_0':'お前の父は鬼に負けたのではない。村人を逃がすため、門を塞いだのだ。','3_2':'開けて、みんなを連れて帰ります。','4_0':'朔の夜、紅蓮が初めて、澄んだ炎を咲かせた。','4_2':'灯は消えない。私がいる限り。'},
ren:{'0_0':'俺はレン。帝都でいちばん速い刀。','0_2':'今度は、稲妻より先に届く。','1_0':'白い外套は師匠のものだ。血の一滴もつけるな、それがあの人の教えだった。','1_1':'だから、いつもそんなに綺麗なんだ。','2_0':'嵐の夜、レンは自分とそっくりな影を見た。','2_2':'いいだろう。今度は、俺自身から斬る。','3_0':'師匠は鬼に殺されたんじゃない。俺を守るために、抜くのが遅れたんだ。','3_1':'だからお前は、いつも速くなければならなかったのか。','4_0':'朔の空に、白い稲妻が走った。','4_2':'…これでいい。'},
shizuku:{'0_0':'シズクです。山の寺で、剣を習いました。','0_2':'水の剣は、斬るよりも、守るために多く使われた。','1_0':'水の音が泣いています。この川の下に、誰かが閉じ込められてる。','1_1':'水の中まで入るつもりか。','2_0':'下弦の夜、シズクの刀が初めて人を傷つけた。鬼に憑かれた、村の若者だった。','2_2':'シズクのおかげで、あの人は助かったよ。斬ったのは、鬼だけ。','3_0':'寺の住職は、お前を鬼の川から拾い上げた。お前は、川に捨てられた子だった。','3_1':'だから、水の音がずっと懐かしかったんですね。','4_0':'朔の夜、波は人々を包み、鬼だけをさらっていった。','4_2':'夢じゃなかった。できたんです。'},
akane:{'0_0':'アカネ。武家の末娘だ。','0_2':'赤い兜の飾りは、祖父が残した、たったひとつの形見だった。','1_0':'鉄壁と呼ぶがいい。私は退かない。','1_1':'折れない木はない、と言うけど。','2_0':'下弦の城門の前。鬼たちが、家の旗を掲げて立っていた。','2_2':'旗は取り戻す。名は、私がもう一度立てる。','3_0':'お前の家は、鬼と契りを結んで栄えた。その代償が、今返ってきたのだ。','4_0':'朔の夜、崩れた城の上に、新しい旗が立った。','4_2':'武家の名は、私が最後まで背負う。'},
genzo:{'0_0':'イブキ。教官の一番弟子だ。','0_2':'じゃあ、花が落ちたら大変だね。','1_0':'速く走るほど、刀が軽くなる。不思議だろ？','1_1':'走りなら、俺も負けない。','2_0':'下弦の夜、教官が見回りから戻らなかった。','2_2':'…探しに行く。止めないでくれ。','3_0':'教官は、鬼の大将をひとりで食い止めている。お前たちを行かせないために。','3_1':'馬鹿な人だ。弟子を置いて、ひとりで行くなんて。','4_0':'朔の夜、疾風が鬼の大将を貫いた。疲れた教官が、笑った。','4_2':'…これからは、風より先に、あなたより先に斬ります。'},
yuki:{'0_1':'凍った村でひとり生き残った巫女、ユキ。その吐息にも、霜が宿っていた。','0_2':'その霜で、今度は私が鬼を凍らせる。','1_0':'みんな、私の手を握ると、冷たいって言う。','1_1':'じゃあ、あったかいお薬を作ってあげる！猫も貸してあげるね。','2_0':'下弦の吹雪の中、雪女がユキの名を呼んだ。','2_2':'吹雪は答える代わりに、いっそう強く吹き荒れた。','3_0':'雪女は、お前の母だ。村を襲った鬼からお前を隠すため、すべてを凍らせたのだ。','3_2':'じゃあ今度は、私が母さんを助ける。','4_0':'朔の朝、氷の花が咲いて、ゆっくりと溶けていった。','4_2':'春が来ても…たまには、雪を降らせてね。'},
haru:{'0_1':'ハルの札は、人を癒やしもすれば、鬼を焼きもした。','0_2':'具合の悪い人がいれば、どこへでも行くよ。鬼がいてもね！','1_0':'ミケがどこかへ走っていくの。ついていこう！','1_1':'猫を信じるの？','2_0':'下弦の夜、ミケが初めてハルを引っかいて、逃げた。','2_2':'…違う。危なかったのは、私だったんだ。札が、黒くなってる。','3_0':'お前の札は、鬼の力を借りるものだ。使いすぎれば、お前が鬼になる。','3_1':'だから、ミケが止めてくれたんだね。','4_0':'朔の夜、数百枚の白い札が、星のように舞った。','4_2':'さあ、怪我した人はいない？お薬あげるよ！'},
kage:{'0_0':'…カゲ。影から来た。','0_1':'名前も故郷も語らない、くノ一。狐の面だけが、彼女の顔だった。','1_0':'カゲ、お面、外しちゃだめ？','1_1':'面がないと、自分が誰か、わからなくなる。','2_0':'下弦の夜、カゲに昔の主から密書が届いた。団主を斬れ、という命令。','2_2':'…でも、手が動かない。','3_0':'お前の昔の主は、鬼と手を組んだ者だ。お前は、知っていたな？','4_0':'朔の夜、狐の面が、床に落ちた。','4_2':'…みんな、私の顔、覚えておいて。'},
tsubaki:{'0_1':'灯を持つ巫女のそばには、いつも橙色の猫がいた。','0_2':'この子はコハク。魂を探すのは、私より速いんです。','1_0':'魂たちが言っています。この村には、まだ帰れない人がたくさんいるって。','1_1':'みんな、送ってあげられますか？','2_0':'下弦の夜、灯の中から、ツバキを呼ぶ声がした。','2_2':'だめ。お姉ちゃんを灯に入れたら、もう二度と会えない。','3_0':'お前の姉は、百鬼をこの灯に封じ、自ら最後の灯となった。','3_1':'だから、私に灯を渡したんですね。','4_0':'朔の夜、百の灯が、空へ昇っていった。','4_2':'コハク、行こう。まだ送ってあげたい魂が、たくさんいるの。'}};
for(const h in J)for(const k in J[h]){const[i,j]=k.split('_');const L=HSTORY[h]&&HSTORY[h][i]&&HSTORY[h][i][j];if(L&&!L[2])L[2]=J[h][k]}}
/* ================= y9: 수련장(튜토리얼) — 단주가 안내하는 전투 기본 · 기술 · 오의 · 레벨업 · 본부 ================= */
const TUTR={gold:500,stones:3};
// 전투 단계: [대사, 강조할 요소, 준비, 완료 조건]
function kk(a){return kl(META.keys[a])}
const TUTC=[
 {t:()=>`야경단에 온 걸 환영한다. 먼저 몸부터 풀자. <b>방향키</b>로 움직여 봐라.`,hl:null,go:()=>{G.tut.mv=0},ok:()=>G.tut.mv>350},
 {t:()=>`좋다. 허수아비 셋을 세워 뒀다. <b>${kk('atk')}</b> 키로 베어라. 바라보는 쪽으로 칼이 나간다.`,hl:'#bAtk',go:()=>tutDummies(3,140),ok:()=>tutAlive()===0},
 {t:()=>`<b>${kk('dash')}</b> 키는 질주다. 짧게 내달리는 동안엔 맞지 않는다. 한 번 써 봐라.`,hl:'#bDash',go:()=>{G.tut.dash=0},ok:()=>G.tut.dash>=1},
 {t:()=>`검사마다 무기 기술이 있다. <b>${kk('s1')}</b> 키로 첫 기술을 써서 허수아비를 쓰러뜨려라. 기술이 늘면 ${['s2','s3','s4','s5','s6'].map(kk).join(' ')} 순서로 붙는다.`,hl:'[data-sk="0"]',go:()=>{tutDummies(4,170);G.tut.sk=0},ok:()=>G.tut.sk>0&&tutAlive()===0},
 {t:()=>`검사만의 고유 기술은 <b>${kk('uq')}</b> 와 <b>${kk('ue')}</b> 다. 둘 다 써 봐라.`,hl:'#bQ,#bE',go:()=>{G.tut.u={q:0,e:0};tutDummies(3,150)},ok:()=>G.tut.u.q&&G.tut.u.e},
 {t:()=>`귀신을 베면 혼이 떨어지고, 모으면 레벨이 오른다. 오를 때마다 기술이나 비급을 하나 고른다. 카드를 눌러 골라라.`,hl:null,go:()=>{G.tut.lv0=G.lv;G.dq.push({t:.4,f:()=>{gainXp(G.xpn/(P.growth||1)+.01)}})},ok:()=>G.lv>G.tut.lv0&&!G.paused},
 {t:()=>`싸우다 보면 오의 게이지가 찬다. 다 차면 <b>${kk('ult')}</b> 키로 오의를 쓴다. 몰려오는 놈들에게 날려 봐라.`,hl:'#bUlt',go:()=>{G.ult=ultNeed();G._up=G.ult;G.tut.ult=G.ultN||0;tutHorde(18)},ok:()=>(G.ultN||0)>G.tut.ult},
 {t:()=>`손이 바쁘면 <b>${kk('mode')}</b> 키로 자동 공격을 켤 수 있다. 기본 공격과 기술이 알아서 나간다. 한 번 눌러 봐라.`,hl:'#bMode',go:()=>{G.tut.m=META.opt.manual},ok:()=>META.opt.manual!==G.tut.m},
 {t:()=>`훌륭하다. 수련비로 금화 ${TUTR.gold}, 각성석 ${TUTR.stones}개, 무구 한 벌을 주마. 본부로 돌아가 써 보자.`,hl:null,go:()=>{G.dq.push({t:2.6,f:()=>tutCombatEnd()})},ok:()=>false}];
const TUTH=[
 {t:()=>`여기가 본부다. <b>수련</b>에서 금화로 능력을 영구히 올린다. 눌러 봐라.`,sel:'[data-h="train"]',ok:()=>HT==='train'},
 {t:()=>`<b>완력</b>을 한 단계 올려라. 공격력이 오른다.`,sel:'[data-trn="might"]',ok:()=>(META.trn.might||0)>=1},
 {t:()=>`왼쪽 위 화살표로 돌아가서 <b>무구고</b>를 열어라.`,sel:()=>$('hpane')&&$('hpane').closest('.panel.on')?'.panel.on .back':'[data-h="arms"]',ok:()=>HT==='arms'},
 {t:()=>`방금 받은 무구를 <b>장착</b>해라. 무구는 정예와 칠야귀를 베면 떨어진다.`,sel:'[data-eq]',ok:()=>Object.values((META.hu[META.sel.hk]||{}).eq||{}).some(v=>v)},
 {t:()=>`이번엔 <b>펫</b>이다. 돌아가서 펫을 열어라.`,sel:()=>$('hpane')&&$('hpane').closest('.panel.on')?'.panel.on .back':'[data-h="pet"]',ok:()=>HT==='pet'},
 {t:()=>`<b>백호 여우</b>를 맞이해라. 곁에서 함께 싸운다.`,sel:'[data-petb="fox"]',ok:()=>!!((META.pet||{}).own||{}).fox},
 {t:()=>`각성석은 <b>검사</b>에서 각성에 쓰고, 옥강은 무구 강화에 쓴다. 이제 준비됐다. <b>출진</b>에서 1막으로 가라.`,sel:()=>$('hpane')&&$('hpane').closest('.panel.on')?'.panel.on .back':'[data-h="go"]',ok:()=>HT==='go'}];

function tutBox(){let b=$('tutBox');if(!b){b=document.createElement('div');b.id='tutBox';b.innerHTML=`<div class="tp" style="background-image:url(img/i_mask.webp)"></div><div class="tx"><b>단주 시라누이</b><p></p><small></small></div><button class="ts">건너뛰기</button>`;document.body.appendChild(b);b.querySelector('.ts').onclick=()=>tutSkip()}return b}
function tutSay(html,prog){const b=tutBox();b.classList.add('on');b.querySelector('p').innerHTML=html;b.querySelector('small').textContent=prog||'';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');sfx('click')}
function tutHL(sel){document.querySelectorAll('.tutHL').forEach(e=>e.classList.remove('tutHL'));if(!sel)return;document.querySelectorAll(sel).forEach((e,i)=>{if(i<(sel.includes(',')?4:1))e.classList.add('tutHL')})}
function tutHide(){const b=$('tutBox');if(b)b.classList.remove('on');tutHL(null)}
function tutDummies(n,r){for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*.7;spawnE('lesser',G.px+Math.cos(a)*r,G.py+Math.sin(a)*r);const e=G.en[G.en.length-1];e.sp=0;e.dmg=0;e.xp=0;e.dummy=1;e.hp=e.mhp=Math.max(30,e.mhp*1.5)}}
function tutHorde(n){for(let i=0;i<n;i++){const a=i/n*TAU;spawnE(i%3?'lesser':'bat',G.px+Math.cos(a)*260,G.py+Math.sin(a)*200);const e=G.en[G.en.length-1];e.dmg*=.3}}
function tutAlive(){return G.en.filter(e=>e.dummy&&!e.dead).length}

function tutStart(){META.tutOld=META.opt.manual;META.tutAk=META.opt.ak;META.opt.ak={};META.opt.manual=true;saveM();const hk=META.hu[META.sel.hk]&&META.hu[META.sel.hk].have?META.sel.hk:'kaede';
 startRun(0,hk,{cb:()=>{G.tut={i:-1,mv:0,lx:G.px,ly:G.py,dash:0,sk:0,u:{q:0,e:0}};G.mis=[];G.misDone=[];misHud();G.en.length=0;msg('수련장',2);G.dq.push({t:.8,f:()=>tutNext()})}})}
function tutNext(){const T=G.tut;T.i++;const s=TUTC[T.i];if(!s)return;s.go&&s.go();tutSay(s.t(),`수련 ${Math.min(T.i+1,TUTC.length-1)} / ${TUTC.length-1}`);tutHL(s.hl)}
function tutUpd(dt){const T=G&&G.tut;if(!T||T.i<0||G.over)return;T.mv+=Math.hypot(G.px-T.lx,G.py-T.ly);T.lx=G.px;T.ly=G.py;
 
 const s=TUTC[T.i];if(s&&!T.wait&&s.ok()){T.wait=1;sfx('lvl');toast('좋다!');G.dq.push({t:.9,f:()=>{T.wait=0;tutNext()}})}}
function tutCombatEnd(){if(!G||G.over)return;G.over=true;G.paused=true;META.gold+=TUTR.gold;META.stones+=TUTR.stones;const g=rollGear(5);META.inv.push(g);META.tut=1;META.opt.manual=META.tutOld!==undefined?META.tutOld:META.opt.manual;if(META.tutAk)META.opt.ak=META.tutAk;delete META.tutOld;delete META.tutAk;saveM();tutHide();petEnd&&petEnd();
 modal('수련 완료',`<p>금화 +${TUTR.gold} · 각성석 +${TUTR.stones}</p>${gearLine(g)}<p class="mute" style="margin-top:10px">본부에서 받은 것을 써 보자.</p>`,[['본부로',()=>{closeM();show('hub');hubTab('lobby');tutHubStart()},'red']])}
function tutHubStart(){TH.i=0;TH.on=1;tutHubShow()}
const TH={i:0,on:0,t:0};
function tutHubShow(){const s=TUTH[TH.i];if(!s){TH.on=0;tutHide();toast('수련 끝! 이제 출진하자');return}tutSay(s.t(),`본부 ${TH.i+1} / ${TUTH.length}`)}
setInterval(()=>{if(!TH.on)return;const s=TUTH[TH.i];if(!s)return;const sel=typeof s.sel==='function'?s.sel():s.sel;tutHL(sel);if(s.ok()){TH.i++;sfx('lvl');tutHubShow()}},300);
function tutSkip(){if(G&&G.tut&&!G.over){META.tut=1;META.opt.manual=META.tutOld!==undefined?META.tutOld:META.opt.manual;if(META.tutAk)META.opt.ak=META.tutAk;delete META.tutOld;delete META.tutAk;saveM();G.over=true;G.paused=true;tutHide();petEnd&&petEnd();show('hub');hubTab('lobby');return}TH.on=0;META.tut=1;saveM();tutHide()}

// ---------- 새 콘텐츠: 돌진 귀신 · 정예 특성 · 귀신 행렬 ----------
// 돌진 귀신: 가까우면 멈춰서 빨간 경고선 → 직선 돌진 → 숨 고르기
function chargerAI(e,d,dx,dy,dt,spd){if(e.cs===undefined){e.cs=0;e.cT=1+R()*2}
 if(e.cs===0){e.cT-=dt;if(e.cT>0||d>380||spd===0)return false;e.cs=1;e.cT=.75;e.ca=Math.atan2(dy,dx);sfx('warn');return true}
 if(e.cs===1){e.cT-=dt;e.ph+=dt*20;if(e.cT<=0){e.cs=2;e.cT=.6}return true}
 if(e.cs===2){e.cT-=dt;if(spd>0){const v=600*(e.s.chill?.5:1);e.x+=Math.cos(e.ca)*v*dt;e.y+=Math.sin(e.ca)*v*dt}if(e.cT<=0){e.cs=0;e.cT=1.6+R()}return true}
 return false}
// 귀신 행렬: 한 방향에서 줄지어 몰려온다
function procession(types){const a=R()*TAU,dir=['동','남','서','북'][Math.round(((a%TAU)+TAU)%TAU/(Math.PI/2))%4],t=pick(types.filter(x=>x!=='giant'))||'lesser';
 msg(`귀신 행렬 · ${dir}쪽`,2);sfx('warn');G.prW={a,t0:G.t};
 G.dq.push({t:1.6,f:()=>{if(G.over)return;const n=(G.sgT=G.t+12,Math.round(Math.min(24,10+G.t/60*1.5)*actN())),d=Math.max(VW,VH)*.62+60,cx0=G.px+Math.cos(a)*d,cy0=G.py+Math.sin(a)*d,px=-Math.sin(a),py=Math.cos(a);
  for(let i=0;i<n;i++){const row=i%3,col=Math.floor(i/3)-Math.floor(n/6);spawnE(t,cx0+px*col*34+Math.cos(a)*row*30,cy0+py*col*34+Math.sin(a)*row*30)}}})}
// 화면 표시: 행렬 방향 화살표, 정예 특성 이름·보호막
const ETRN={fast:['가속','#7af0ff'],shield:['보호막','#9ad8ff'],leech:['흡혈','#ff5a6a']};
function newDraw(){if(!G)return;cx.save();
 if(G.prW&&G.t-G.prW.t0<3){const a=G.prW.a,r=Math.min(VW,VH)*.36,x=G.px+Math.cos(a)*r,y=G.py+Math.sin(a)*r,k=.5+.5*Math.sin(G.t*14);cx.translate(x,y);cx.rotate(a+Math.PI);cx.globalAlpha=.55+.4*k;cx.fillStyle='#ff3a2a';cx.beginPath();cx.moveTo(34,0);cx.lineTo(-14,-24);cx.lineTo(-4,0);cx.lineTo(-14,24);cx.closePath();cx.fill()}
 for(const e of G.en){if(e.dead||e.type!=='charger'||e.cs!==1)continue;const L=380,k=1-e.cT/.75,y0=e.y+(e.scl?(e.fo||59)*e.scl*.6:0),x1=e.x+Math.cos(e.ca)*L,y1=y0+Math.sin(e.ca)*L;cx.globalAlpha=.25+.25*k;cx.strokeStyle='#ff2a1a';cx.lineCap='round';cx.lineWidth=34;cx.beginPath();cx.moveTo(e.x,y0);cx.lineTo(x1,y1);cx.stroke();cx.globalAlpha=.9;cx.lineWidth=3;cx.strokeStyle='#ffd0c0';cx.beginPath();cx.moveTo(e.x,y0);cx.lineTo(e.x+(x1-e.x)*k,y0+(y1-y0)*k);cx.stroke()}
 cx.restore();cx.save();cx.font='bold 13px sans-serif';cx.textAlign='center';
 for(const e of G.en){if(e.dead||!e.elite||!e.trait)continue;if(Math.abs(e.x-G.px)>VW/2+60||Math.abs(e.y-G.py)>VH/2+60)continue;const T=e.trait2?[ETRN[e.trait][0]+'·'+ETRN[e.trait2][0],'#ffb0ff']:ETRN[e.trait],top=e.y-(e.scl?(e.hh||60)*1.25:e.r*2)-8;
  up(e.y);cx.globalAlpha=1;cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.8)';cx.strokeText(T[0],e.x,top);cx.fillStyle=T[1];cx.fillText(T[0],e.x,top);
  if(e.shd>0){cx.globalAlpha=.35+.25*Math.sin(G.t*6);cx.strokeStyle='#9ad8ff';cx.lineWidth=4;cx.beginPath();cx.ellipse(e.x,e.y+(e.scl?10:0),(e.hw||e.r)*1.25,(e.hh||e.r)*1.05,0,0,TAU);cx.stroke()}dn(e.y)}
 cx.restore()}
{const _cd=casterDraw;casterDraw=function(){_cd();newDraw()}}

// ---------- 분위기: 달밤 조명(빛 구멍) · 안개 ----------
const LM={};
function fogSpr(){if(LM.fog)return LM.fog;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=seeded(99);for(let i=0;i<14;i++){const px=60+r()*136,py=60+r()*136,rad=40+r()*70,g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,'rgba(190,200,235,.22)');g.addColorStop(1,'rgba(190,200,235,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}x.globalCompositeOperation='destination-in';const m=x.createRadialGradient(128,128,20,128,128,128);m.addColorStop(0,'#000');m.addColorStop(.7,'rgba(0,0,0,.6)');m.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,256,256);return LM.fog=c}
function holeSpr(){if(LM.h)return LM.h;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000');g.addColorStop(.55,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return LM.h=c}
function lightPass(camX,camY){if(!G||META.opt.lowfx||QL>=3)return;const W=innerWidth,H=innerHeight,q=6,w=Math.ceil(W/q),h=Math.ceil(H/q),k=ZOOM*Math.max(1,G.camZ||1),T=G.t;
 if(!LM.c||LM.c.width!==w||LM.c.height!==h){LM.c=document.createElement('canvas');LM.c.width=w;LM.c.height=h;LM.x=LM.c.getContext('2d')}
 const x=LM.x,sx=v=>(v-camX)*k/q,sy=v=>(v-camY)*k*TL/q,dark=G.st.fx==='snow'?'rgba(10,18,40,.24)':G.st.fx==='ember'?'rgba(25,6,10,.28)':'rgba(6,10,30,.34)';
 x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);x.fillStyle=dark;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';
 const hs=holeSpr(),hole=(wx,wy,r,a)=>{const X=sx(wx),Y=sy(wy),R=r*k/q;if(X<-R||Y<-R||X>w+R||Y>h+R||a<=0)return;x.globalAlpha=Math.min(1,a);x.drawImage(hs,X-R,Y-R,R*2,R*2)};
 hole(G.px,G.py,330,1);
 const L=[],CH=520;for(let i=Math.floor((camX-200)/CH);i<=Math.floor((camX+VW+200)/CH);i++)for(let j=Math.floor((camY-200)/CH);j<=Math.floor((camY+VH+300)/CH);j++)for(const o of obsChunk(i,j))if(o.kind==='lantern')L.push(o);
 const lampY=o=>o.y-56-4/TL;for(const o of L)hole(o.x,lampY(o),230+Math.sin(T*9+o.x)*8,.9);
 for(const p of G.pools)if(p.el==='fire'||p.el==='blood')hole(p.x,p.y,p.r*1.6,.55);
 for(const f of G.eff)if(f.k==='boom'||f.k==='nova'||f.k==='slam'||f.k==='sky')hole(f.x,f.y,(f.r||60)*1.7,f.t/f.T);
 let n=0;for(const p of G.pr){if(n++>40)break;hole(p.x,p.y,70,.45)}
 if(G.boss)hole(G.boss.x,G.boss.y,180,.5);
 x.globalAlpha=1;
 cx.save();cx.setTransform(DPR,0,0,DPR,0,0);cx.imageSmoothingEnabled=true;cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.drawImage(LM.c,0,0,w*q,h*q);
 // 등불의 따뜻한 빛
 cx.globalCompositeOperation='lighter';for(const o of L){const X=(o.x-camX)*k,Y=(lampY(o)-camY)*k*TL,R=150*k;if(X<-R||Y<-R||X>W+R||Y>H+R)continue;cx.globalAlpha=.22+Math.sin(T*11+o.y)*.04;cx.drawImage(glowSpr('rgba(255,160,80,.8)',128),X-R,Y-R,R*2,R*2)}
 // 낮게 깔린 안개 (천천히 흐름)
 if(QL<1){ cx.globalCompositeOperation='source-over';const fs=fogSpr(),FS=680;for(let i=Math.floor((camX-FS)/FS);i<=Math.floor((camX+VW)/FS)+1;i++)for(let j=Math.floor((camY-FS)/FS);j<=Math.floor((camY+VH)/FS)+1;j++){const r=seeded((i*928371)^(j*192837)),ox=r()*FS+T*14,oy=r()*FS,X=(i*FS+ox-camX)*k,Y=(j*FS+oy-camY)*k*TL,S=(380+r()*260)*k;cx.globalAlpha=(G.st.fx==='snow'?.1:.18)+r()*.12;cx.drawImage(fs,X-S/2,Y-S/2,S,S*.55)}}
 cx.restore()}

// ---------- 적 탄은 모든 효과 위에 또렷하게 ----------
function ebTop(){for(const q of G.eb){up(q.y);const r=q.r*Math.min(1,.55+(q.age||0)*2.2),vy1=q.vy*TL,sp=Math.hypot(q.vx,vy1)||1,ux=q.vx/sp,uy=vy1/sp,L=Math.min(34,(q.age||0)*160),sz=r*2.4;// 크기 고정 + 꼬리: 날아오는 길이 보이게
  if(L>4){cx.globalAlpha=.4;cx.strokeStyle=q.c;cx.lineCap='round';cx.lineWidth=r*1.3;cx.beginPath();cx.moveTo(q.x-ux*L,q.y-uy*L);cx.lineTo(q.x,q.y);cx.stroke()}
  cx.globalCompositeOperation='lighter';cx.globalAlpha=.85;cx.drawImage(glowSpr(q.c,48),q.x-sz,q.y-sz,sz*2,sz*2);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle='#1a0410';cx.beginPath();cx.arc(q.x,q.y,r+2.5,0,TAU);cx.fill();cx.fillStyle=q.c;cx.beginPath();cx.arc(q.x,q.y,r,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(q.x,q.y,r*.5,0,TAU);cx.fill();dn(q.y)}}

/* ================= v8: 출진 화면 배치 · 결과 화면 · 불러오기 · 소품 ================= */
// 출진 화면: 왼쪽 두루마리 / 오른쪽 준비 / 출진 버튼은 항상 보이게
{const pg0=paneGo;paneGo=function(){pg0();const hp=$('hpane'),sw=hp.querySelector('.scroll-wrap'),go=$('goRun');if(!sw||!go||hp.querySelector('.golay'))return;
 const lay=document.createElement('div'),side=document.createElement('div');lay.className='golay';side.className='goside';hp.insertBefore(lay,sw);const cards=[...hp.children].filter(e=>e.classList.contains('card')),bar=go.parentNode;lay.append(sw,side);cards.forEach(c=>{c.style.marginTop='';side.append(c)});bar.className='gobar';bar.removeAttribute('style');go.removeAttribute('style');side.append(bar)}}

// 결과 화면: 무기별 피해, 쓰러뜨린 적, 다음에 할 일
function dmgHtml(){const L=Object.entries(G.dlog||{}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),tot=L.reduce((a,x)=>a+x[1],0);if(!tot)return'';
 const nm=k=>WP[k]?WP[k].n:k==='dot'?'화상·출혈':k==='ult'?'오의':'베기·고유 기술',mx=L[0][1];
 return`<h3 class="serif rh">기술별 피해</h3><div class="dmg">${L.slice(0,7).map(([k,v])=>`<div><span>${nm(k)}</span><i><b style="width:${Math.max(2,v/mx*100)}%"></b></i><em>${v>=1e4?(v/1e4).toFixed(1)+'만':Math.round(v)} · ${Math.round(v/tot*100)}%</em></div>`).join('')}</div>`}
function trainNext(){let best=null;const sum=Object.values(META.trn).reduce((a,b)=>a+b,0);for(const r of TRN){const lv=META.trn[r[0]]||0;const max=r[3];if(typeof max==='number'&&lv>=max)continue;const c=Math.round(r[4]*(lv+1)*(1+.08*sum));if(c<=META.gold&&(!best||c<best))best=c}return best}
function endBtns(clear,st,after){const si=ST.indexOf(st),o=G.opts||{},hk=G.hk,again=()=>{closeM();startRun(si,hk,{diff:o.diff,arc:o.arc,chal:o.chal})},B=[];
 if(clear&&!st.endless&&ST[si+1]&&!ST[si+1].endless&&actOpen(si+1))B.push(['다음 막으로',()=>{closeM();META.sel.si=si+1;saveM();after(()=>{show('hub');hubTab('go')})},'red'],['다시',again],['본부로',()=>{closeM();after()}]);
 else B.push(['다시 도전',again,'red'],...(trainNext()?[['수련하기',()=>{closeM();show('hub');hubTab('train')}]]:[]),['본부로',()=>{closeM();after()}]);return B}

// 일시정지: 지금 목표를 다시 보여준다
function goalHtml(){if(!G||!G.mis||!G.mis.length)return'';return`<div class="card" style="margin-top:10px"><b>이번 막 목표</b><div class="goals"><div>칠야귀 ${esc(BOSS[G.st.boss].n)} 격파 ${G.boss?'· 지금 등장':`· ${fmt(Math.max(0,540-G.t))} 뒤 등장`}</div>${G.mis.map((m,i)=>`<div>${G.misDone[i]||(G.misOld>>i&1)?'✓':'◇'} ${esc(m.t)}</div>`).join('')}</div></div>`}

// 불러오기: 시작 화면에 필요한 것만 먼저, 나머지는 한가할 때 하나씩
function bootLoad(){const hk=META.hu[META.sel.hk]&&META.hu[META.sel.hk].have?META.sel.hk:'kaede';
 const first=[...new Set(['b_title','e_fx','i3_oni','i3_'+cosN(hk),'q_'+cosN(hk),'f_'+cosN(hk),'gr_grass'])];first.forEach(img);
 const bar=document.createElement('div');bar.id='boot';bar.innerHTML='<i></i>';$('title').append(bar);const t0=performance.now();
 const chk=()=>{const T=(typeof TF==='object'&&TF.im)?Object.values(TF.im):[],all=[...first.map(img),...T],n=all.filter(i=>i.complete).length;bar.firstChild.style.width=(n/Math.max(1,all.length)*100)+'%';if(n>=all.length||performance.now()-t0>30000){bar.classList.add('done');setTimeout(()=>bar.remove(),500);later()}else setTimeout(chk,120)};
 const later=()=>{const Q=['i3_spider','i3_foxe','bs_red_0','bs_red_1','b_ink','gr_bamboo','gr_stone','gr_ash','gr_snow','x_red','x_white','x_flower','x_armor','x_snow','x_many','x_moon','x_neon',...HK.filter(k=>META.hu[k].have).flatMap(k=>['i3_'+cosN(k),'h_'+cosN(k),'f_'+cosN(k)]),...(META.pet&&META.pet.sel?['p4_'+META.pet.sel]:[])].filter(k=>!first.includes(k));
  const nx=()=>{const k=Q.shift();if(!k)return;const i=img(k),go=()=>setTimeout(nx,60);if(i.complete)go();else{i.onload=go;i.onerror=go}};nx()};chk()}

// 소품: 단순 도형 대신 결·이끼·눈·그림자가 있는 그림
{const ps0=propSpr,lit=(x,w,h,a='rgba(150,175,230,.22)')=>{x.globalCompositeOperation='source-atop';let g=x.createLinearGradient(0,0,w,h*.4);g.addColorStop(0,a);g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'};
 const V={
  lantern(){const c=mk(60,110),x=c.getContext('2d'),r=seeded(31),st=(y0,y1,a,b)=>{const g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,'#6d6a70');g.addColorStop(.4,'#57545c');g.addColorStop(1,'#29272e');x.fillStyle=g;x.beginPath();return g};
   st(0,0,9,51);x.moveTo(9,109);x.lineTo(13,99);x.lineTo(47,99);x.lineTo(51,109);x.fill();st(0,0,22,38);x.moveTo(20,99);x.quadraticCurveTo(25,84,23,71);x.lineTo(37,71);x.quadraticCurveTo(35,84,40,99);x.fill();
   st(0,0,12,48);x.moveTo(17,71);x.lineTo(12,62);x.lineTo(48,62);x.lineTo(43,71);x.fill();st(0,0,16,44);x.fillRect(17,36,26,26);
   const f=x.createRadialGradient(30,50,1,30,50,15);f.addColorStop(0,'#fff0c4');f.addColorStop(.45,'#ffb95a');f.addColorStop(1,'#a8501c');x.fillStyle=f;x.beginPath();x.moveTo(22,60);x.lineTo(22,46);x.quadraticCurveTo(30,36,38,46);x.lineTo(38,60);x.fill();x.fillStyle='rgba(40,22,14,.85)';x.fillRect(29.2,40,1.6,20);x.fillRect(22,51,16,1.5);
   st(0,0,4,56);x.moveTo(3,35);x.quadraticCurveTo(18,31,25,19);x.lineTo(35,19);x.quadraticCurveTo(42,31,57,35);x.quadraticCurveTo(54,40,48,38);x.lineTo(12,38);x.quadraticCurveTo(6,40,3,35);x.fill();st(0,0,25,35);x.arc(30,14,5,0,TAU);x.fill();x.beginPath();x.moveTo(27,10);x.lineTo(30,3);x.lineTo(33,10);x.fill();
   x.globalCompositeOperation='source-atop';for(let i=0;i<120;i++){const px=r()*60,py=r()*110;if(px>20&&px<40&&py>36&&py<62)continue;x.fillStyle=r()<.35&&(py<40||py>94)?`rgba(84,112,66,${.2+r()*.4})`:`rgba(${r()<.4?'255,255,255':'0,0,0'},${r()*.13})`;x.beginPath();x.arc(px,py,.7+r()*2.2,0,TAU);x.fill()}
   x.fillStyle='rgba(255,170,80,.28)';x.fillRect(14,61,32,3);x.fillRect(12,35,36,3);x.globalCompositeOperation='source-over';return c},
  torii(){const c=mk(160,150),x=c.getContext('2d'),r=seeded(41),G=(a,b)=>{const g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,'#b3392c');g.addColorStop(.35,'#94271f');g.addColorStop(1,'#45100f');return g};
   for(const [a,b] of [[30,1],[116,-1]]){x.fillStyle=G(a,a+15);x.beginPath();x.moveTo(a+b*3,30);x.lineTo(a+14+b*3,30);x.lineTo(a+14,142);x.lineTo(a,142);x.fill();x.fillStyle='#1b1517';x.fillRect(a-3,136,20,13)}
   let g=x.createLinearGradient(0,54,0,64);g.addColorStop(0,'#b23a2d');g.addColorStop(1,'#5a1614');x.fillStyle=g;x.fillRect(14,54,132,10);x.fillStyle='#7c1f1a';x.fillRect(73,40,14,15);x.fillStyle='#d2a95a';x.fillRect(75,42,10,11);
   g=x.createLinearGradient(0,30,0,42);g.addColorStop(0,'#b8402f');g.addColorStop(1,'#64191a');x.fillStyle=g;x.beginPath();x.moveTo(5,30);x.quadraticCurveTo(80,40,155,30);x.lineTo(152,39);x.quadraticCurveTo(80,49,8,39);x.fill();
   g=x.createLinearGradient(0,16,0,34);g.addColorStop(0,'#4a3f44');g.addColorStop(1,'#151013');x.fillStyle=g;x.beginPath();x.moveTo(0,16);x.quadraticCurveTo(80,32,160,16);x.lineTo(157,30);x.quadraticCurveTo(80,41,3,30);x.fill();
   x.globalCompositeOperation='source-atop';for(let i=0;i<150;i++){const px=r()*160,py=16+r()*134;x.fillStyle=`rgba(${r()<.25?'255,220,190':'20,6,6'},${r()*.2})`;x.fillRect(px,py,.8+r()*1.4,4+r()*15)}for(let i=0;i<30;i++){x.fillStyle=`rgba(80,104,62,${.15+r()*.35})`;x.beginPath();x.arc(r()<.5?30+r()*15:115+r()*15,118+r()*30,1+r()*3,0,TAU);x.fill()}x.globalCompositeOperation='source-over';
   x.strokeStyle='#d8cba4';x.lineWidth=3;x.beginPath();x.moveTo(42,68);x.quadraticCurveTo(80,84,118,68);x.stroke();x.fillStyle='#ece6d2';for(const u of [54,72,90,106]){const y=69+7*(1-((u-80)/38)**2);x.beginPath();x.moveTo(u,y);x.lineTo(u+5,y+5);x.lineTo(u+1,y+7);x.lineTo(u+6,y+15);x.lineTo(u-3,y+7);x.lineTo(u+1,y+5);x.fill()}lit(x,160,150);return c},
  bamboo(){const c=mk(56,240),x=c.getContext('2d'),r=seeded(53);for(let i=0;i<3;i++){const a=8+i*15,k=(r()-.5)*7,X=y=>a+k*(1-y/240);const w=8-i%2*1.6;for(let y=240,n=0;y>0;n++){const h=34+r()*12,t=Math.max(0,y-h),g=x.createLinearGradient(X(y),0,X(y)+w,0),q=i===2?.72:1;g.addColorStop(0,`rgb(${92*q|0},${122*q|0},${66*q|0})`);g.addColorStop(.35,`rgb(${70*q|0},${100*q|0},${54*q|0})`);g.addColorStop(1,`rgb(${26*q|0},${42*q|0},${28*q|0})`);x.fillStyle=g;x.beginPath();x.moveTo(X(y),y);x.lineTo(X(t),t);x.lineTo(X(t)+w,t);x.lineTo(X(y)+w,y);x.fill();x.fillStyle='rgba(16,24,14,.75)';x.fillRect(X(t)-.8,t,w+1.6,2);x.fillStyle='rgba(206,222,170,.35)';x.fillRect(X(t)-.8,t+2,w+1.6,1.2);
     if(t<170&&r()<.75)for(let j=0;j<5;j++){const d=r()<.5?-1:1,L=13+r()*12,A=.2+r()*.7,sx=X(t)+w/2;x.fillStyle=`rgb(${50+r()*34|0},${84+r()*36|0},${42+r()*18|0})`;x.beginPath();x.moveTo(sx,t);x.quadraticCurveTo(sx+d*L*.6,t+L*A*.2-3,sx+d*L,t+L*A);x.quadraticCurveTo(sx+d*L*.4,t+L*A*.7,sx,t);x.fill()}y=t}}lit(x,56,240);return c},
  rock(){const c=mk(92,66),x=c.getContext('2d'),r=seeded(17);const P=[[6,60],[10,38],[24,20],[42,10],[60,14],[78,30],[87,60]];x.fillStyle='#3a3940';x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();
   x.fillStyle='#4b4a54';x.beginPath();x.moveTo(24,20);x.lineTo(42,10);x.lineTo(60,14);x.lineTo(50,34);x.lineTo(30,38);x.closePath();x.fill();x.fillStyle='#2c2b32';x.beginPath();x.moveTo(60,14);x.lineTo(78,30);x.lineTo(87,60);x.lineTo(56,60);x.lineTo(50,34);x.closePath();x.fill();
   x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1.2;for(const L of [[30,38,24,60],[50,34,56,60],[38,48,46,56]]){x.beginPath();x.moveTo(L[0],L[1]);x.lineTo(L[2],L[3]);x.stroke()}
   x.globalCompositeOperation='source-atop';for(let i=0;i<70;i++){x.fillStyle=r()<.35?`rgba(86,112,70,${.2+r()*.4})`:`rgba(${r()<.5?'255,255,255':'0,0,0'},${r()*.09})`;x.beginPath();x.arc(8+r()*76,10+r()*r()*52,1+r()*3.4,0,TAU);x.fill()}x.globalCompositeOperation='source-over';lit(x,92,66);return c},
  pine(){const c=mk(130,190),x=c.getContext('2d'),r=seeded(5);x.fillStyle='#3a2620';x.beginPath();x.moveTo(59,190);x.lineTo(62,96);x.lineTo(68,96);x.lineTo(72,190);x.fill();
   for(let t=0;t<6;t++){const y=150-t*25,w=56-t*8.4;for(let i=0;i<46;i++){const u=r()*2-1,px=65+u*w,py=y+Math.abs(u)*15+r()*7,l=12+r()*9;x.strokeStyle=`rgb(${20+r()*18|0},${50+t*5+r()*22|0},${44+r()*18|0})`;x.lineWidth=2.6;x.beginPath();x.moveTo(px*.86+65*.14,py-l*.75);x.lineTo(px+u*4,py+3);x.stroke()}
    for(let i=0;i<20;i++){const u=r()*2-1;x.fillStyle=`rgba(236,244,255,${.55+r()*.4})`;x.beginPath();x.ellipse(65+u*w*.86,y+Math.abs(u)*13-5+r()*4,5+r()*6,2+r()*2,u*.5,0,TAU);x.fill()}}
   lit(x,130,190,'rgba(170,200,255,.25)');return c},
  grave(){const c=mk(52,76),x=c.getContext('2d'),r=seeded(9);x.fillStyle='#4c4a50';x.fillRect(4,64,44,10);x.fillStyle='#5b5960';x.fillRect(8,56,36,9);x.fillStyle='#625f67';x.beginPath();x.moveTo(13,57);x.lineTo(13,14);x.quadraticCurveTo(26,2,39,14);x.lineTo(39,57);x.fill();
   x.fillStyle='rgba(16,12,18,.8)';x.font='700 15px "Yuji Syuku",serif';x.textAlign='center';x.fillText('鎮',26,28);x.fillText('魂',26,45);x.globalCompositeOperation='source-atop';for(let i=0;i<46;i++){x.fillStyle=r()<.4?`rgba(84,108,66,${.2+r()*.4})`:`rgba(0,0,0,${r()*.16})`;x.beginPath();x.arc(r()*52,30+r()*46,1+r()*2.6,0,TAU);x.fill()}x.globalCompositeOperation='source-over';
   x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1;x.beginPath();x.moveTo(36,12);x.lineTo(31,22);x.lineTo(34,30);x.stroke();lit(x,52,76);return c},
  tree(){const c=mk(320,260),x=c.getContext('2d'),r=seeded(23);x.strokeStyle='#33211f';x.lineCap='round';const br=(px,py,a,l,w)=>{const ex=px+Math.cos(a)*l,ey=py+Math.sin(a)*l;x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.25)*l*.5,py+Math.sin(a+.25)*l*.5,ex,ey);x.stroke();if(w>2.2){br(ex,ey,a-.5-r()*.3,l*.74,w*.62);br(ex,ey,a+.42+r()*.35,l*.7,w*.58)}else E.push([ex,ey]);if(w<8)E.push([(px+ex)/2,(py+ey)/2-6])},E=[];br(160,258,-Math.PI/2-.04,70,16);
   for(const pass of [0,1,2])for(const [ex,ey] of E)for(let i=0;i<26;i++){const a=r()*TAU,d=r()*Math.sqrt(r())*36,px=ex+Math.cos(a)*d,py=ey+Math.sin(a)*d*.72;x.fillStyle=pass===0?`rgba(150,72,104,${.35})`:pass===1?`rgba(226,140,168,${.6})`:`rgba(255,206,222,${.75})`;x.beginPath();x.ellipse(px-pass*1.2,py-pass*2,pass===0?5.5:3.4,pass===0?4.4:2.5,a,0,TAU);if(pass<2||r()<.5)x.fill()}
   lit(x,320,260,'rgba(200,205,255,.2)');return c}};
 propSpr=function(k){if(!V[k])return ps0(k);if(SPR['p'+k])return SPR['p'+k];return SPR['p'+k]=V[k]()}}

/* ================= v8.1: 최적화 ================= */
// QL: 0 최고 → 3 가벼움. 실제 프레임이 밀리면 스스로 내려가고, 여유가 있으면 다시 올린다
const PF={d:[],warm:0,try:null,lock:0,n:0,s:0,w:0,last:0,hold:0,ups:0,fps:60,easy:0};
function setQ(q){QL=q;const qs=[1,1,.9,.75][q];PF.qs=qs}
// 해상도는 그리기 직전에 바꾼다 (그린 뒤 바꾸면 한 프레임 까맣게 지워진다)
function applyQ(){if(PF.qs&&window.__qs!==PF.qs){window.__qs=PF.qs;resize()}}
const WQ={g:null,q:[]};
// 이번 막에 나올 귀신 색을 미리 조금씩 입혀 둔다 (첫 등장 때 끊기거나 색이 늦게 입혀지지 않게)
function warmTick(){if(WQ.g!==G){WQ.g=G;WQ.q=[];stTypes();const L=[...(G._types||[]),'wisp'].reverse();for(const t of L){const E=S3E[t];if(!E||!E.tint||!s3Ready(E.k))continue;const S=S3[E.k],M=S.m,BB=S3BB[S.img],tn=eTint(E.tint);for(const an of['die','atk','run']){const A=M.anims[an];if(!A)continue;for(let d=0;d<5;d++)for(let f=0;f<A.F;f++){const b=BB&&BB[A.row+d]&&BB[A.row+d][f];if(b)WQ.q.push([S,tn,f*M.W+b[0],(A.row+d)*M.H+b[1],b[2]-b[0],b[3]-b[1]])}}}}
 for(let i=0;i<5&&WQ.q.length;i++){const j=WQ.q[WQ.q.length-1];if(!tintFrame(j[0],img(j[0].img),j[1],j[2],j[3],j[4],j[5]))break;WQ.q.pop()}}
function perfTick(now,work){try{warmTick()}catch(e){WQ.q=[]}const d=now-PF.last;PF.last=now;if(d>400||d<=0)return;PF.n++;PF.s+=d;PF.w+=work;PF.d.push(d);if(PF.s<1000)return;const f=1000*PF.n/PF.s,w=PF.w/PF.n,m=PF.d.sort((a,b)=>a-b)[PF.d.length>>1];PF.fps=f;PF.n=PF.s=PF.w=0;PF.d=[];fpsHud(f);
 // 화질은 정말 느릴 때만, 낮춰서 빨라질 때만 낮춘다. 불러오느라 잠깐 끊긴 것은 세지 않고, 눈에 덜 띄는 것(안개·입자)부터 뺀 뒤 해상도는 마지막에 건드린다
 if(META.opt.fixq||META.opt.lowfx){if(QL)setQ(0);return}if(G.paused)return;if(PF.g!==G){PF.g=G;PF.warm=0;PF.try=null}if(PF.warm++<6)return;if(PF.lock>0)PF.lock--;if(PF.wait>0){PF.wait--;return}
 if(PF.try){const t=PF.try;PF.try=null;if(m>t.m*.92){setQ(t.q);PF.lock=90;PF.hold=0;return}}
 if(m>19.5){PF.easy=0;if(++PF.hold>=3&&QL<3&&!PF.lock&&!(window.GPUFX&&GPUFX.q>1)){PF.hold=0;PF.try={q:QL,m};PF.wait=2;setQ(QL+1)}}else{PF.hold=0;if(QL>0&&m<17.6){if(++PF.easy>=12&&PF.ups<4){PF.easy=0;PF.ups++;PF.wait=2;setQ(QL-1)}}else PF.easy=0}}
function fpsHud(f){let e=$('fps');if(!META.opt.fps){e&&e.remove();return}if(!e){e=document.createElement('div');e.id='fps';$('game').append(e)}e.textContent=Math.round(f)+' FPS'+(QL?` · 화질 ${['최고','높음','중간','낮음'][QL]}`:'')}
// 적 발밑 그림자와 붉은 귀기를 한 장으로 합쳐 한 번에 그린다
const UND={};
function underSpr(t){if(UND[t])return UND[t];const c=document.createElement('canvas');c.width=96;c.height=120;const x=c.getContext('2d'),rg=t===1?'150,96,230':t===2?'255,170,60':'205,66,48';x.save();x.translate(48,58);x.scale(1,1.2);let g=x.createRadialGradient(0,0,0,0,0,46);g.addColorStop(0,`rgba(${rg},${t===2?.4:.13})`);g.addColorStop(.6,`rgba(${rg},${t===2?.13:.05})`);g.addColorStop(1,`rgba(${rg},0)`);x.fillStyle=g;x.fillRect(-48,-50,96,100);x.restore();
 x.save();x.translate(48,104);x.scale(1,.3);g=x.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.7,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-32,-32,64,64);x.restore();return UND[t]=c}
let UNC=0;function enemyUnder(){const a=underSpr(0),b=underSpr(1),c=underSpr(2),crowd=UNC>150||QL>=2;let n=0;for(const e of G.en){if(e.dead||!onScreen(e))continue;n++;up(e.y);const E3=e.scl!==undefined,ft=E3?e.y+(e.fo||49)*e.scl:e.y+e.r*1.05,hw=Math.max(e.hw||0,e.r)*1.55,h=(ft-e.y+(e.hh||e.r)*1.25)*1.15;if(crowd&&!e.elite&&e.type!=='caster')cx.drawImage(a,16,92,64,26,e.x-hw*.62,ft-9,hw*1.24,18);else cx.drawImage(e.elite?c:e.type==='caster'?b:a,e.x-hw,ft-h*.866,hw*2,h);dn(e.y)}UNC=n}
// 소품 발밑: 땅에 닿는 그늘과 풀포기를 한 장으로 그려 두고 깔아 준다
const PSH={rock:[84,17],grave:[46,13],lantern:[46,13],pine:[62,18],tree:[74,19],bamboo:[50,13]};
function propSh(k,sp,x,y){const D=k==='torii'?[[-43,30],[43,30]]:[[0,(PSH[k]||[sp.width*.7,14])[0]]],h=(PSH[k]||[0,11])[1];for(const [d,w] of D)cx.drawImage(contactSpr(),x+d-w*.72,y-h*.86-3,w*1.44,h*1.7)}
function contactSpr(){if(SPR._ct)return SPR._ct;const c=mk(128,40),x=c.getContext('2d'),r=seeded(71);x.save();x.translate(64,20);x.scale(1,.31);const q=x.createRadialGradient(0,0,8,0,0,62);q.addColorStop(0,'rgba(2,2,8,.72)');q.addColorStop(.6,'rgba(2,2,8,.42)');q.addColorStop(1,'rgba(2,2,8,0)');x.fillStyle=q;x.fillRect(-64,-64,128,128);x.restore();for(let i=0;i<26;i++){const a=22+r()*84,b=20+Math.sqrt(Math.max(0,1-((a-64)/46)**2))*9*(r()*.6+.5);x.strokeStyle=`rgba(${58+r()*34|0},${66+r()*34|0},${50+r()*20|0},.5)`;x.lineWidth=1.3;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+(r()-.5)*4,b-4,a+(r()-.5)*9,b-5-r()*6);x.stroke()}return SPR._ct=c}
// 앞쪽 소품: 달밤 색을 미리 입혀 둔 그림
function propDim(k,sp){if(META.opt.lowfx||k==='lantern')return sp;const key='d'+k;if(SPR[key])return SPR[key];const c=document.createElement('canvas');c.width=sp.width;c.height=sp.height;const x=c.getContext('2d');x.drawImage(sp,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,30,.26)';x.fillRect(0,0,c.width,c.height);return SPR[key]=c}
const GF={};function groundFill(st){if(GF.id!==st.id){GF.id=st.id;GF.p=cx.createPattern(groundPat(st),'repeat')}return GF.p}
const VG={};function vignette(W,H,dk,lr){const k=W+'x'+H+(dk?1:0);if(VG.k!==k){const w=Math.ceil(W/8),h=Math.ceil(H/8),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.scale(1/8,1/8);const g=x.createRadialGradient(W/2,H/2,lr*.35,W/2,H/2,Math.max(W,H)*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,dk?'rgba(0,0,0,.97)':'rgba(5,2,6,.72)');x.fillStyle=g;x.fillRect(0,0,W+8,H+8);VG.k=k;VG.c=c}const s=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=true;cx.drawImage(VG.c,0,0,W,H);cx.imageSmoothingEnabled=s}
// 경험 구슬: 너무 많으면 가까운 구슬에 합친다 (경험치 총량은 그대로)
function addGem(x,y,v,c){const L=G.gm;if(L.length>140){let b=null,bd=90*90;for(let i=L.length-1,n=0;i>=0&&n<70;i--,n++){const g=L[i];if(g.pull)continue;const d=(g.x-x)**2+(g.y-y)**2;if(d<bd){bd=d;b=g}}if(b){b.v+=v;b.c=Math.max(b.c,c);return}}L.push({x,y,v,c})}
// 이긴 뒤 한 단계 어렵게
{const eb0=endBtns;endBtns=function(clear,st,after){const B=eb0(clear,st,after);if(clear&&G.diff<DIF.length-1){const nd=G.diff+1,o=G.opts||{},hk=G.hk,si=ST.indexOf(st);B.splice(B.length-1,0,[DIF[nd].n+'으로 다시',()=>{closeM();META.sel.diff=nd;saveM();startRun(si,hk,{diff:nd,arc:o.arc,chal:o.chal})}])}return B}}
// 대사 음성 목록 (자동 생성: vv/pack.py) — 파일: {화자|일본어: [시작,길이]}
const BARKU={"kaede":[["start","灯は、消させない！","등불은 꺼뜨리지 않아!"],["boss","父さんの刀、見せてあげる！","아버지의 칼, 보여 줄게!"]],"ren":[["start","瞬きするなよ。","눈 깜빡이지 마라."],["boss","遅い。もう斬った。","느려. 이미 베었다."]],"shizuku":[["start","静かに、終わらせます。","조용히 끝내겠어요."],["boss","誰も、傷つけさせません！","아무도 다치게 두지 않아요!"]],"akane":[["start","私の後ろにいろ！","내 뒤에 있어!"],["boss","真正面から、叩き割る！","정면에서 쪼개 주지!"]],"genzo":[["start","風より先に、斬る！","바람보다 먼저 벤다!"],["boss","花が散る前に、終わらせるぜ。","꽃이 지기 전에 끝내 주지."]],"yuki":[["start","…凍えてもらうよ。","…얼어붙게 해 줄게."],["boss","その息ごと、凍らせる。","그 숨결까지 얼릴 거야."]],"haru":[["start","お薬の時間だよ！","약 먹을 시간이야!"],["boss","大きい患者さんだね！","커다란 환자네!"]],"kage":[["start","…影に、沈め。","…그림자에 가라앉아라."],["boss","…首、もらう。","…목, 받아 간다."]],"tsubaki":[["start","迷った魂さん、こっちですよ。","길 잃은 영혼들, 이쪽이에요."],["boss","あなたも、送ってあげます。","당신도 보내 드릴게요."]]};
const VMAN={"v_boss2":{"b_red|T":[0.1,1.47],"b_red|R":[1.68,2.21],"b_white|T":[4.0,1.39],"b_white|R":[5.5,2.09],"b_flower|T":[7.7,2.26],"b_flower|R":[10.07,1.9],"b_armor|T":[12.08,2.27],"b_armor|R":[14.46,2.67],"b_snow|T":[17.24,1.95],"b_snow|R":[19.3,2.15],"b_many|T":[21.56,1.98],"b_many|R":[23.65,2.05],"b_moon|T":[25.81,1.99],"b_moon|R":[27.91,2.61],"b_neon|T":[30.64,1.81],"b_neon|R":[32.56,2.5]},"v_kaede":{"kaede|行くよ！":[0.1,0.62],"kaede|夜は、私たちが守る！":[0.79,1.76],"kaede|さあ、始めようか。":[2.62,0.95],"kaede|来たな…！":[3.64,0.68],"kaede|お前が七夜鬼か！":[4.39,1.03],"kaede|終わりだ！":[5.5,0.65],"kaede|安らかに眠れ。":[6.21,1.01],"kaede|まだ…倒れない！":[7.29,1.14],"kaede|こんなところで！":[8.5,1.0],"kaede|刃が…目覚めた！":[9.57,1.24],"kaede|これが、本当の力！":[10.88,1.39],"kaede|もっと強く！":[12.34,0.67],"kaede|まだまだ！":[13.08,0.71],"kaede|見えた！":[13.86,0.58],"kaede|灯は、消させない！":[14.51,1.42],"kaede|父さんの刀、見せてあげる！":[16.0,1.68],"kaede|炎剣・奥義、紅蓮車！":[17.75,1.62]},"v_ren":{"ren|行くよ！":[0.1,0.63],"ren|夜は、私たちが守る！":[0.8,1.73],"ren|さあ、始めようか。":[2.6,1.29],"ren|来たな…！":[3.96,0.67],"ren|お前が七夜鬼か！":[4.7,1.19],"ren|終わりだ！":[5.96,0.83],"ren|安らかに眠れ。":[6.86,0.99],"ren|まだ…倒れない！":[7.92,1.08],"ren|こんなところで！":[9.08,1.07],"ren|刃が…目覚めた！":[10.22,1.16],"ren|これが、本当の力！":[11.45,1.43],"ren|もっと強く！":[12.95,0.94],"ren|まだまだ！":[13.96,0.73],"ren|見えた！":[14.76,0.7],"ren|瞬きするなよ。":[15.52,1.11],"ren|遅い。もう斬った。":[16.7,0.82],"ren|雷鳴剣・奥義、百雷一閃！":[17.59,1.95]},"v_shizuku":{"shizuku|行くよ！":[0.1,0.62],"shizuku|夜は、私たちが守る！":[0.79,1.68],"shizuku|さあ、始めようか。":[2.53,1.28],"shizuku|来たな…！":[3.88,0.77],"shizuku|お前が七夜鬼か！":[4.73,1.29],"shizuku|終わりだ！":[6.08,0.77],"shizuku|安らかに眠れ。":[6.92,1.11],"shizuku|まだ…倒れない！":[8.1,1.29],"shizuku|こんなところで！":[9.46,1.06],"shizuku|刃が…目覚めた！":[10.58,1.55],"shizuku|これが、本当の力！":[12.21,1.64],"shizuku|もっと強く！":[13.91,0.97],"shizuku|まだまだ！":[14.96,0.81],"shizuku|見えた！":[15.84,0.6],"shizuku|静かに、終わらせます。":[16.5,1.46],"shizuku|誰も、傷つけさせません！":[18.03,1.68],"shizuku|水流剣・奥義、天流回帰！":[19.78,2.06]},"v_akane":{"akane|行くよ！":[0.1,0.71],"akane|夜は、私たちが守る！":[0.88,1.68],"akane|さあ、始めようか。":[2.63,1.23],"akane|来たな…！":[3.93,0.64],"akane|お前が七夜鬼か！":[4.65,1.2],"akane|終わりだ！":[5.92,0.74],"akane|安らかに眠れ。":[6.73,1.1],"akane|まだ…倒れない！":[7.9,1.18],"akane|こんなところで！":[9.15,1.0],"akane|刃が…目覚めた！":[10.22,1.28],"akane|これが、本当の力！":[11.57,1.46],"akane|もっと強く！":[13.1,0.95],"akane|まだまだ！":[14.12,0.76],"akane|見えた！":[14.95,0.54],"akane|私の後ろにいろ！":[15.57,1.35],"akane|真正面から、叩き割る！":[16.99,1.5],"akane|大剣・奥義、山割り！":[18.56,1.44]},"v_genzo":{"genzo|行くよ！":[0.1,0.6],"genzo|夜は、私たちが守る！":[0.77,1.59],"genzo|さあ、始めようか。":[2.42,1.28],"genzo|来たな…！":[3.78,0.8],"genzo|お前が七夜鬼か！":[4.65,1.32],"genzo|終わりだ！":[6.04,0.66],"genzo|安らかに眠れ。":[6.77,1.04],"genzo|まだ…倒れない！":[7.88,1.0],"genzo|こんなところで！":[8.95,1.45],"genzo|刃が…目覚めた！":[10.47,1.3],"genzo|これが、本当の力！":[11.84,1.47],"genzo|もっと強く！":[13.37,0.85],"genzo|まだまだ！":[14.29,0.69],"genzo|見えた！":[15.05,0.58],"genzo|風より先に、斬る！":[15.69,1.18],"genzo|花が散る前に、終わらせるぜ。":[16.94,2.05],"genzo|風剣・奥義、疾風千人斬り！":[19.06,1.85]},"v_yuki":{"yuki|行くよ！":[0.1,0.78],"yuki|夜は、私たちが守る！":[0.95,2.05],"yuki|さあ、始めようか。":[3.08,1.42],"yuki|来たな…！":[4.57,0.74],"yuki|お前が七夜鬼か！":[5.38,1.42],"yuki|終わりだ！":[6.87,0.8],"yuki|安らかに眠れ。":[7.74,1.2],"yuki|まだ…倒れない！":[9.0,1.51],"yuki|こんなところで！":[10.59,1.11],"yuki|刃が…目覚めた！":[11.77,1.78],"yuki|これが、本当の力！":[13.61,1.84],"yuki|もっと強く！":[15.52,1.0],"yuki|まだまだ！":[16.6,0.85],"yuki|見えた！":[17.51,0.7],"yuki|…凍えてもらうよ。":[18.28,1.32],"yuki|その息ごと、凍らせる。":[19.66,1.74],"yuki|霜剣・奥義、氷華満開！":[21.47,2.41]},"v_haru":{"haru|行くよ！":[0.1,0.56],"haru|夜は、私たちが守る！":[0.73,1.44],"haru|さあ、始めようか。":[2.24,1.02],"haru|来たな…！":[3.33,0.57],"haru|お前が七夜鬼か！":[3.96,1.04],"haru|終わりだ！":[5.08,0.55],"haru|安らかに眠れ。":[5.7,0.92],"haru|まだ…倒れない！":[6.69,1.05],"haru|こんなところで！":[7.8,0.8],"haru|刃が…目覚めた！":[8.67,1.12],"haru|これが、本当の力！":[9.86,1.19],"haru|もっと強く！":[11.12,0.86],"haru|まだまだ！":[12.05,0.74],"haru|見えた！":[12.86,0.64],"haru|お薬の時間だよ！":[13.57,1.27],"haru|大きい患者さんだね！":[14.91,1.43],"haru|符術・奥義、百薬符陣！":[16.41,1.73]},"v_kage":{"kage|行くよ！":[0.1,0.71],"kage|夜は、私たちが守る！":[0.88,1.82],"kage|さあ、始めようか。":[2.77,1.44],"kage|来たな…！":[4.28,0.83],"kage|お前が七夜鬼か！":[5.18,1.35],"kage|終わりだ！":[6.6,0.93],"kage|安らかに眠れ。":[7.6,1.24],"kage|まだ…倒れない！":[8.91,1.4],"kage|こんなところで！":[10.38,1.23],"kage|刃が…目覚めた！":[11.68,1.45],"kage|これが、本当の力！":[13.2,1.85],"kage|もっと強く！":[15.12,0.98],"kage|まだまだ！":[16.17,0.86],"kage|見えた！":[17.11,0.71],"kage|…影に、沈め。":[17.88,1.11],"kage|…首、もらう。":[19.07,0.97],"kage|忍法・奥義、影分身乱舞！":[20.1,2.71]},"v_tsubaki":{"tsubaki|行くよ！":[0.1,0.65],"tsubaki|夜は、私たちが守る！":[0.82,1.67],"tsubaki|さあ、始めようか。":[2.55,1.03],"tsubaki|来たな…！":[3.65,0.68],"tsubaki|お前が七夜鬼か！":[4.4,1.21],"tsubaki|終わりだ！":[5.69,0.68],"tsubaki|安らかに眠れ。":[6.44,1.06],"tsubaki|まだ…倒れない！":[7.57,1.17],"tsubaki|こんなところで！":[8.81,0.99],"tsubaki|刃が…目覚めた！":[9.87,1.35],"tsubaki|これが、本当の力！":[11.29,1.45],"tsubaki|もっと強く！":[12.81,0.85],"tsubaki|まだまだ！":[13.73,0.74],"tsubaki|見えた！":[14.54,0.6],"tsubaki|迷った魂さん、こっちですよ。":[15.22,1.77],"tsubaki|あなたも、送ってあげます。":[17.06,1.31],"tsubaki|灯籠術・奥義、百鬼灯籠！":[18.44,2.19]},"v_boss":{"b_red|赤鬼、赤丸":[0.1,1.07],"b_white|白鬼、白羽":[1.24,1.39],"b_flower|妖花、露香":[2.7,0.88],"b_armor|甲冑鬼、黒鉄":[3.65,1.49],"b_snow|雪女鬼、氷雨":[5.21,1.5],"b_many|万貌鬼、千顔":[6.78,1.46],"b_moon|始祖鬼、黒月":[8.31,0.97],"b_neon|青炎鬼、青火":[9.35,1.19]},"v_s1":{"narr|大正七年、秋。帝都の外れ、灯の村で七人が消えた。":[0.1,5.51],"chief|夜警団団主、不知火だ。新入り、今夜が初任務だ。灯の消えた路地には入るな。鬼が入ってくる門だからな。":[5.68,11.02],"kaede|…私はあの路地で生き残ったんです。今度は、私が入ります。":[16.78,4.42],"kaede|赤い角が灰になって散った。でも変だよ。あの鬼、誰かに命令されてるみたいに動いてた。":[21.27,6.42],"chief|七夜鬼。七体の鬼の将がいるという噂は本当だったか。竹林へ行け。次の奴はそこにいる。":[27.76,8.74],"ren|竹林は風の音が多すぎる。足音が消されるんだ。":[36.57,4.16],"kaede|じゃあ灯をつけて行きましょう。隠れる場所をなくせばいいんだから！":[40.8,4.3],"ren|…速いな。次の道は俺が先に行く。":[45.17,2.77],"narr|竹林の果てから、花灯祭りの太鼓の音が聞こえてきた。":[48.01,4.94],"shizuku|お祭りの真ん中で戦ったら、みんなが怪我をします。静かに終わらせないと。":[53.02,6.58],"b_flower|あら、可愛い剣士さんたち。お花を一輪いかが？受け取ったら、永遠に眠るけれど。":[59.67,6.8],"shizuku|みんな無事です。よかった…本当によかった。":[66.54,3.37],"akane|甲冑の音…うちの家の甲冑だ。中に入っているのが誰だろうと、私が剥がしてやる！":[69.98,7.25],"akane|お爺様の甲冑だった。鬼が抜け殻として使ってたんだ。…もう、休んでください。":[77.31,6.16]},"v_s2":{"yuki|雪が降ると、あの鬼が来る。私の村を凍らせた鬼が。":[0.1,5.8],"genzo|息を長く吸え。寒さは心から凍らせる。":[5.97,2.82],"yuki|氷が溶けた。村のみんなの声が聞こえる。ありがとう、みんな。":[8.86,5.43],"tsubaki|あの門の向こうに、何千もの顔があるんです。全部、元は人間だったって。":[14.35,5.7],"kaede|なら全部帰してあげなきゃ。人間として！":[20.13,2.51],"tsubaki|灯ひとつに、顔ひとつ。全部消えました。安らかに。":[22.71,4.43],"b_moon|千年生きた。貴様らのような剣士は百人以上見てきた。誰一人、朝を見なかった。":[27.21,6.89],"kaede|今日は違う。私たちの後ろには、消えていない灯がたくさんあるから！":[34.17,4.94],"narr|黒月が崩れると、空の赤い月がゆっくりと白く褪せていった。":[39.18,4.75],"kaede|朝だ。…みんな、朝だよ！":[43.99,1.51],"chief|夜警団は今日初めて、日の出を共に見る。ご苦労だった、剣士たち。":[45.57,5.7],"narr|終わらない夜。誰も最後まで行ったことのない道。":[51.34,3.72],"narr|夜明けの光が一瞬差して、また消えた。夜はまだ終わらない。":[55.13,4.73]},"v_h_kaede":{"narr|灯の村が燃えた夜、ひとりの子どもが、父の赤い刀を抱いて生き残った。":[0.1,6.58],"kaede|父は最後に笑った。灯は消えない、って。":[6.75,3.12],"kaede|今度は、私が灯を守る番。":[9.95,2.55],"kaede|この刃、鬼を斬るたびに、少しずつ熱くなる。":[12.57,3.49],"chief|その刀は紅蓮。使い手の怒りを食って燃える。食い尽くされるなよ。":[16.13,5.31],"kaede|怒りじゃなく、約束で振るう。":[21.5,1.69],"narr|下弦の夜。夢の中で、父の声が聞こえた。":[23.27,3.64],"kaede|父さん…？どうして鬼の中に。":[26.98,1.91],"kaede|違う。あれは父さんじゃない。顔を借りているだけ。":[28.96,3.21],"chief|お前の父は鬼に負けたのではない。村人を逃がすため、門を塞いだのだ。":[32.24,7.23],"kaede|あの門は…まだ閉じたまま。":[39.54,1.8],"kaede|開けて、みんなを連れて帰ります。":[41.41,1.77],"narr|朔の夜、紅蓮が初めて、澄んだ炎を咲かせた。":[43.25,4.07],"kaede|父さん、見てる？この炎は、もう誰も焼かない。":[47.39,2.86],"kaede|灯は消えない。私がいる限り。":[50.32,2.6]},"v_h_ren":{"ren|俺はレン。帝都でいちばん速い刀。":[0.1,2.62],"ren|一匹の鬼を逃すまでは。":[2.79,1.9],"ren|今度は、稲妻より先に届く。":[4.76,2.18],"ren|白い外套は師匠のものだ。血の一滴もつけるな、それがあの人の教えだった。":[7.01,6.4],"kaede|だから、いつもそんなに綺麗なんだ。":[13.47,1.74],"ren|まだ一度も守れていない。":[15.29,1.65],"narr|嵐の夜、レンは自分とそっくりな影を見た。":[17.01,3.3],"ren|俺の顔を被っていたのか。":[20.38,1.92],"ren|いいだろう。今度は、俺自身から斬る。":[22.37,2.29],"ren|師匠は鬼に殺されたんじゃない。俺を守るために、抜くのが遅れたんだ。":[24.73,5.68],"chief|だからお前は、いつも速くなければならなかったのか。":[30.48,4.14],"ren|速さは、守るためにある。":[34.69,1.57],"narr|朔の空に、白い稲妻が走った。":[36.33,2.53],"ren|外套を汚しました。でも、皆を守れた。":[38.92,2.86],"ren|…これでいい。":[41.85,0.79]},"v_h_shizuku":{"shizuku|シズクです。山の寺で、剣を習いました。":[0.1,3.06],"shizuku|誰も傷つかない戦いを。":[3.23,1.84],"narr|水の剣は、斬るよりも、守るために多く使われた。":[5.14,3.84],"shizuku|水の音が泣いています。この川の下に、誰かが閉じ込められてる。":[9.05,5.77],"ren|水の中まで入るつもりか。":[14.89,1.85],"shizuku|水は私の味方です。":[16.81,1.77],"narr|下弦の夜、シズクの刀が初めて人を傷つけた。鬼に憑かれた、村の若者だった。":[18.66,7.46],"shizuku|ごめんなさい…":[26.18,0.91],"kaede|シズクのおかげで、あの人は助かったよ。斬ったのは、鬼だけ。":[27.17,4.21],"chief|寺の住職は、お前を鬼の川から拾い上げた。お前は、川に捨てられた子だった。":[31.45,8.35],"shizuku|だから、水の音がずっと懐かしかったんですね。":[39.87,3.52],"shizuku|それでも、守る方を選びます。":[43.46,2.52],"narr|朔の夜、波は人々を包み、鬼だけをさらっていった。":[46.06,4.48],"shizuku|ほら、誰も傷ついてない。":[50.61,1.78],"shizuku|夢じゃなかった。できたんです。":[52.46,1.99]},"v_h_akane":{"akane|アカネ。武家の末娘だ。":[0.1,1.67],"akane|後ろの者たちのために。":[1.84,1.66],"narr|赤い兜の飾りは、祖父が残した、たったひとつの形見だった。":[3.58,4.95],"akane|鉄壁と呼ぶがいい。私は退かない。":[8.6,2.32],"genzo|折れない木はない、と言うけど。":[10.99,1.57],"akane|なら根ごと耐える。":[12.63,1.24],"narr|下弦の城門の前。鬼たちが、家の旗を掲げて立っていた。":[13.95,4.93],"akane|我が家の旗を、鬼が…？":[18.94,1.46],"akane|旗は取り戻す。名は、私がもう一度立てる。":[20.47,3.26],"chief|お前の家は、鬼と契りを結んで栄えた。その代償が、今返ってきたのだ。":[23.8,7.62],"akane|契約ではなく、己の刃で立つ。":[31.49,2.54],"narr|朔の夜、崩れた城の上に、新しい旗が立った。":[34.11,3.95],"akane|この鎧は、人を守るためだけに。":[38.12,2.54],"akane|武家の名は、私が最後まで背負う。":[40.73,2.49]},"v_h_genzo":{"genzo|イブキ。教官の一番弟子だ。":[0.1,1.76],"genzo|師匠にもらった花だ。":[1.93,1.63],"kaede|じゃあ、花が落ちたら大変だね。":[3.63,1.84],"genzo|速く走るほど、刀が軽くなる。不思議だろ？":[5.54,2.66],"ren|走りなら、俺も負けない。":[8.26,1.54],"genzo|先に斬った方の勝ちだ。":[9.88,1.46],"narr|下弦の夜、教官が見回りから戻らなかった。":[11.41,3.21],"genzo|あの人が遅れるはずない。":[14.68,1.63],"genzo|…探しに行く。止めないでくれ。":[16.38,1.52],"chief|教官は、鬼の大将をひとりで食い止めている。お前たちを行かせないために。":[17.97,6.38],"genzo|馬鹿な人だ。弟子を置いて、ひとりで行くなんて。":[24.42,2.83],"genzo|今度は俺が先に斬る。":[27.32,1.47],"narr|朔の夜、疾風が鬼の大将を貫いた。疲れた教官が、笑った。":[28.86,5.71],"genzo|遅くなりました。花は無事です。":[34.63,1.85],"genzo|…これからは、風より先に、あなたより先に斬ります。":[36.55,2.94]},"v_h_yuki":{"yuki|雪女が来る。":[0.1,1.18],"narr|凍った村でひとり生き残った巫女、ユキ。その吐息にも、霜が宿っていた。":[1.35,5.51],"yuki|その霜で、今度は私が鬼を凍らせる。":[6.93,4.24],"yuki|みんな、私の手を握ると、冷たいって言う。":[11.24,3.68],"haru|じゃあ、あったかいお薬を作ってあげる！猫も貸してあげるね。":[14.99,3.62],"yuki|猫は、あったかい。":[18.68,1.27],"narr|下弦の吹雪の中、雪女がユキの名を呼んだ。":[20.02,3.71],"yuki|なぜ私だけ生かしたの？":[23.8,1.83],"narr|吹雪は答える代わりに、いっそう強く吹き荒れた。":[25.7,3.62],"chief|雪女は、お前の母だ。村を襲った鬼からお前を隠すため、すべてを凍らせたのだ。":[29.39,9.82],"yuki|母が、私を守るために…？":[39.28,2.46],"yuki|じゃあ今度は、私が母さんを助ける。":[41.81,3.44],"narr|朔の朝、氷の花が咲いて、ゆっくりと溶けていった。":[45.32,3.81],"yuki|母さん、もう寒くない。友達ができたよ。":[49.21,3.52],"yuki|春が来ても…たまには、雪を降らせてね。":[52.79,3.24]},"v_h_haru":{"haru|薬師のハルです！":[0.1,1.0],"narr|ハルの札は、人を癒やしもすれば、鬼を焼きもした。":[1.17,4.26],"haru|具合の悪い人がいれば、どこへでも行くよ。鬼がいてもね！":[5.5,3.94],"haru|ミケがどこかへ走っていくの。ついていこう！":[9.5,2.15],"kage|猫を信じるの？":[11.72,1.23],"haru|ミケは間違えないの！":[13.02,1.31],"narr|下弦の夜、ミケが初めてハルを引っかいて、逃げた。":[14.4,3.79],"haru|ミケ！そっちは危ない！":[18.26,1.32],"haru|…違う。危なかったのは、私だったんだ。札が、黒くなってる。":[19.65,4.04],"chief|お前の札は、鬼の力を借りるものだ。使いすぎれば、お前が鬼になる。":[23.75,7.16],"haru|だから、ミケが止めてくれたんだね。":[30.98,1.56],"haru|少し遅くても、自分の力で。":[32.62,2.06],"narr|朔の夜、数百枚の白い札が、星のように舞った。":[34.74,4.1],"haru|ミケ、ありがとう。":[38.91,0.92],"haru|さあ、怪我した人はいない？お薬あげるよ！":[39.9,2.25]},"v_h_kage":{"kage|…カゲ。影から来た。":[0.1,1.6],"narr|名前も故郷も語らない、くノ一。狐の面だけが、彼女の顔だった。":[1.77,5.77],"kage|命があれば斬る。それだけ。":[7.61,1.83],"kaede|カゲ、お面、外しちゃだめ？":[9.51,1.53],"kage|面がないと、自分が誰か、わからなくなる。":[11.12,3.56],"kaede|なら私たちが覚えてる。":[14.74,1.63],"narr|下弦の夜、カゲに昔の主から密書が届いた。団主を斬れ、という命令。":[16.45,5.96],"kage|命があれば…":[22.48,1.21],"kage|…でも、手が動かない。":[23.76,1.36],"chief|お前の昔の主は、鬼と手を組んだ者だ。お前は、知っていたな？":[25.19,6.22],"kage|ここで初めて、名を呼ばれた。":[31.48,2.32],"narr|朔の夜、狐の面が、床に落ちた。":[33.87,2.86],"kage|影じゃない。夜警団のカゲだ。":[36.8,2.11],"kage|…みんな、私の顔、覚えておいて。":[38.98,2.96]},"v_h_tsubaki":{"tsubaki|迷った魂を灯で送ります。":[0.1,2.54],"narr|灯を持つ巫女のそばには、いつも橙色の猫がいた。":[2.71,4.64],"tsubaki|この子はコハク。魂を探すのは、私より速いんです。":[7.41,4.14],"tsubaki|魂たちが言っています。この村には、まだ帰れない人がたくさんいるって。":[11.62,5.26],"shizuku|みんな、送ってあげられますか？":[16.95,1.69],"tsubaki|灯が消えない限りは。":[18.71,1.75],"narr|下弦の夜、灯の中から、ツバキを呼ぶ声がした。":[20.53,4.15],"tsubaki|姉さん…？":[24.75,0.67],"tsubaki|だめ。お姉ちゃんを灯に入れたら、もう二度と会えない。":[25.49,3.9],"chief|お前の姉は、百鬼をこの灯に封じ、自ら最後の灯となった。":[29.47,7.37],"tsubaki|だから、私に灯を渡したんですね。":[36.91,3.13],"tsubaki|姉さんが守ったものを、今度は私が。":[40.11,3.06],"narr|朔の夜、百の灯が、空へ昇っていった。":[43.24,3.67],"tsubaki|姉さん、さよなら。道は私が照らす。":[46.99,2.42],"tsubaki|コハク、行こう。まだ送ってあげたい魂が、たくさんいるの。":[49.48,3.62]},"v_ult":{"kaede|U1":[0.1,1.01],"kaede|U2":[1.18,0.78],"ren|U1":[2.03,1.17],"ren|U2":[3.27,1.1],"shizuku|U1":[4.44,1.38],"shizuku|U2":[5.89,1.02],"akane|U1":[6.98,1.0],"akane|U2":[8.05,0.67],"genzo|U1":[8.79,0.88],"genzo|U2":[9.74,1.16],"yuki|U1":[10.97,1.26],"yuki|U2":[12.29,1.14],"haru|U1":[13.5,1.07],"haru|U2":[14.64,0.84],"kage|U1":[15.56,1.28],"kage|U2":[16.91,1.37],"tsubaki|U1":[18.35,1.37],"tsubaki|U2":[19.79,0.9]}};
// ================= v8.1 소리: 실제 악기 음악 · 상황별 층 · 효과음 층 · 대사 음성 · 상황별 배경 =================
// ---------- 악기 (FluidR3 GM, CC BY 3.0) ----------
const MSET={koto:[[50,55,60,65,70,75,80],2.2],shami:[[43,48,53,58,63,68,73],1],shaku:[[57,62,67,72,77,82],2.6],taiko:[[36,43,50],1.6],choir:[[48,53,58,63,68],2.9],ooh:[[60,65,70,75],2.9],trem:[[48,55,62,69,76],2.9],cb:[[28,34,40,46],2.2],bell:[[55,64,73],2.9]};
const MPAN={koto:-.35,shami:.3,shaku:.12,taiko:0,choir:-.1,ooh:.25,trem:-.25,cb:0,bell:.4},MWET={koto:.3,shami:.14,shaku:.5,taiko:.16,choir:.6,ooh:.75,trem:.45,cb:.1,bell:.55};
const MB={};
function musLoad(){for(const k in MSET)fetch('snd/m_'+k+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&AU.ctx.decodeAudioData(b)).then(b=>{if(!b)return;const x=b.getChannelData(0),n=Math.min(x.length,b.sampleRate*.4);let i=0;while(i<n&&Math.abs(x[i])<.012)i++;MB[k]={b,off:i/b.sampleRate}}).catch(()=>{})}
{const o=smpLoad;smpLoad=function(){if(smpLoad.dn)return;smpLoad.dn=1;o();musLoad()}}
function muInit(){const c=AU.ctx;if(MU.lp||!c)return;MU.out=c.createGain();MU.lp=c.createBiquadFilter();MU.lp.type='lowpass';MU.lp.frequency.value=16000;MU.duck=c.createGain();MU.duck.connect(MU.lp);MU.lp.connect(MU.out);MU.out.connect(AU.m);
 const L=Math.floor(c.sampleRate*2.3),ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let y=0;for(let i=0;i<L;i++){const t=i/L;y+=((R()*2-1)-y)*(.75-.6*t);d[i]=y*Math.pow(1-t,3)*(i<300?i/300:1)}}
 MU.rv=c.createConvolver();MU.rv.buffer=ir;MU.wet=c.createGain();MU.wet.gain.value=1.1;MU.rv.connect(MU.wet);MU.wet.connect(MU.lp);auVol()}
{const o=auVol;auVol=function(){o();if(MU.out)MU.out.gain.value=AU.bv*.8}}
// 곡이 바뀌면 이전 곡은 1.4초에 걸쳐 사라진다
function muGrp(){const c=AU.ctx,o=MU.g;if(o){o.m.gain.setTargetAtTime(0,c.currentTime,.45);setTimeout(()=>{try{o.m.disconnect();o.w.disconnect()}catch(e){}},5000)}
 const g=MU.g={m:c.createGain(),w:c.createGain(),b:{}};g.m.connect(MU.duck);g.w.connect(MU.rv);for(const k in MSET){const n=c.createGain(),s=c.createGain();s.gain.value=MWET[k];let p=n;if(c.createStereoPanner){p=c.createStereoPanner();p.pan.value=MPAN[k];n.connect(p)}p.connect(g.m);p.connect(s);s.connect(g.w);g.b[k]=n}}
function mn(k,t,m,v,o){const B=MB[k];if(!B||MU.n>46)return;o=o||{};const c=AU.ctx,[ns,d]=MSET[k];let j=0;for(let i=1;i<ns.length;i++)if(Math.abs(ns[i]-m)<Math.abs(ns[j]-m))j=i;
 const s=c.createBufferSource(),g=c.createGain(),r=Math.pow(2,(m-ns[j])/12),len=Math.min(o.d||d,d/r)-.02;s.buffer=B.b;t+=o.j===0?0:R()*.009;s.playbackRate.setValueAtTime(r*(o.b0?Math.pow(2,o.b0/12):1),t);if(o.b0)s.playbackRate.linearRampToValueAtTime(r,t+(o.bt||.12));if(o.b1){s.playbackRate.setValueAtTime(r,t+len*.45);s.playbackRate.linearRampToValueAtTime(r*Math.pow(2,o.b1/12),t+len)}
 if(o.a){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+o.a)}else g.gain.setValueAtTime(v,t);const f=Math.min(len*.5,o.f||.25);g.gain.setValueAtTime(v,t+Math.max(len-f,o.a||0));g.gain.linearRampToValueAtTime(.0001,t+len);
 s.connect(g);g.connect(MU.g.b[k]);MU.n++;s.onended=()=>{MU.n--;g.disconnect()};s.start(t,B.off+j*(d+.1),Math.min(d,len*r*1.2+.05));s.stop(t+len+.02)}
// ---------- 작곡: 동기(모티프)를 바꿔 가며 8마디 가락 2개 + 다리 ----------
const RHY=[[0,3,6,8,11,14],[0,4,6,8,12],[0,2,3,6,8,10,12],[0,6,8,14],[0,3,4,8,11,12],[0,4,7,8,12,14]];
const PRG={in:[[0,0,1,0,3,3,1,0],[0,3,1,1,0,2,1,0],[0,0,4,3,1,1,3,0]],hira:[[0,0,3,3,4,4,3,0],[0,4,3,2,0,3,4,0]],yo:[[0,3,4,2,0,3,1,0],[0,0,3,4,2,3,4,0]],min:[[0,0,4,3,2,3,4,0],[0,3,2,4,0,2,4,0]]};
function song(T){if(T.sg)return T.sg;const r=seeded(T.seed*1031+7),rp=a=>a[Math.floor(r()*a.length)],S=T.sg={};
 const mot=()=>{const rh=rp(RHY);let d=0;return rh.map((s,i)=>{const n=[s,d];d+=rp(i%2?[-1,1,1,2]:[-2,-1,1,-1,3]);d=clamp(d,-3,4);return n})};
 const th=base=>{const A=mot(),B=mot(),C=mot(),out=[];const put=(bar,M,sh,end)=>M.forEach(([s,d],i)=>out[bar*16+s]=i===M.length-1&&end!==undefined?end:base+d+sh);
  put(0,A,0);put(1,A.slice(0,4),1);put(2,B,0);put(3,C.slice(0,3),0,base-base%5+3);put(4,A,0);put(5,A.map(([s,d])=>[s,-d]),1);put(6,B,-1);put(7,[[0,2],[3,1],[6,0]],0,base-base%5);return out};
 S.v=th(5);S.c=th(8);S.b=[];for(let b=0;b<8;b+=2)S.b[b*16+rp([0,2,4])]=5+rp([0,1,3,4,5]);
 S.p=rp(PRG[T.sc]);S.q=rp(PRG[T.sc]);S.ar=rp([[0,2,3,1],[0,3,2,4],[0,1,3,4]]);S.os=rp([[0,3,4,6,8,11,12,14],[0,2,3,6,8,10,11,14],[0,3,6,8,9,12,14]]);S.tk=rp([[0,6,8,14],[0,3,8,11],[0,6,10,14]]);return S}
// ---------- 상황 읽기: 0 고요 1 전투 2 떼·정예 3 칠야귀 4 칠야귀 격노 ----------
function sit(){const o={i:1,low:0,pau:0};if(!G||G.over)return o;o.pau=G.paused?1:0;o.low=G.hp<P.maxhp*.3?1:0;if(G.boss&&!G.boss.dead){o.i=G.boss.hp<G.boss.mhp*.4?4:3;return o}if(G.preT>G.t){o.i=3;return o}
 let n=0,el=0;for(const e of G.en){if(e.dead||Math.abs(e.x-G.px)>560||Math.abs(e.y-G.py)>400)continue;n++;if(e.elite)el=1}o.n=n;o.i=el||n>42||(G.sgT||0)>G.t?2:n<7?0:1;return o}
function muMood(){const c=AU.ctx,T=TR[AU.cur],fight=AU.cur&&(AU.cur[0]==='s'&&AU.cur!=='scene'||AU.cur[0]==='m'||AU.cur.startsWith('boss'));let s={i:MU.force!==undefined?MU.force:T.lv||0,low:0,pau:0};if(MU.force===undefined&&fight&&G&&!G.over)s=sit();
 if(s.i>=MU.i){MU.i=s.i;MU.hold=2}else if(--MU.hold<=0){MU.i=s.i;MU.hold=2}MU.low=s.low;MU.pau=s.pau;MU.rate=MU.i===4?1.07:1;const f=s.pau?1100:s.low?1500:16000;MU.lp.frequency.setTargetAtTime(f,c.currentTime,.35)}
function musStep(T,s,t,sp){if(!MU.lp)muInit();if(!MU.g||MU.gn!==AU.cur){MU.gn=AU.cur;MU.i=T.lv||0;muGrp()}
 const S=song(T),b=s%16,bar=Math.floor(s/16),sec=Math.floor(bar/8)%5,cb=bar%8;if(b%8===0)muMood();
 const I=MU.pau?Math.min(MU.i,0):MU.i,boss=I>=3,br=sec===2&&!boss,ch=sec===1||sec===4,tr=(I===4?1:0),dg=d=>deg(T,d)+tr,pr=(ch?S.q:S.p)[cb],root=dg(pr),lo=root-24<28?root-12:root-24,hv=.9+R()*.2;
 if(MU.low&&(b===0||b===3))osc(t,'sine',b?46:52,.22,.34,AU.b,.004,36);
 // 저음: 고요하면 길게, 싸우면 맥박처럼
 if(I<1||br){if(b===0)mn('cb',t,lo,.42,{a:.08,f:.8})}else if((boss?[0,3,6,8,10,12,14]:I===2?[0,6,8,14]:[0,8,14]).includes(b))mn('cb',t,b===14?lo+(boss?1:7):lo,(boss?.5:.42)*hv,{d:sp*2.2,f:.08});
 // 합창: 완전5도 위에 반음 어긋난 소리를 얹어 요사스럽게
 if(b===0){const v=(boss?.2:br?.17:I<1?.13:.1);mn('choir',t,root,v,{a:.7,f:1.1});mn('choir',t,root+7,v*.8,{a:.9,f:1.1});if(br||cb===5||I===4)mn('ooh',t+sp*4,root+13,.1,{a:.6,f:1,b0:-1,bt:.9});if(I>=2)mn('trem',t,root+12+(cb%2?7:0),.11+.03*I,{a:.5,f:.6});if(I===4)mn('trem',t,root+13,.1,{a:.9,f:.5})}
 if(boss&&(b===0||b===6||b===12)&&cb%2===1)mn('choir',t,root+12,.24,{d:sp*2.4,f:.12});
 // 거문고 분산화음
 if(b%2===0&&(I>=1||b%4===0)&&!(boss&&b%4===2)){const k=S.ar[(b/2)%4]+pr+(b>=8?1:0);mn('koto',t,dg(k)+(br?12:0),(br?.17:.13)*hv,{f:.6})}
 // 샤미센 장단
 if(I>=1&&!br&&S.os.includes(b))mn('shami',t,dg(pr+(b%8===6?1:b===11?3:0))-(T.root>54?12:0),(boss?.26:.18)*(b%8===0?1.15:.85)*hv,{d:sp*2,f:.05});
 // 가락
 const L=br?S.b:ch?S.c:S.v,m=L[(cb*16+b)];if(m!==undefined){const n=dg(m)+12,ld=br?'shaku':boss?(ch?'shaku':'shami'):T.lead;
  if(ld==='shaku')mn('shaku',t,n,br?.24:.22,{d:br?2.5:sp*4.5,a:.05,f:br?.9:.25,b0:R()<.4?-1:0,bt:.14,b1:br?-2:0});else if(ld==='koto'){mn('koto',t,n,.27*hv,{f:.7});if(R()<.18)mn('koto',t+sp*.5,n+1,.1,{d:.3})}else{mn('shami',t,n,.27*hv,{d:sp*4});if(R()<.2)mn('shami',t-sp*.22>0?t+sp*.45:t,n,.13,{d:sp})}
  if(ch&&b%8===0)mn(ld==='shaku'?'koto':'shaku',t,n,.11,{d:sp*7,a:.08,f:.5});if(sec===3&&b%8===0)mn('trem',t,dg(m+2)+12,.1,{d:sp*8,a:.2,f:.5})}
 // 홀리는 목소리: 반음 떨림
 if((br||T.eer)&&cb%4===2&&(b===4||b===6||b===8))mn('ooh',t,dg(5+pr)+(b===6?13:12),.13,{d:sp*3.5,a:.12,f:.35,b1:b===8?-1:0});
 // 북
 if(I>=1&&!br){if(S.tk.includes(b))mn('taiko',t,b===0?36:40,(boss?.75:.52)*(b===0?1.1:.85),{f:.4});if(b===4||b===12)mn('taiko',t,50,(boss?.34:.2)*hv,{d:.5});if(I>=2&&(b%4===2||b===15))mn('taiko',t,48,.17*hv,{d:.35});if(boss&&b%4===3)mn('taiko',t,52,.16,{d:.3});if(cb===7&&b>=12)mn('taiko',t,45+b-12,.26+(b-12)*.09,{d:.6})}
 else if(b===0&&cb%4===0)mn('taiko',t,36,.3,{f:.9});
 if(b===0&&(cb===0||boss&&cb===4||br&&cb%4===2))mn('bell',t,root+(root<60?12:0),boss?.24:.15,{f:1.4});
 // 거문고 미끄럼(사라린)
 if(cb===7&&b===12&&!boss)for(let i=0;i<9;i++)mn('koto',t+i*.05,dg(14-i),.13-.006*i,{d:.9,f:.5,j:0})}
Object.assign(TR.title,{lv:0,eer:1});Object.assign(TR.scene,{lv:0,eer:1});TR.hub.lv=0;TR.win.lv=1;TR.lose.lv=0;
// 칠야귀마다 다른 곡
function bossTr(){const id=G.st.boss.split('_')[0],k='boss_'+id;if(!TR[k]){const i=['red','white','flower','armor','snow','many','moon','neon'].indexOf(id)+1;TR[k]={...TR.boss,sg:null,seed:211+i*17,bpm:[158,172,146,152,140,166,170,176][i-1]||166,root:[50,52,49,47,54,51,48,53][i-1]||50,sc:['in','hira','in','min','hira','in','in','hira'][i-1]||'in'}}return k}
function duck(v,d){if(!MU.duck||!AU.ctx)return;const g=MU.duck.gain,t=AU.ctx.currentTime;if(MU.dkT>t&&v>MU.dkV)return;MU.dkV=v;MU.dkT=t+d;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.05);g.setTargetAtTime(1,t+d,.35)}

// ---------- 효과음: 겹쳐 두껍게, 대신 동시에 나는 수는 제한 ----------
SMF.push('bass-rumble-long','boom-drop-strong','impact-medium-firm','impact-heavy-firm','impact-deep-hard','bass-808-short','shimmer-short-soft','shimmer-medium-soft','riser-1s-soft','sting-airy-short');
const LAY={crit:[['impact-medium-firm',.3,.95,1.1,0]],boom:[['bass-808-short',.4,.9,1.05,0],['impact-heavy-firm',.3,.9,1,.02]],heavy:[['impact-deep-hard',.45,.9,1,0],['bass-808-short',.35,.8,.9,.03]],thunder:[['impact-heavy-firm',.3,1.1,1.25,.04]],
 elite:[['riser-1s-soft',.3,1,1,0],['impact-deep-hard',.5,.8,.85,.05]],boss:[['impact-deep-hard',.6,.7,.75,0],['riser-1s-soft',.35,.8,.8,.1]],hurt:[['impact-deep-hard',.35,1.15,1.25,0]],parry:[['shimmer-short-soft',.22,1.2,1.3,.02]],ice:[['shimmer-short-soft',.3,1,1.2,.03]],gong:[['bass-808-short',.3,.7,.8,0]],
 lvl:[['shimmer-medium-soft',.35,1,1,.08]],evo:[['shimmer-medium-soft',.45,.9,.9,.1],['impact-deep-hard',.35,1,1,0]],chest:[['shimmer-short-soft',.35,1,1,.15]],heal:[['sting-airy-short',.18,1.1,1.1,0]],react:[['impact-medium-firm',.22,1.1,1.25,0]],dash:[['swish-medium',.22,.8,.9,.02]],fire:[['bass-808-short',.2,1.2,1.3,.02]],ult:[['impact-deep-hard',.6,.8,.8,.05],['shimmer-medium-soft',.35,.8,.8,.25]]};
// 등급: 3 항상 · 2 큰 기술 · 1 휘두르기·던지기 · 0 잔소리(적중·처치·구슬)
const SPR3={ult:3,boss:3,hurt:3,lvl:3,evo:3,chest:3,elite:3,warn:3,click:3,parry:3,heal:3,dash:3,boom:2,heavy:2,thunder:2,crit:2,gong:2,react:2,ice:2,fire:2,hit:0,kill:0,gem:0,coin:0};
const SLIM=[[2,.16],[3,.22],[3,.26],[9,.2]],SQT=[[],[],[],[]];
{const o=sfx;sfx=function(n,f){if(!AU.ctx||!AU.on)return;const t=AU.ctx.currentTime,p=SPR3[n]===undefined?1:SPR3[n],q=SQT[p],[mx,w]=SLIM[p];while(q.length&&t-q[0]>w)q.shift();if(q.length>=mx&&!f)return;const g0=sfxGate[n];q.push(t);
 const load=SQT[1].filter(x=>t-x<.3).length+SQT[2].filter(x=>t-x<.35).length;AU.k=p===3?1.1:p===0?.9/(1+load*.18):1/(1+(q.length-1)*.22);o(n,f);
 if(sfxGate[n]!==g0||f)for(const l of LAY[n]||[])if(p===3||load<4)smp(l[0],t+l[4],l[1],l[2]+R()*(l[3]-l[2]));AU.k=1;
 if(n==='ult')duck(.35,1.6);else if(n==='boss')duck(.4,1.4);else if(n==='evo'||n==='elite')duck(.6,.7)}}

// ---------- 대사 음성 ----------
const VB={},VO={s:null,q:0};
const VIX={};for(const f in VMAN)for(const k in VMAN[f])(VIX[k]=VIX[k]||[]).push([f,...VMAN[f][k]]);
function vLoad(f){if(!f||!AU.ctx)return Promise.resolve(null);return VB[f]||(VB[f]=fetch('snd/'+f+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b?AU.ctx.decodeAudioData(b):null).catch(()=>null).then(b=>{if(!b)delete VB[f];return b}))}
function vStop(){VO.q++;if(VO.s){try{VO.s.stop()}catch(e){}VO.s=null}if(TTS)try{TTS.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function vFall(t,w){// 녹음을 못 불러오면 브라우저 일본어 음성으로
 if(TTS){try{TTS.speak(t,{voice:(HU[w]&&HU[w].vo)||'buttery',language:'ja',rate:1.05}).catch(()=>{})}catch(e){}return}
 try{const s=window.speechSynthesis,v=s&&s.getVoices().find(v=>/^ja/i.test(v.lang));if(!v)return;const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang='ja-JP';u.volume=AU.on?AU.vv:0;u.pitch=w==='ren'||w==='chief'?.7:String(w).startsWith('b_')?.5:1.15;s.cancel();s.speak(u)}catch(e){}}
function sayV(t,w,late){if(!META||!META.opt.voice||!t)return;if(w&&w.startsWith('b_'))w='b_'+w.slice(2).split('_')[0];vStop();if(!AU.ctx||!AU.on)return;const id=VO.q,L=VIX[w+'|'+t],t0=performance.now();if(/^U\d$/.test(t)){if(!L){if(t==='U2')vFall(HU[w].uj,w);return}}else if(!L)return vFall(t,w);const[f,a,d]=L[0];
 vLoad(f).then(b=>{if(id!==VO.q||performance.now()-t0>(late||1200))return;if(!b&&t==='T')return;if(!b)return vFall(t==='U2'?HU[w].uj:t==='U1'?'':t,w);const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=1.5;s.connect(g);g.connect(AU.v);if(w.startsWith('b_')&&MU.rv){const r=c.createGain();r.gain.value=.5;g.connect(r);r.connect(MU.rv)}s.start(0,a,d);VO.s=s;VO.last=[w,t];VO.cnt=(VO.cnt||0)+1;s.onended=()=>{if(VO.s===s)VO.s=null};duck(.55,d)}).catch(()=>{})}
for(const h in BARKU)for(const[k,j,kr]of BARKU[h])((HU[h].bk=HU[h].bk||{})[k]=HU[h].bk[k]||[]).push([j,kr]);

// ---------- 상황별 배경: 해 질 녘 → 한밤 → 붉은 달, 떼·칠야귀·격노마다 하늘빛과 떠다니는 것이 바뀐다 ----------
const SKY={c:[0,0,0,0],f:0},SKT=[[255,120,40,.07],[40,70,170,.13],[130,30,110,.14]],SKI={2:[90,30,150,.2],3:[180,14,18,.24],4:[225,30,10,.32]};
// 색은 바닥에만 (인물·귀신은 또렷하게)
function sitTint(W,H,T){if(!G||G.tut)return;const s=(SKY.t0=(SKY.t0||0)-1)<=0?(SKY.t0=15,SKY.s=sit()):SKY.s,ph=G.t<150?0:G.t<360?1:2,g=SKI[s.i]||SKT[ph],c=SKY.c;for(let i=0;i<4;i++)c[i]+=(g[i]-c[i])*.02;
 const a=c[3]*(s.i===4?.85+.15*Math.sin(T*3):1);cx.save();cx.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a.toFixed(3)})`;cx.setTransform(DPR,0,0,DPR,0,0);cx.fillRect(0,0,W,H);cx.restore()}
// 먼 쪽(위)에 옅은 안개: 시점이 비스듬할수록 짙다
function hazeDraw(W,H){if(TL>=.97||!G)return;if(hazeDraw.h!==H){const c=mk(4,64),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(120,125,170,.62)');g.addColorStop(.45,'rgba(80,80,130,.2)');g.addColorStop(1,'rgba(60,60,110,0)');x.fillStyle=g;x.fillRect(0,0,4,64);hazeDraw.c=c;hazeDraw.h=H}cx.globalAlpha=Math.min(.6,(1-TL)*1.5);cx.drawImage(hazeDraw.c,0,0,W,H*.42);cx.globalAlpha=1}
function sitDraw(W,H,T){impDraw(W,H);hazeDraw(W,H);if(!G||G.tut||!SKY.s)return;const s=SKY.s;
 SKY.f+=((s.i>=2?1:0)-SKY.f)*.03;if(SKY.f<.03||META.opt.lowfx||QL>=3)return;const n=s.i>=3?26:12,sp=skSpr(s.i>=3?'e':'w');cx.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){const h=i*97.13%1,k=(i*.618)%1,v=s.i>=3?46+k*70:14+k*16,x=(k*W*1.7+i*53+Math.sin(T*.8+i)*26-G.px*.25*(.5+k))%W,y=H-((T*v+i*131)%(H+60)),z=s.i>=3?5+k*9:16+k*14;cx.globalAlpha=SKY.f*(s.i>=3?.75:.4+.25*Math.sin(T*2+i));cx.drawImage(sp,(x+W)%W-z,y-z,z*2,z*2)}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
function skSpr(k){if(skSpr[k])return skSpr[k];const c=mk(48,48),x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24),C=k==='e'?['#fff0c0','rgba(255,110,30,.6)','rgba(200,20,0,0)']:['#e8f4ff','rgba(120,150,255,.45)','rgba(80,40,200,0)'];g.addColorStop(0,C[0]);g.addColorStop(.25,C[1]);g.addColorStop(1,C[2]);x.fillStyle=g;x.fillRect(0,0,48,48);return skSpr[k]=c}
// ================= v8.1 피할 수 있는 공격 · 오의 연출 =================
// 탄은 항상 이걸로: 0.2초 동안은 맞지 않는다(붙어 있어도 빠져나갈 틈)
function ebShot(x,y,a,v,r,t,dmg,c){G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,t,dmg,c})}
// 칠야귀 공격 예고: 기를 모으는 고리가 좁혀진 뒤 발사
function bTell(b,T,f){G.eff.push({k:'tell',b,t:T,T,c:b.c||'#ff5a4a'});sfx('warn');if(f)G.dq.push({t:T,f:()=>{if(!b.dead&&!G.over)f()}})}
// 소환: 플레이어에게서 260 이상 떨어진 곳, 자리를 먼저 보여 준다
function summon8(b){const P0=[];for(let i=0;i<8;i++){const an=i/8*TAU;let x=b.x+Math.cos(an)*90,y=b.y+Math.sin(an)*90,dx=x-G.px,dy=y-G.py,d=hyp(dx,dy)||1;if(d<260){const a=Math.atan2(b.y-G.py,b.x-G.px)+(i-3.5)*.32;x=G.px+Math.cos(a)*290;y=G.py+Math.sin(a)*290}P0.push([x,y]);G.eff.push({k:'gate',x,y,t:.8,T:.8})}
 G.dq.push({t:.8,f:()=>{if(b.dead||G.over)return;for(const[x,y]of P0){let X=x,Y=y;const d=hyp(x-G.px,y-G.py);if(d<150){const a=Math.atan2(y-G.py,x-G.px);X=G.px+Math.cos(a)*210;Y=G.py+Math.sin(a)*210}spawnE(pick(stTypes()),X,Y)}}})}
function tellDraw(){if(!G)return;cx.save();for(const f of G.eff){if(f.k==='tell'){if(f.b.dead)continue;const k=f.t/f.T;cx.globalAlpha=.35+.6*(1-k);cx.strokeStyle='#ffd0a0';cx.lineWidth=3+5*(1-k);cx.beginPath();cx.arc(f.b.x,bFoot(f.b),f.b.r+12+90*k,0,TAU);cx.stroke()}
  else if(f.k==='cone'){if(f.b.dead)continue;const k=1-f.t/f.T;cx.fillStyle='#ff2a1a';for(const[rr_,al]of[[f.r,.16],[f.r*k,.3]]){cx.globalAlpha=al;cx.beginPath();cx.moveTo(f.b.x,f.b.y);cx.arc(f.b.x,f.b.y,rr_,f.a-.95,f.a+.95);cx.closePath();cx.fill()}cx.globalAlpha=.9;cx.strokeStyle='#ff6a4a';cx.lineWidth=2.5;cx.beginPath();cx.arc(f.b.x,f.b.y,f.r,f.a-.95,f.a+.95);cx.stroke()}
  else if(f.k==='gate'){const k=1-f.t/f.T;cx.globalAlpha=.3+.6*k;const z=f.big?5:1;cx.fillStyle=f.big?'rgba(160,0,10,.5)':'rgba(90,20,140,.45)';cx.beginPath();cx.ellipse(f.x,f.y+30,26*k*z,13*k*z,0,0,TAU);cx.fill();cx.strokeStyle=f.big?'#ff3a2a':'#c07aff';cx.lineWidth=2.5*(f.big?2:1);cx.beginPath();cx.ellipse(f.x,f.y+30,28*z,14*z,0,0,TAU);cx.stroke()}}cx.restore()}
{const _c=casterDraw;casterDraw=function(){_c();tellDraw()}}

// ---------- 오의: 기 모으기 → 기술명 외침과 함께 발동 → 연격 → 마무리 일격 ----------
const cap=(f,v,r,dl)=>smp(f,AU.ctx.currentTime+(dl||0),v,r||1);
function ultSay(h,n){const k=G.hk+'|U'+n,L=VIX[k];sayV('U'+n,G.hk,900);return n===1?clamp((META.opt.voice&&L?L[0][2]:1)+.08,1.05,1.4):0}
function ultCharge(){if(!AU.ctx||!AU.on)return;cap('riser-1s-soft',.75,1);cap('impact-deep-hard',.6,.8);kane(AU.ctx.currentTime,.12,146);duck(.18,1.2)}
function uSum(){let v=0;for(const k of['ult','self','dot'])v+=G.dlog[k]||0;return v}
function ultGo(h){// 기술명과 동시에 첫 타격: 화면이 0.09초 굳는다
 ultSay(h,2);sfx('ult',1);if(AU.ctx&&AU.on){cap('cinematic-slam-massive',.7,1.05);cap('impact-heavy-firm',.55,.9)}G.eff.push({k:'flash',t:.35,T:.35,c:h.col});G.shake=META.opt.shake?24:0;G.imp=.09;G.impF=1;$('hMsg').style.opacity=0;G.sm=.3;G.camZ=1.3;G.uS=[uSum(),G.kills];G.barkT=G.t+6;
 const e=uStamp();e.className='';e.style.setProperty('--uc',h.col);e.innerHTML='<b></b>';e.firstChild.textContent=h.ult[1];void e.offsetWidth;e.className='on';clearTimeout(uStamp.t);uStamp.t=setTimeout(()=>e.className='',1500)}
function uStamp(){let e=$('ustm');if(!e){e=document.createElement('div');e.id='ustm';document.body.appendChild(e)}return e}
function ultEnd(h){// 마무리: 0.2초 정지 + 흑백 반전 한 컷 + 가장 무거운 소리 + 총 피해
 G.imp=.2;G.impF=2;G.shake=META.opt.shake?34:0;G.camZ=1.42;G.sm=.45;if(AU.ctx&&AU.on){cap('cinematic-slam-massive',1,.82);cap('boom-hit-strong',.7,.8);cap('bass-sub-drop-medium',.8,.9);cap('cinematic-metal-big',.35,.7,.05);cap('shimmer-medium-soft',.4,.8,.25)}duck(.15,1);growl(40,.8,.4);
 for(const e of near(G.px,G.py,420)){if(e.boss)continue;const a=Math.atan2(e.y-G.py,e.x-G.px);e.kx+=Math.cos(a)*420;e.ky+=Math.sin(a)*420}
 G.dq.push({t:.25,f:()=>{if(!G.uS)return;const d=Math.round(uSum()-G.uS[0]),k=G.kills-G.uS[1],e=uStamp();clearTimeout(uStamp.t);e.className='';e.innerHTML='<i></i><u></u>';e.firstChild.textContent=d.toLocaleString();e.lastChild.textContent=k>0?`오의 피해 · ${k}마리 처치`:'오의 피해';void e.offsetWidth;e.className='on sum';uStamp.t=setTimeout(()=>e.className='',1700)}})}
// 타격 한 컷: 방사 집중선 + 반전
function impDraw(W,H){if(!G||!(G.imp>0))return;const x0=W/2,y0=H/2,L=Math.hypot(W,H)/2;cx.save();if(G.impF===2&&META.opt.flash&&G.imp>.12){cx.globalCompositeOperation='difference';cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.globalCompositeOperation='source-over'}
 cx.fillStyle=G.impF===2&&G.imp>.12?'rgba(10,0,0,.8)':'rgba(255,245,230,.75)';for(let i=0;i<34;i++){const a=i/34*TAU+Math.sin(i*7.3)*.07,r0=L*(.42+.2*Math.abs(Math.sin(i*3.1))),w=.012+.012*Math.abs(Math.sin(i*5.7));cx.beginPath();cx.moveTo(x0+Math.cos(a)*r0,y0+Math.sin(a)*r0);cx.lineTo(x0+Math.cos(a-w)*L*1.1,y0+Math.sin(a-w)*L*1.1);cx.lineTo(x0+Math.cos(a+w)*L*1.1,y0+Math.sin(a+w)*L*1.1);cx.fill()}cx.restore()}

// ---------- 칠야귀 등장: 전조 → 낙하 → 포효 → 이름 → 도발 ----------
const BTAUNT={red:['灰になるまで、踊れ！','재가 될 때까지 춤춰라!'],white:['一人も、逃がさぬ。','한 놈도 놓치지 않는다.'],flower:['さあ、わたしの花におなり。','자, 내 꽃이 되렴.'],armor:['この鎧、貴様に砕けるか。','이 갑옷, 네놈이 부술 수 있겠느냐.'],snow:['凍えて、眠りなさい。','얼어붙어 잠들거라.'],many:['どの顔で、殺してほしい？','어느 얼굴로 죽여 주랴?'],moon:['千年の夜を、見せてやろう。','천 년의 밤을 보여 주마.'],neon:['青い炎に、呑まれろ！','푸른 불길에 삼켜져라!']};
TR.omen={bpm:58,root:45,sc:'in',lead:'shaku',dr:0,bass:1,seed:97,dens:.2,bell:1,lv:0,eer:1};
// 대사 한 줄과 겹쳐도 끊기지 않는 소리(포효)
function vClip(id,v,rv){if(!AU.ctx||!AU.on)return;const L=VIX[id];if(!L)return;vLoad(L[0][0]).then(b=>{if(!b)return;const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(AU.v);if(rv&&MU.rv){const r=c.createGain();r.gain.value=rv;g.connect(r);r.connect(MU.rv)}s.start(0,L[0][1],L[0][2])}).catch(()=>{})}
function bossPre(m){G.bpre=1;G.preT=G.t+3.7;bgm('omen');vLoad('v_boss2');msg('…땅이 울린다',3.2);sfx('warn');if(AU.ctx&&AU.on){cap('bass-rumble-long',.95,.85);cap('riser-1s-soft',.6,.45,1.5)}
 for(let i=0;i<5;i++)G.dq.push({t:.15+i*.7,f:()=>{G.shake=META.opt.shake?5+i*2.5:0;if(AU.ctx&&AU.on){const t=AU.ctx.currentTime;osc(t,'sine',50,.24,.6,AU.s,.004,36);osc(t+.2,'sine',46,.22,.42,AU.s,.004,34);cap('boom-hit-soft',.25+i*.1,.55)}for(let j=0;j<6;j++)burst('ember',G.px+rr(-VW/2,VW/2),G.py+rr(-VH/2,VH/2),2,60,1,4,'#ff4a2a')}});
 G.dq.push({t:3.6,f:()=>{if(!G.over)spawnBoss(m)}})}
function bossLand(b){b.dz=0;b.state='rise';const id=G.st.boss.split('_')[0],B=BOSS[G.st.boss];
 G.imp=.14;G.impF=1;G.shake=META.opt.shake?36:0;G.camZ=1.3;G.inv=Math.max(G.inv,1.2);if(AU.ctx&&AU.on){cap('cinematic-slam-massive',1,.75);cap('boom-drop-strong',.9,.9);cap('cinematic-drum-massive',.9,.8,.05);cap('bass-sub-drop-medium',.8,.8)}bgm(bossTr());duck(.12,2.2);
 pfx('impacts/ground-slam',b.x,b.y+b.r,{sp:1.3});pfx('nature/quake',b.x,b.y+b.r,{sp:1.4});for(let i=0;i<4;i++)G.eff.push({k:'ring',x:b.x,y:b.y,r:160+i*150,t:.5+i*.14,T:.5+i*.14,c:i%2?'#ffffff':b.c});burst('ember',b.x,b.y,40,380,1.1,6,b.c);burst('ash',b.x,b.y,30,300,1.4,8,'#231c1e');
 // 충격파: 졸개 절반은 스러지고 나머지는 밀려난다
 for(const e of G.en.slice()){if(e.dead||e.elite)continue;const dx=e.x-b.x,dy=e.y-b.y,d=hyp(dx,dy)||1;if(d>900)continue;if(R()<.5)kill(e);else{e.kx+=dx/d*520;e.ky+=dy/d*520}}
 G.barkT=G.t+9;G.dq.push({t:.12,f:()=>{vClip('b_'+id+'|R',1.75,.7);G.shake=META.opt.shake?16:0}});
 G.dq.push({t:.95,f:()=>{if(G.over)return;bossCut(B);sayV(BOSSJ[G.st.boss],'b_'+id)}});
 G.dq.push({t:1.15,f:()=>{b.state='chase';const T=BTAUNT[id];if(T){say(T[1],'',b,3);sayV('T','b_'+id,1500)}}});G.dq.push({t:4.4,f:()=>{if(!G.over&&!b.dead)bark('boss',1)}})}
// 묵직한 발소리
function bossStep(dt){const b=G&&G.boss;if(!b||b.dead||b.state!=='chase')return;b.stp=(b.stp||0)-dt;if(b.stp>0)return;b.stp=.72;const d=hyp(b.x-G.px,b.y-G.py);if(d>650)return;const k=1-d/650;if(META.opt.shake)G.shake=Math.max(G.shake,2+3*k);burst('smoke',b.x,b.y+b.r,3,60,.5,14,'rgba(60,30,30,.5)');if(AU.ctx&&AU.on)smp('boom-hit-soft',AU.ctx.currentTime,.1+.14*k,.55)}
{const _u=y8Upd;y8Upd=function(dt){_u(dt);bossStep(dt)}}

// ---------- 보스가 화면을 벗어나지 않게 ----------
// 화면 가장자리까지의 비율(1 = 화면 끝)
function bossK(b){const X=G.px+(G.cox||0),Y=G.py+(G.coy||0),H=(BHT[bId(b)]||330)-b.r*.9;return Math.max(Math.abs(b.x-X)/(VW/2-60),(b.y+b.r-Y)/(VH/2),Math.min(1.2,((Y-b.y)*TL+H*.8)/(VH*TL/2-20)))}// 위쪽은 체력바에 가리므로 더 좁게
function bossEdge(b){cx.globalAlpha=.85;cx.lineWidth=5;cx.strokeStyle='#0a0206';cx.beginPath();cx.arc(0,0,b.r*1.2,0,TAU);cx.stroke();cx.lineWidth=2.5;cx.strokeStyle='#ffd9a0';cx.beginPath();cx.arc(0,0,b.r*1.2,0,TAU);cx.stroke();cx.globalAlpha=1}
function bossMove(b,dx,dy,d,dt,only){const s=b.s,k=bossK(b);let v=only?0:b.sp*(s.chill?.6:1);if(k>.55)v=Math.max(v,165*P.speed*(.45+(k-.55)*2.6)*(s.chill?.8:1));if(s.frz||d<b.r*.78)v=0;b.x+=dx/d*v*dt;b.y+=dy/d*v*dt;
 // 그래도 벗어나면(빙결·질주) 도약해서 따라붙는다
 b.far=k>.98?(b.far||0)+dt:0;if(!only&&b.far>.6&&!s.frz){b.far=0;BNEW.leap(b)}}
// 가까우면 근접(휘둘러 베기·내려찍기), 멀면 원거리·돌진
function bossPick(b,d){if(d<b.r+120)return pick(['cleave','cleave','slam',b.atk.includes('charge')?'charge':'cleave']);const far=bossK(b)>.7;return pick(b.atk.filter(a=>a!=='slam'&&!(far&&(a==='charge'||a==='spiral'))))}
// 원귀 술사 근접: 0.45초 힘을 모았다가 지팡이를 휘두른다
function casterMelee(e,d,dx,dy,dt,spd){e.cst=0;if(e.swc===undefined)e.swc=.3;e.swc-=dt;if(e.sw>0){if(spd>0)e.sw-=dt;if(e.sw<=0){e.sw=0;e.swc=1.3;sfx('slash');pfx('melee/double-slash',e.x+dx/d*22,e.y+dy/d*22,{...pfxFace(Math.atan2(dy,dx)),pal:'shadow',sp:1.8});if(d<e.r+52){G.hitBy='원귀 술사';hurt(e.dmg*1.15)}}return}
 if(e.swc<=0&&d<e.r+44&&spd>0){e.sw=.45;e.atkT=.9}}
{const _t=tellDraw;tellDraw=function(){_t();if(!G)return;cx.save();for(const e of G.en){if(e.dead||!(e.sw>0))continue;const k=1-e.sw/.45,a=Math.atan2(G.py-e.y,G.px-e.x);cx.globalAlpha=.18+.3*k;cx.fillStyle='#b070ff';cx.beginPath();cx.moveTo(e.x,e.y);cx.arc(e.x,e.y,(e.r+52)*(.5+.5*k),a-.7,a+.7);cx.closePath();cx.fill()}cx.restore()}}

const I3M={"kaede":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[41,82,227,245],[66,93,225,223],[47,85,168,235],[49,78,173,242],[62,81,173,249],[78,97,164,248],[58,46,202,242],[75,61,198,231],[39,53,211,246],[38,48,210,231],[51,54,215,219],[77,61,217,218],[41,89,214,228],[32,77,227,239],[2,88,173,250],[3,89,175,244],[62,87,224,254],[63,0,227,249],[55,53,201,248],[48,50,199,247],[80,79,165,248],[78,79,164,245],[59,28,205,252],[53,42,174,250],[60,80,210,243],[50,99,209,256],[48,100,210,256],[1,129,182,248],[57,130,195,245],[1,97,190,249],[1,115,163,247],[24,71,221,252],[34,53,207,245],[50,113,206,245],[20,0,227,246],[22,0,181,251],[49,95,207,249],[70,54,216,253],[44,54,226,253],[66,82,223,243],[1,87,172,248],[55,98,189,250],[31,63,213,253],[1,78,191,227],[41,0,176,245],[51,76,204,247],[80,77,161,249],[4,85,177,253],[57,87,196,252],[71,81,200,252],[46,61,151,251],[63,90,227,244],[36,34,227,248],[68,79,210,246],[11,85,180,255],[46,71,227,237],[64,69,168,251],[47,56,165,249],[45,0,187,205],[46,83,206,248],[31,0,184,237],[48,67,182,237],[35,69,184,239],[61,67,166,251],[30,102,198,242],[28,0,186,242],[78,48,174,248],[80,49,169,250],[79,49,169,256],[78,61,183,256],[62,75,153,243],[62,74,157,247]]},"ren":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[24,62,227,253],[71,82,204,230],[42,68,174,233],[36,62,180,235],[36,71,179,251],[76,83,183,249],[35,19,183,243],[52,58,227,233],[35,40,227,245],[29,36,209,239],[24,46,213,235],[42,59,227,237],[34,61,227,227],[26,54,227,233],[60,51,169,242],[60,51,169,242],[59,0,226,250],[61,79,227,250],[45,38,190,251],[39,17,180,247],[86,45,187,252],[84,45,187,251],[54,17,205,252],[47,39,171,250],[57,76,215,247],[44,88,220,246],[43,91,219,252],[1,120,189,246],[54,131,194,245],[1,98,190,249],[1,109,165,247],[21,65,227,252],[31,44,217,245],[47,97,216,247],[11,0,227,246],[13,91,189,252],[43,86,221,253],[75,33,226,254],[39,39,227,243],[65,69,224,246],[1,74,178,247],[43,82,193,250],[26,54,222,247],[1,61,193,217],[50,5,178,245],[42,56,212,252],[90,66,174,249],[2,74,182,254],[56,71,204,252],[84,67,204,255],[42,0,184,253],[63,0,227,246],[28,23,227,251],[65,0,214,246],[12,0,185,243],[65,55,227,236],[61,54,193,248],[45,55,163,249],[60,4,194,199],[42,55,214,253],[25,50,193,241],[42,49,190,241],[29,49,191,239],[59,0,201,244],[18,87,199,241],[16,86,190,243],[87,26,179,254],[86,28,174,254],[87,26,176,254],[84,43,185,254],[73,67,157,243],[70,66,156,247]]},"shizuku":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[36,84,227,247],[78,97,199,221],[54,82,165,228],[49,77,168,231],[45,86,167,251],[78,97,170,246],[43,38,170,237],[79,77,211,231],[45,60,215,240],[36,55,197,234],[34,65,203,230],[82,78,206,237],[41,77,217,222],[36,73,227,229],[42,72,180,235],[54,73,180,235],[64,93,213,250],[68,93,227,245],[53,60,176,245],[49,40,169,241],[65,53,183,248],[69,53,180,248],[52,39,198,252],[50,55,168,250],[64,87,203,243],[54,101,208,254],[53,106,206,256],[1,130,180,243],[61,145,194,245],[1,97,185,247],[1,113,162,254],[32,78,211,254],[39,65,199,254],[54,117,201,244],[24,100,227,246],[6,102,178,256],[55,101,209,248],[80,57,209,246],[49,54,222,247],[70,88,214,243],[8,89,167,240],[50,101,190,250],[36,70,206,250],[1,63,179,216],[52,5,171,251],[54,83,200,246],[88,83,158,249],[15,81,174,251],[49,94,191,252],[88,85,193,248],[56,67,149,248],[70,96,227,252],[8,31,227,241],[71,84,203,246],[23,74,178,254],[70,75,227,233],[69,72,174,241],[52,68,161,253],[49,4,185,203],[53,87,202,247],[39,71,180,235],[53,71,176,235],[42,72,177,235],[66,71,163,240],[33,105,197,243],[31,0,181,243],[75,53,185,254],[76,54,169,246],[74,52,179,247],[75,66,177,247],[60,82,152,243],[62,81,157,247]]},"akane":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[26,4,227,249],[62,57,227,227],[35,58,227,246],[36,52,227,250],[37,60,227,246],[59,69,227,244],[37,4,186,245],[73,4,227,233],[40,4,227,246],[34,4,227,241],[24,4,227,236],[77,5,227,239],[33,8,227,226],[26,4,226,228],[54,39,216,246],[55,39,215,248],[1,0,227,253],[7,0,227,252],[51,6,207,253],[44,5,186,249],[80,5,207,252],[80,5,202,246],[16,40,227,252],[49,6,192,203],[54,7,227,246],[48,7,200,252],[23,5,154,253],[1,74,190,243],[36,135,227,244],[1,96,226,248],[1,46,213,249],[1,58,183,251],[4,18,168,245],[1,0,212,252],[14,61,227,246],[15,72,227,252],[53,27,221,241],[43,40,208,245],[4,42,210,248],[35,43,214,246],[1,63,219,245],[42,5,206,250],[82,5,218,253],[85,5,193,246],[85,5,186,252],[83,5,188,248],[86,4,186,249],[1,41,185,248],[56,5,210,252],[84,5,227,254],[13,5,148,254],[48,64,227,245],[4,25,227,251],[48,0,227,246],[1,31,187,244],[66,0,227,238],[4,0,171,245],[1,0,198,249],[56,0,192,202],[1,41,212,250],[13,40,207,246],[35,42,216,245],[20,43,208,241],[60,26,224,240],[23,67,227,240],[21,81,227,240],[84,4,185,249],[83,4,179,250],[82,6,183,245],[82,4,220,254],[26,23,158,243],[44,18,163,247]]},"genzo":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[33,75,227,246],[2,73,227,227],[50,69,170,239],[52,67,172,244],[66,65,176,248],[51,85,166,246],[47,46,204,243],[49,64,200,233],[38,50,212,247],[41,40,213,232],[33,56,215,220],[61,58,221,217],[43,73,219,229],[36,74,227,239],[47,52,217,241],[33,48,220,239],[38,68,227,254],[35,77,227,248],[40,55,204,248],[40,50,201,247],[46,6,156,251],[39,2,156,251],[60,26,208,252],[51,44,192,250],[58,54,211,243],[51,86,205,246],[46,89,207,256],[2,122,184,249],[55,105,194,245],[1,95,191,249],[1,82,168,247],[25,68,223,254],[34,54,206,245],[51,113,204,244],[21,0,227,246],[19,0,182,251],[51,84,212,252],[76,49,219,250],[41,53,226,244],[63,61,224,244],[1,48,174,245],[52,67,190,250],[29,60,214,254],[1,78,185,219],[50,7,217,245],[50,75,209,247],[88,77,161,249],[3,84,178,246],[60,59,197,252],[54,60,200,253],[52,41,198,251],[62,0,227,245],[34,33,227,247],[68,0,211,246],[10,83,181,244],[67,70,227,237],[61,68,171,254],[45,51,162,249],[47,1,185,205],[48,72,206,248],[31,56,184,240],[31,67,182,241],[34,59,184,240],[59,60,165,253],[30,68,197,242],[28,64,186,242],[51,0,173,248],[85,50,169,256],[83,49,171,245],[79,59,184,254],[69,73,157,243],[65,73,157,247]]},"yuki":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[47,87,227,243],[69,92,223,230],[52,82,168,231],[51,79,171,237],[62,83,171,242],[73,92,163,250],[37,46,201,238],[53,55,198,235],[20,43,211,246],[20,40,206,228],[39,47,211,227],[63,55,223,221],[45,83,212,226],[37,81,227,237],[1,84,171,246],[2,83,175,247],[61,81,220,253],[63,81,227,247],[43,46,206,247],[41,42,197,243],[88,72,180,248],[87,72,181,244],[60,27,203,252],[53,42,173,250],[60,77,208,250],[50,88,211,254],[47,94,212,256],[1,132,194,249],[60,140,194,245],[1,96,186,247],[1,113,172,248],[28,69,219,254],[36,54,205,245],[42,113,206,248],[19,0,227,246],[21,0,184,250],[47,89,212,251],[79,44,215,249],[45,48,226,252],[61,76,223,243],[2,82,172,245],[54,97,188,250],[32,61,213,252],[1,74,193,217],[51,5,175,251],[51,74,203,246],[89,69,181,249],[8,82,178,252],[60,86,196,252],[80,75,197,251],[54,54,153,251],[65,86,227,253],[2,29,227,242],[64,0,208,246],[14,81,180,253],[72,62,227,233],[64,63,170,246],[43,57,159,254],[51,2,191,218],[48,82,204,247],[35,0,184,235],[49,60,183,236],[37,60,184,235],[60,59,166,244],[30,101,198,240],[29,0,192,241],[85,43,173,248],[85,45,167,247],[85,44,170,249],[82,52,177,247],[71,72,163,243],[73,70,161,247]]},"haru":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[42,66,173,243],[72,71,161,230],[54,54,166,232],[50,51,167,234],[50,61,167,248],[77,70,170,233],[50,46,168,242],[70,58,169,231],[44,42,174,239],[41,37,179,234],[38,49,177,233],[74,57,158,237],[43,61,175,225],[39,59,179,231],[67,39,179,234],[56,42,179,237],[34,47,163,237],[20,43,208,251],[55,39,164,244],[49,37,174,240],[44,48,180,249],[50,49,180,249],[64,48,152,249],[62,64,168,250],[35,105,211,233],[33,109,207,234],[48,76,172,245],[24,137,179,254],[62,116,179,254],[53,102,186,245],[61,57,156,248],[54,57,158,252],[62,48,161,245],[38,125,201,252],[28,83,199,246],[30,89,198,254],[57,45,176,238],[59,45,178,238],[60,45,178,238],[60,45,179,238],[60,59,176,242],[51,85,188,250],[81,51,194,247],[82,51,183,247],[82,50,172,247],[83,51,172,247],[86,68,162,252],[30,68,177,253],[51,87,193,252],[79,60,171,249],[59,47,167,236],[57,49,166,236],[63,51,174,236],[63,48,178,234],[35,68,180,255],[69,59,177,235],[78,52,154,248],[78,51,154,248],[82,52,150,248],[82,51,169,247],[57,49,178,237],[59,50,178,237],[57,49,174,237],[62,52,168,235],[36,111,216,228],[32,102,211,229],[81,52,192,248],[82,50,173,246],[81,51,185,248],[78,50,154,247],[70,61,157,243],[74,59,159,247]]},"kage":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[55,95,167,244],[71,103,164,227],[66,83,164,225],[55,85,167,241],[68,83,173,247],[72,106,163,246],[43,63,172,245],[56,74,164,233],[48,58,162,245],[45,47,173,233],[58,66,179,220],[49,73,162,219],[61,91,163,229],[44,57,177,239],[73,125,177,253],[73,137,177,254],[54,80,154,238],[46,80,155,237],[53,66,166,248],[56,57,169,247],[34,98,166,253],[35,92,166,252],[62,83,142,254],[37,78,159,254],[50,79,168,237],[50,79,165,236],[51,81,158,237],[33,127,179,238],[19,69,197,187],[55,100,174,247],[24,74,179,247],[33,74,167,256],[53,77,154,254],[37,119,200,244],[19,38,186,201],[39,106,170,253],[45,73,157,237],[32,60,175,245],[44,75,189,234],[40,70,188,232],[52,75,170,245],[59,77,187,250],[90,71,149,249],[76,83,169,254],[60,79,183,245],[73,83,146,247],[92,88,151,251],[37,91,168,251],[67,66,196,252],[51,71,180,251],[82,70,180,251],[26,94,198,254],[40,40,190,247],[68,83,175,246],[41,92,170,253],[74,81,179,237],[73,76,158,238],[50,126,158,254],[72,60,175,203],[50,89,196,246],[46,0,177,237],[43,68,182,238],[40,73,184,238],[41,75,158,237],[40,65,184,231],[42,75,182,235],[93,59,167,250],[94,61,165,249],[93,59,166,250],[90,70,151,249],[72,85,146,243],[66,84,153,243]]},"tsubaki":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[32,75,227,249],[53,88,210,241],[53,68,167,249],[48,59,179,235],[41,68,193,248],[64,89,173,244],[42,27,203,241],[70,71,227,233],[35,52,225,240],[32,48,211,241],[35,58,213,253],[79,70,216,238],[38,73,219,230],[34,71,227,229],[60,60,220,235],[60,62,220,237],[50,58,208,238],[1,80,178,233],[52,54,197,247],[41,26,194,242],[75,18,227,247],[74,23,227,247],[76,8,155,252],[65,103,162,250],[2,83,197,248],[20,131,227,245],[27,112,227,244],[1,116,182,248],[61,141,193,246],[1,100,185,247],[75,85,168,251],[53,94,227,252],[61,63,183,247],[48,116,209,246],[22,97,227,256],[26,100,180,254],[35,59,181,246],[40,59,181,246],[44,59,183,246],[41,60,182,253],[8,81,172,243],[31,87,206,250],[79,57,164,244],[81,57,167,249],[82,57,167,253],[86,57,170,252],[82,73,160,249],[1,86,178,250],[56,89,198,252],[85,79,191,248],[47,64,196,239],[5,78,186,238],[1,95,196,249],[16,0,227,243],[7,83,181,253],[70,67,227,233],[83,2,155,247],[55,98,162,249],[75,0,169,252],[55,65,226,250],[31,0,206,234],[45,62,206,236],[35,62,205,236],[61,64,164,250],[26,105,199,241],[25,100,188,242],[80,50,180,247],[74,50,168,254],[75,50,179,245],[80,58,186,256],[71,54,161,243],[66,51,168,247]]},"oni":{"k":1.45,"y0":26.9,"cx":114.33,"oW":160,"bb":[[49,89,179,247],[40,100,166,241],[71,90,165,244],[77,92,181,248],[72,106,177,253],[57,93,169,239],[85,63,167,254],[82,63,169,246],[65,56,184,231],[51,63,188,235],[49,75,178,234],[86,55,172,245],[67,109,173,247],[27,93,185,245],[64,0,184,247],[77,105,200,249],[69,111,193,249],[67,110,173,247],[90,77,171,248],[73,0,165,248],[54,71,190,252],[43,88,181,243],[68,84,175,247],[90,77,172,248],[60,57,165,239],[64,85,177,247],[81,86,199,245],[1,139,220,256],[2,149,214,246],[1,102,199,252],[78,57,142,249],[87,0,167,249],[80,104,187,239],[14,108,209,251],[14,138,227,244],[17,100,227,251]]},"spider":{"k":1.35,"y0":118.3,"cx":114.33,"oW":150,"bb":[[65,175,169,253],[71,174,164,248],[66,176,169,252],[60,176,168,253],[61,175,167,254],[67,176,168,253],[65,181,164,245],[70,181,159,240],[74,174,161,247],[74,180,163,249],[74,180,162,248],[66,180,164,245],[63,174,165,248],[65,172,165,252],[64,172,167,250],[62,174,166,250],[62,179,176,247],[64,174,164,249],[66,182,164,246],[68,180,163,248],[67,172,163,248],[63,174,165,247],[60,175,176,252],[67,181,163,246],[65,174,164,252],[62,177,166,252],[64,154,169,217],[69,133,145,205],[80,0,157,238],[75,102,154,234],[66,180,164,245],[66,180,165,247],[68,158,170,213],[80,127,160,216],[83,155,152,231],[75,100,152,231]]},"foxe":{"k":1.45,"y0":119.7,"cx":114.33,"oW":140,"bb":[[60,126,155,243],[55,126,156,245],[42,158,154,241],[54,148,154,236],[49,142,154,236],[56,129,158,239],[40,164,161,235],[36,156,161,238],[52,158,156,249],[41,161,156,250],[28,170,161,236],[34,166,161,237],[49,132,152,240],[38,165,153,238],[47,150,156,245],[62,147,159,247],[60,143,158,245],[48,133,152,240],[40,162,154,246],[45,167,152,249],[43,168,163,246],[45,0,162,243],[46,171,162,238],[37,161,156,237],[59,128,152,241],[62,125,150,240],[85,124,170,238],[93,132,174,237],[82,133,176,237],[66,102,176,237],[54,162,155,237],[52,168,154,235],[56,156,140,236],[50,159,137,235],[21,175,137,236],[21,102,138,240]]}};
/* ================= v9: 수묵 그림 · 큰 보스 · 접지감 · 타격감 ================= */
// 한 장에 앞(오른쪽 아래)·뒤(오른쪽 위) 두 시점. 칸 순서: 검사 0~35 / 귀신 0~17
for(const k in I3M){const m=I3M[k];m.img='i3_'+k;if(S3[k])S3[k].i3=m}
s3Ready=k=>!!(S3[k]&&S3[k].i3&&ready(S3[k].i3.img));
const I3W=228,I3H=256;
const EA={idle:[0],run:[0,1,2,3,4,5],atk:[6,7,8,9,10,11],hurt:[0],die:[12,13,14,15,16]};
const HA={idle:[8],run:[0,1,2,3,4,5,6,7],a1:[11,27,27],a2:[12,25,29],a3:[20,21,21],s1:[18,19,20,21],s2:[22,23,24,25],sk:[23,28,29],cast:[30,31,32],throw:[34,33,33],dash:[16],hurt:[8],ult:[26,20,28,29,29],die:[14]};
function i3Cell(k,anim,u){const L=(EMON[k]?EA:HA)[anim]||[0],A=S3[k].m.anims[anim],n=L.length;return A&&A.loop?L[Math.floor(((u%1)+1)%1*n)%n]:L[Math.min(n-1,Math.floor(clamp(u,0,.999)*n))]}
const EMON={oni:1,spider:1,foxe:1};
// 각도 → [뒷모습인가, 좌우 뒤집기]. st를 주면 경계에서 왔다 갔다 하지 않는다
function i3View(a,st){const s=Math.sin(a),c=Math.cos(a);let b=s<-.5,f=c<0;if(st){if(st.b!==undefined){b=st.b?s<-.22:s<-.62;f=st.f?c<.18:c<-.18}st.b=b;st.f=f}return[b?1:0,f?1:0]}
function i3Draw(c,k,cell,v,fl,x,y,scl,flash,tint,shadow){const S=S3[k],m=S.i3,im=img(m.img),col=cell%6+v*6,row=Math.floor(cell/6),bb=m.bb[row*12+col];if(!bb)return;
 const s=S.sc*(scl||1)/m.k,fy=m.y0+S.fy*m.k,bw=bb[2]-bb[0],bh=bb[3]-bb[1],sx=col*I3W+bb[0],sy=row*I3H+bb[1],dx=(bb[0]-m.cx)*s,dy=(bb[1]-fy)*s,w=bw*s,h=bh*s;
 const tf=tint?tintFrame(m,im,tint,sx,sy,bw,bh):null;if(shadow&&!tf)return;const D=()=>tf?c.drawImage(tf,dx,dy,w,h):c.drawImage(im,sx,sy,bw,bh,dx,dy,w,h);
 c.save();c.translate(x,y);if(fl)c.scale(-1,1);D();if(flash){const a=c.globalAlpha;c.globalCompositeOperation='lighter';c.globalAlpha=a*.62;D()}c.restore()}
s3Draw=function(c,k,anim,u,ang,x,y,scl,flash,tint){const[v,f]=i3View(ang);i3Draw(c,k,i3Cell(k,anim,u),v,f,x,y,scl,flash,tint)};
// 달빛이 왼쪽 뒤에서 비춘다 → 발끝에서 오른쪽 앞으로 눕는 그림자
const SHT='brightness(0)';
function castSh(c,f,x,y,a){c.save();c.globalAlpha=a;c.transform(1,0,-.55,-.34,x,y);f(c);c.restore()}

// ---------- 검사 동작 ----------
// [칸, 시작 시점(0~1)]: 짧은 준비 → 빠른 베기 → 여운
// 시점마다(앞/뒤) 이어지는 자세가 달라 따로 짠다
const HSF={thrust:[[11,0],[27,.2]],slash:[[19,0],[25,.22]],slash2:[[20,0],[21,.24]],overhead:[[28,0],[29,.24],[16,.5]],spin:[[18,0],[20,.16],[21,.32],[19,.5],[25,.7]],kneel:[[30,0],[31,.3],[32,.7]],stab:[[11,0],[27,.18]],cast:[[30,0],[31,.3],[32,.65]],throw:[[33,0],[31,.25]],dash:[[16,0],[0,.6]],hurt:[[8,0]],ult:[[26,0],[20,.22],[28,.42],[29,.62]],s1:[[18,0],[19,.16],[20,.32],[21,.5]],s2:[[22,0],[23,.18],[24,.34],[25,.52]]};
const HSB={...HSF,thrust:[[10,0],[16,.2]],slash:[[11,0],[25,.22]],slash2:[[10,0],[25,.2],[16,.42]],overhead:[[27,0],[25,.24],[16,.48]],spin:[[20,0],[19,.18],[12,.36],[25,.54],[16,.76]],stab:[[10,0],[16,.18]],ult:[[26,0],[10,.22],[20,.42],[25,.6],[16,.76]],s1:[[10,0],[20,.18],[25,.36],[16,.55]]};
const HSX={tsubaki:[{thrust:[[10,0],[25,.22]],slash:[[26,0],[25,.22]],slash2:[[23,0],[25,.2],[34,.45]],overhead:[[26,0],[25,.24],[34,.5]],stab:[[10,0],[25,.2]],spin:[[26,0],[23,.2],[24,.4],[25,.62]],ult:[[26,0],[23,.22],[30,.45],[31,.65]],s1:[[26,0],[23,.2],[25,.45]],s2:[[26,0],[24,.2],[25,.45]]},{thrust:[[10,0],[29,.22]],slash:[[14,0],[29,.22]],slash2:[[12,0],[14,.2],[29,.4]],overhead:[[10,0],[29,.24],[17,.5]],stab:[[10,0],[29,.2]],spin:[[12,0],[14,.25],[29,.55]],ult:[[10,0],[14,.25],[29,.5],[30,.7]],s1:[[10,0],[14,.2],[29,.45]],s2:[[23,0],[24,.2],[29,.45]]}],
 haru:[{thrust:[[10,0],[11,.22]],slash:[[25,0],[11,.24]],slash2:[[23,0],[24,.2],[11,.42]],overhead:[[23,0],[11,.3]],stab:[[10,0],[11,.2]],spin:[[25,0],[23,.25],[24,.45],[11,.65]],ult:[[26,0],[25,.22],[24,.42],[11,.6]],s1:[[25,0],[11,.35]],s2:[[23,0],[24,.25],[11,.5]]},{thrust:[[13,0],[18,.22]],slash:[[25,0],[18,.24]],slash2:[[24,0],[25,.2],[30,.42]],overhead:[[23,0],[18,.3]],stab:[[13,0],[18,.2]],spin:[[13,0],[25,.3],[18,.6]],ult:[[26,0],[24,.25],[25,.45],[30,.62]],s1:[[13,0],[18,.35]],s2:[[23,0],[25,.25],[30,.5]]}],
 kage:[{thrust:[[19,0],[21,.2]],slash:[[19,0],[25,.22]],slash2:[[23,0],[24,.22]],overhead:[[28,0],[29,.25],[21,.5]],stab:[[19,0],[21,.18]]},{thrust:[[10,0],[12,.2]],slash:[[11,0],[20,.22]],slash2:[[14,0],[12,.2],[20,.45]],overhead:[[28,0],[25,.25],[24,.5]],stab:[[10,0],[12,.18]]}],
 akane:[{thrust:[[10,0],[27,.2]],slash:[[28,0],[25,.22]],slash2:[[11,0],[29,.24]],overhead:[[28,0],[25,.24],[16,.5]]},{thrust:[[27,0],[16,.2]],slash:[[27,0],[25,.22]],slash2:[[27,0],[25,.2],[16,.42]]}]};
const hSeq=(hk,act,v)=>{const X=HSX[hk];return X&&X[v][act]||(v?HSB:HSF)[act]};
const LUN={thrust:15,slash:9,slash2:9,stab:15,overhead:8,throw:-5,cast:-3,s1:7,s2:9};
const HST={};
s3Hero=function(c,hk,A){const act=A.act||'idle',run=A.run||0,p=clamp(A.p||0,0,1);let ang=A.ang!==undefined?A.ang:((A.face||1)<0?Math.PI:0);const R1=!A.cheap&&HST[hk],Q=hSeq(hk,act,i3View(ang,R1?{...R1.vs}:null)[0]);
 let cell;if(Q){cell=Q[0][0];for(const q of Q)if(p>=q[1])cell=q[0]}else if(run>.3)cell=i3Cell(hk,'run',(A.ph!==undefined?A.ph/12:A.t)/S3[hk].m.anims.run.dur);else cell=8;
 if(A.cheap){const[v,f]=i3View(ang);i3Draw(c,hk,cell,v,f,0,0,1,0,A.tint);return{tip:null}}
 const R0=HST[hk]||(HST[hk]={lt:A.t,cell,v:0,f:0,tw:1,cf:0,vs:{}}),dt=clamp(A.t-R0.lt,0,.1);R0.lt=A.t;
 const[v,f]=i3View(ang,R0.vs);if(f!==R0.f){R0.tw=Q?.8:.35;R0.f=f}R0.tw=Math.min(1,R0.tw+dt*9);
 if(cell!==R0.cell||v!==R0.v){const loco=!Q&&!R0.q&&run>.3;R0.pc=R0.cell;R0.pv=R0.v;R0.cT=R0.cf=loco?.045:.075;R0.cell=cell;R0.v=v}R0.q=Q?1:0;
 let ox=0,oy=0,rot=0,sx=1,sy=1;const dir=f?-1:1;
 if(Q){const e=Math.sin(Math.min(1,p*1.5)*Math.PI/2)*(1-Math.max(0,p-.6)/.4),L=LUN[act]||0;if(p<.18&&L>0){ox=-dir*L*.35*(p/.18);sy=.97;sx=1.03}else{ox=Math.cos(ang)*L*e;oy=Math.sin(ang)*L*.5*e;if(L>0){sx=1+.05*e;sy=1-.025*e}}if(act==='hurt'){rot=-dir*.2*(1-p);ox=-dir*7*(1-p)}if(act==='dash')rot=dir*.1}
 else if(run>.3){const w=(A.ph!==undefined?A.ph/12:A.t)/S3[hk].m.anims.run.dur*TAU*2;oy=-Math.abs(Math.sin(w/2))*1.6;rot=dir*(.035+.012*Math.sin(w))}
 else{const b=Math.sin(A.t*2.5);sy=1+.014*b;sx=1-.006*b;rot=dir*.006*Math.sin(A.t*1.1)}
 const body=(cc,sh)=>{cc.save();cc.translate(ox,oy);cc.rotate(rot);cc.scale(sx*(.25+.75*R0.tw),sy);if(R0.cf>0&&R0.pc!==undefined&&!sh){cc.save();cc.globalAlpha*=R0.cf/R0.cT*.8;i3Draw(cc,hk,R0.pc,R0.pv,f,0,0,1,0,A.tint);cc.restore()}i3Draw(cc,hk,cell,v,f,0,0,1,0,sh?SHT:A.tint,sh);cc.restore()};
 if(R0.cf>0)R0.cf-=dt;if(A.sh)castSh(c,q=>body(q,1),0,1,.42);body(c);if(G)G._hd=body;return{tip:null}};

// ---------- 귀신 크기 ----------
const EBIG=1.24;for(const k in S3E)S3E[k].sc*=EBIG;
// 수묵 원화는 색이 옅어 세피아로 바탕색을 깔고 종류별 색을 입힌다
{const TT={lesser:'sepia(.55) hue-rotate(165deg) saturate(1.5) brightness(.78)',oni:'sepia(.65) hue-rotate(-40deg) saturate(2.3) brightness(.64) contrast(1.12)',caster:'sepia(.75) hue-rotate(215deg) saturate(2.2) brightness(.86)',husk:'sepia(.3) saturate(.5) brightness(.62) contrast(1.2)',giant:'sepia(.7) hue-rotate(-28deg) saturate(1.7) brightness(.66) contrast(1.15)',charger:'sepia(.8) hue-rotate(-12deg) saturate(3) brightness(.95)',splitter:'sepia(.7) hue-rotate(95deg) saturate(1.9) brightness(.88)',wisp:'sepia(.7) hue-rotate(120deg) saturate(2.1) brightness(1.15)'};for(const k in TT)S3E[k].tint=TT[k]}
S3E.spider.sc=1.42;S3E.fox.sc=1.3;S3E.wisp.sc=.8;S3E.giant.sc=1.72;
S3E.crawler={k:'spider',sc:1.12,fo:6,hw:33,hh:25,tint:'sepia(.55) hue-rotate(-50deg) saturate(1.9) brightness(.8)'};
S3E.ghost={k:'oni',sc:1.02,tint:'sepia(.6) hue-rotate(150deg) saturate(1.5) brightness(1.18)',al:.72,fly:1};
S3E.snow={k:'oni',sc:1.05,tint:'sepia(.35) hue-rotate(170deg) saturate(.9) brightness(1.42)',al:.9,fly:1};
for(const k in EN)EN[k].r=Math.round(EN[k].r*1.12);
// 정예: 보통 귀신의 두 배 가까이, 검사보다 확실히 크게
function eScl(type,elite){const E=S3E[type];return elite?clamp(E.sc*1.9,E.k==='oni'?2.05:2.3,E.k==='oni'?2.3:2.7):E.sc}
const eFoot=e=>e.y+(e.scl!==undefined?(e.fo||49)*e.scl:e.r*1.05)/TL;
function eShadows(){if(META.opt.lowfx||QL>=2)return;const al=.36*clamp((105-UNC)/40,0,1);for(const e of G.en){const E=S3E[e.type];if(e.dead||(al<.02&&!e.elite)||!E||E.fly||e._cell===undefined||!onScreen(e)||!s3Ready(E.k))continue;up(e.y);castSh(cx,c=>i3Draw(c,E.k,e._cell,e._v,e._f,0,0,e.scl,0,SHT,1),e.x,e.y+(e.fo||49)*e.scl,e.elite?.36:al);dn(e.y)}}
function drawInkE(e,E3,T){const scl=e.scl||eScl(e.type,e.elite),ang=Math.atan2(G.py-e.y,G.px-e.x),vs=e.vs||(e.vs={});const[v,f]=i3View(ang,vs);let an='run',u=T*e.sp/60*.8+e.ph;if(e.atkT>0){an='atk';u=1-e.atkT/.9}if(e.s.frz||G.frozenT>0){an='idle';u=0}
 const cell=i3Cell(E3.k,an,u);e._cell=cell;e._v=v;e._f=f;const dir=f?-1:1,w=u*TAU,fy=e.y+(e.fo||49)*scl;let ox=0,oy=0,rot=0,sx=1,sy=1;
 if(an==='run'){rot=dir*(.04+.045*Math.sin(w));oy=-Math.abs(Math.sin(w))*2.4*scl;sy=1+.02*Math.sin(w*2)}else if(an==='atk'){const q=clamp((u-.25)/.3,0,1),b=u<.25?u/.25:1-q;rot=dir*(-.1*b+.16*Math.sin(q*Math.PI));ox=dir*(-5*b+13*Math.sin(q*Math.PI))*scl;sy=1-.05*Math.sin(q*Math.PI);sx=1+.06*Math.sin(q*Math.PI)}
 if(E3.fly){oy+=-9*scl+Math.sin(T*2.6+e.ph)*4;rot*=.4}
 // 맞은 순간: 몸이 젖혀지고 눌린다
 if(e.rc>0){const k=e.rc/.16;ox+=Math.cos(e.ra||0)*9*k*(e.elite?.5:1);oy+=Math.sin(e.ra||0)*4*k;rot+=(Math.cos(e.ra||0)>0?1:-1)*.2*k*(e.elite?.45:1);sx*=1+.12*k;sy*=1-.1*k}
 if(e.elite&&!META.opt.lowfx){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.34+.1*Math.sin(T*5);const r=70*scl;cx.drawImage(glowSpr('rgba(255,120,30,.8)',96),e.x-r*.72,fy-r*1.55,r*1.44,r*1.7);cx.restore();if(R()<.25)addP('ember',e.x+rr(-26,26)*scl,fy-rr(0,40)*scl,rr(-8,8),-46,.8,3.4,'#ff9a3a')}
 const cov=(e.elite||scl>1.5)&&eFoot(e)>G.py+56/TL&&Math.abs(e.x-G.px)<46*scl&&eFoot(e)-G.py<150*scl/TL;e._cv=(e._cv??1)+((cov?.48:1)-(e._cv??1))*.15;cx.save();cx.globalAlpha=(E3.al||1)*e._cv;{const c=Math.cos(rot),n=Math.sin(rot);cx.transform(c*sx,n*sx,-n*sy,c*sy,e.x+ox,fy+oy)}i3Draw(cx,E3.k,cell,v,f,0,0,scl,e.fl>0,e.s.frz?'saturate(.2) brightness(1.4)':eTint(E3.tint));cx.restore();
 lookDeco(e,scl,!!E3.hw&&E3.hh<30,ang);
 const s2=e.s;if(s2.burn&&R()<.35)addP('ember',e.x+rr(-e.r,e.r)*.6,e.y,rr(-10,10),-40,.6,3,'#ff7a2a');if(s2.shock&&R()<.25)addP('spark',e.x+rr(-e.r,e.r),e.y+rr(-e.r,e.r),rr(-80,80),rr(-80,80),.15,3,'#fff27a');if(s2.bleed&&R()<.1)addP('drop',e.x,e.y,rr(-20,20),-20,.5,2,'#c8102a');
 if(e.elite){const top=e.y-(e.hh||52*scl)-8,W=64;cx.fillStyle='#000b';cx.fillRect(e.x-W/2-1,top-1,W+2,8);cx.fillStyle='#ffcc33';cx.fillRect(e.x-W/2,top,W*clamp(e.hp/e.mhp,0,1),6)}}
warmTick=function(){if(WQ.g!==G){WQ.g=G;WQ.q=[];stTypes();const L=[...new Set([...(G._types||[]),'wisp'])].reverse();const add=(k,tn,ls)=>{const m=S3[k].i3,im=m.img;for(const an of ls)for(const cell of EA[an])for(let v=0;v<2;v++){const col=cell%6+v*6,row=Math.floor(cell/6),b=m.bb[row*12+col];if(b)WQ.q.push([m,tn,col*I3W+b[0],row*I3H+b[1],b[2]-b[0],b[3]-b[1]])}};
  for(const t of L){const E=S3E[t];if(!E||!s3Ready(E.k))continue;add(E.k,SHT,['atk','run']);const tn=eTint(E.tint);if(tn)add(E.k,tn,['die','atk','run'])}}
 for(let i=0;i<4&&WQ.q.length;i++){const j=WQ.q[WQ.q.length-1];if(!tintFrame(j[0],img(j[0].img),j[1],j[2],j[3],j[4],j[5]))break;WQ.q.pop()}};

// ---------- 보스 전신 ----------
const BSM={many:[[310,720,48],[309,720,48]],snow:[[329,734,19],[335,734,19]],armor:[[303,716,32],[343,673,39]],flower:[[305,721,33],[314,716,40]],white:[[232,716,38],[233,716,38]],moon:[[318,716,30],[322,714,46]],red:[[305,720,24],[280,703,41]],neon:[[313,721,39],[338,721,41]]};
const BHT={many:350,snow:325,armor:350,flower:320,white:330,moon:345,red:335,neon:325};
const bId=b=>b.img.replace('x_','');
const bReady=b=>ready('bs_'+bId(b)+'_0')&&ready('bs_'+bId(b)+'_1');
const bFoot=b=>b.y+b.r*.9/TL;
function drawBoss(b,T){const id=bId(b);up(b.y);if(!bReady(b)){const sp=bossSpr(b.img,b.r,b.c);if(sp){cx.drawImage(sp,b.x-sp.width/2,b.y-sp.height/2-(b.dz||0))}dn(b.y);return}
 const dt=clamp(T-(b._lt??T),0,.1);b._lt=T;const tel=G.eff.find(f=>f.k==='tell'&&f.b===b);if(tel)b._ap=tel.t<tel.T*.5?.4:Math.max(b._ap||0,0);else if(b.state==='dash'||b.state==='spiral'||b.state==='leap'||b.state==='drop'||(b.state==='tele'&&b.tt<.35))b._ap=.35;else b._ap=Math.max(0,(b._ap||0)-dt);
 b._k=clamp((b._k||0)+(b._ap>0?1:-1)*dt/.11,0,1);const k=b._k,H=(BHT[id]||335)*(innerHeight<520?.86:1),wantF=G.px>b.x+(b._f?-24:24);if(wantF!==!!b._f){b._f=wantF;b._tw=.3}b._tw=Math.min(1,(b._tw??1)+dt*6);
 const fy=b.y+b.r*.9,mv=b.state==='chase'&&!b.s.frz,st=T*4.36,dz=b.dz||0,wind=(b.state==='tele'||(tel&&tel.t>=tel.T*.5))?1:0;b._w=(b._w||0)+(wind-(b._w||0))*.2;
 let rot=(mv?.022*Math.sin(st):0)+.008*Math.sin(T*1.3)+(b._f?-1:1)*(.07*b._w-.05*k),oy=mv?-Math.abs(Math.sin(st))*5:0,sy=1+.012*Math.sin(T*2)-.05*b._w,sx=1+.03*b._w,skew=.018*Math.sin(T*1.7),ox=(b._f?1:-1)*(-9*b._w+16*k*(b.state==='dash'?1.3:.7));
 if(b.rc>0){const q=b.rc/.16;ox+=Math.cos(b.ra||0)*4*q;sx+=.018*q;sy-=.018*q}
 const one=(c,i,sh)=>{const m=BSM[id][i],im0=img('bs_'+id+'_'+i),s=H/(BSM[id][0][1]-BSM[id][0][2]);let im=im0;if(sh)im=tintSpr2(im0,SHT);else if(G.look&&G.look.bf)im=tintSpr2(im0,G.look.bf);c.drawImage(im,-m[0]*s,-m[1]*s,im0.naturalWidth*s,im0.naturalHeight*s)};
 const pose=(c,sh)=>{c.save();c.translate(ox,oy);c.rotate(rot);c.transform(sx*(.3+.7*b._tw)*(b._f?-1:1),0,skew,sy,0,0);const a=c.globalAlpha;if(k<.5){one(c,0,sh);if(k>0&&!sh){c.globalAlpha=a*k*2;one(c,1)}}else{one(c,1,sh);if(k<1&&!sh){c.globalAlpha=a*(1-k)*2;one(c,0)}}c.globalAlpha=a;c.restore()};
 // 그림자
 const sk=Math.max(.25,1-dz/900);cx.fillStyle='rgba(0,0,0,.55)';cx.beginPath();cx.ellipse(b.x,fy+2,b.r*1.05*sk,b.r*.26*sk,0,0,TAU);cx.fill();if(!dz&&!META.opt.lowfx)castSh(cx,c=>pose(c,1),b.x,fy,.4);
 cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=(b.rage?.5:.34)+Math.sin(T*(b.rage?9:5))*.08;cx.drawImage(glowSpr(b.c,128),b.x-H*.52,fy-H*1.08-dz,H*1.04,H*1.2);cx.restore();
 const hid=eInFront(fy,b);cx.save();cx.globalAlpha=hid;cx.translate(b.x,fy-dz);pose(cx);if(b.fl>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.34*hid;pose(cx)}cx.restore();dn(b.y);
 if(R()<.6)addP('ember',b.x+rr(-b.r,b.r),fy/TL-b.y/TL+b.y-rr(0,120),rr(-20,20),-70,1,4,b.c);if(R()<.3)addP('smoke',b.x+rr(-b.r,b.r),bFoot(b),0,-14,1.2,20,'rgba(30,10,24,.7)')}
// 검사가 보스 몸 뒤에 있으면 살짝 비쳐 보이게
function eInFront(fy,b){const behind=G.py+56/TL<bFoot(b)-6&&Math.abs(G.px-b.x)<120&&bFoot(b)-G.py<330;b._hid=(b._hid??1)+((behind?.55:1)-(b._hid??1))*.15;return b._hid}
function tintSpr2(im,t){const m=im._tc2||(im._tc2={});if(m[t])return m[t];const f=document.createElement('canvas');f.width=im.naturalWidth;f.height=im.naturalHeight;const x=f.getContext('2d');x.filter=t;x.drawImage(im,0,0);return m[t]=f}
// 보스가 있으면 화면이 보스 쪽으로 살짝 열린다 (큰 몸이 잘리지 않게)
function camStep(dt){const b=G.boss;let tx=0,ty=0;if(b&&!b.dead){const u=innerWidth<innerHeight?.6:1,lo=innerHeight<520;tx=clamp((b.x-G.px)*.3,-VW*.14,VW*.14);ty=clamp((b.y-G.py)*.3-(lo?175:95)*u,-VH*(lo?.27:.2),VH*(lo?.02:.08))}const k=Math.min(1,dt*2.6);G.cox=(G.cox||0)+(tx-(G.cox||0))*k;G.coy=(G.coy||0)+(ty-(G.coy||0))*k;
 if(G.kt>0)G.kt-=dt;if(G.msx!==undefined){G.aimX=G.px+(G.cox||0)+G.msx/ZOOM;G.aimY=G.py+(G.coy||0)+G.msy/ZOOM/TL}}

// ---------- 바닥 ----------
const GRM={red:'grass',white:'bamboo',flower:'stone',armor:'ash',snow:'snow',many:'stone',moon:'ash',neon:'grass'};
const grOf=st=>'gr_'+(GRM[String(st.boss||'red').split('_')[0]]||'grass');
groundFill=function(st){const n=grOf(st),ok=ready(n),key=st.id+(ok?1:0);if(GF.id!==key){GF.id=key;let c;if(ok){const im=img(n);c=mk(im.naturalWidth,im.naturalHeight);const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='soft-light';x.globalAlpha=.35;x.fillStyle=st.g&&st.g[1]||'#223';x.fillRect(0,0,c.width,c.height)}else c=groundPat(st);GF.p=cx.createPattern(c,'repeat')}return GF.p};
// 먹물 자국: 귀신이 스러진 자리에 튄다
const BLOT=[];function blot(i){if(BLOT[i])return BLOT[i];const c=mk(150,150),x=c.getContext('2d'),r=seeded(i*97+13);x.translate(75,75);x.fillStyle='#0b0709';const P=[];const n=16;for(let k=0;k<n;k++){const a=k/n*TAU,d=20+r()*12;P.push([Math.cos(a)*d,Math.sin(a)*d])}x.beginPath();for(let k=0;k<=n;k++){const p=P[k%n],q=P[(k+1)%n];const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;k?x.quadraticCurveTo(p[0],p[1],mx,my):x.moveTo(mx,my)}x.fill();
 for(let k=0;k<13;k++){const a=r()*TAU,d=26+r()*42,s=1.5+r()*5*(1-d/90);x.beginPath();x.ellipse(Math.cos(a)*d,Math.sin(a)*d,s*2.3,s,a,0,TAU);x.fill()}x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,8,22,.55)';x.beginPath();x.arc(-6,-4,17,0,TAU);x.fill();return BLOT[i]=c}
function addBlot(x,y,s,a){const L=G.blots||(G.blots=[]);if(L.length>=(META.opt.lowfx?12:46))L.shift();L.push({x,y,s,a:a??R()*TAU,i:Math.floor(R()*5),t:7})}
function drawBlots(dt){const L=G.blots;if(!L||!L.length)return;for(const b of L){b.t-=dt;if(!near2(b))continue;const k=Math.min(1,(7-b.t)/.07);cx.save();cx.globalAlpha=Math.min(.62,b.t*.25);cx.translate(b.x,b.y);cx.rotate(b.a);const s=b.s*(.5+.5*k);cx.drawImage(blot(b.i),-75*s,-75*s,150*s,150*s);cx.restore()}G.blots=L.filter(b=>b.t>0)}
// 발자국 먼지
function footDust(dt){if(!G||G.paused)return;const mv=hyp(G.mx,G.my)>0;if(!mv){G.fd=0;return}G.fd=(G.fd||0)+dt*(G.dashT>0?4:1);if(G.fd<.17)return;G.fd=0;G.fs=-(G.fs||1);const y=G.py+58/TL;const c={snow:'rgba(225,232,245,.55)',ash:'rgba(120,100,96,.5)'}[grOf(G.st).slice(3)]||'rgba(120,118,110,.42)';addP('smoke',G.px-G.mx*8+G.fs*5,y,-G.mx*26,-G.my*14-10,.5,7,c);
 const L=G.feet||(G.feet=[]);L.push({x:G.px-G.mx*4-G.my*G.fs*5,y:y+G.mx*G.fs*3,a:Math.atan2(G.my,G.mx),t:2.4});if(L.length>26)L.shift()}
function drawFeet(dt){const L=G.feet;if(!L)return;cx.fillStyle='#05060a';for(const f of L){f.t-=dt;cx.globalAlpha=Math.max(0,Math.min(.34,f.t*.2));cx.beginPath();cx.ellipse(f.x,f.y,6,2.8,f.a,0,TAU);cx.fill()}cx.globalAlpha=1;G.feet=L.filter(f=>f.t>0)}

// ---------- 타격감 ----------
{const h0=hit;hit=function(e,d,el,dot,kb){const hp0=e.hp,v=h0(e,d,el,dot,kb);if(!v||!G||(dot&&!e.dead))return v;const a=Math.atan2(e.y-G.py,e.x-G.px);e.rc=.16;e.ra=a;
 const nCut=G.cutN||0;if(nCut<(META.opt.lowfx?3:9)&&onScreen(e)&&(v>12||e.dead)){G.cutN=nCut+1;const big=v>e.mhp*.35||e.elite||e.boss,by=e.boss?e.y-rr(-20,110)/TL:e.y-rr(-6,22);G.eff.push({k:'cut',x:e.x+rr(-6,6),y:by,a:a+Math.PI/2+rr(-.75,.75),r:(big?74:46)*(e.boss?1.35:1)*rr(.85,1.15),t:.17,T:.17,c:({fire:'#ffb050',water:'#8fdcff',thunder:'#fff48a',frost:'#d8f6ff',blood:'#ff4058',wind:'#c8ffe0'})[el]||'#fff'});
  for(let i=0;i<(big?5:2);i++){const q=a+rr(-.5,.5),sp=rr(180,big?460:320);addP('spark',e.x,by,Math.cos(q)*sp,Math.sin(q)*sp,rr(.14,.28),big?4.5:3,i%2?'#fff':'#ffd9a0')}}
 if((e.elite||e.boss)&&!dot&&v>e.mhp*.004)hitSnd(1);else if(!dot)hitSnd(0);return v};
 const k0=kill;kill=function(e){if(e.dead)return;const a=Math.atan2(e.y-G.py,e.x-G.px),n=(G.corpses||[]).length;k0(e);if(!onScreen(e)||e.boss)return;const c=G.corpses&&G.corpses.length&&G.corpses[G.corpses.length-1];if(c&&c.x===e.x){c.scl=e.scl;c.vx=Math.cos(a)*(e.elite?120:210);c.vy=Math.sin(a)*(e.elite?120:210);c.e=e.elite;c.y0=e.y;c.vf=e.vs?[e._v,e._f]:null;c.al=S3E[e.type]&&S3E[e.type].al}
  const fy=eFoot(e);addBlot(e.x+Math.cos(a)*18,fy+Math.sin(a)*10,(e.elite?1.7:.62)*rr(.8,1.2),a);for(let i=0;i<(e.elite?16:5);i++){const q=a+rr(-.6,.6),sp=rr(120,360);addP('inkd',e.x,e.y,Math.cos(q)*sp,Math.sin(q)*sp-40,rr(.25,.5),rr(2,e.elite?7:4.5),'#120a10')}
  if(e.elite){G.imp=Math.max(G.imp||0,.07);G.impF=1;kick(a,16)}}}
function kick(a,n){if(!META.opt.shake)return;G.ka=a;G.kn=n;G.kt=.13}
let HSN=0;function hitSnd(big){if(!AU.ctx||!AU.on)return;const t=AU.ctx.currentTime;if(t-HSN<(big?.1:.075))return;HSN=t;if(big){smp('impact-heavy-firm',t,.3,rr(.95,1.12));smp('impact-medium-firm',t,.26,rr(1.1,1.3))}else smp('impact-medium-firm',t,.17,rr(1.15,1.55))}
{const d0=drawFx;drawFx=function(f){if(f.k!=='cut')return d0(f);const q=1-f.t/f.T,g=Math.min(1,q/.3),th=(1-q)*(f.r>60?8:5.5);up(f.y);cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);const L=f.r*g,L0=-f.r*(1-Math.max(0,q-.35)/.65*1.4);cx.globalAlpha=.55;cx.fillStyle=f.c;cx.beginPath();cx.moveTo(L0,0);cx.quadraticCurveTo(0,-th*2,L,0);cx.quadraticCurveTo(0,th*2,L0,0);cx.fill();cx.globalAlpha=1;cx.fillStyle='#fff';cx.beginPath();cx.moveTo(L0,0);cx.quadraticCurveTo(0,-th*.8,L,0);cx.quadraticCurveTo(0,th*.8,L0,0);cx.fill();cx.restore();dn(f.y)}}
{const u0=y8Upd;y8Upd=function(dt){u0(dt);if(!G)return;G.cutN=0;for(const e of G.en)if(e.rc>0)e.rc-=dt;if(G.boss&&G.boss.rc>0)G.boss.rc-=dt;footDust(dt);for(const c of G.corpses||[])if(c.vx){c.x+=c.vx*dt;c.y+=c.vy*dt*.6;c.y0+=c.vy*dt*.6;c.vx*=.88;c.vy*=.88}}}
// 기본 공격: 휘두르는 방향으로 화면이 밀리고, 맞으면 묵직하게 걸린다
{const b0=basicAtk;basicAtk=function(){const c0=G&&G.anim;b0();if(!G||G.anim===c0||!G.anim)return;const k=G.cmb,a=G.lastAim;G.anim.d=k===2?.42:.36;G.dq.push({t:.115,f:()=>{const q=near(G.px,G.py,95).length;if(q){kick(a,k===2?9:5);if(k===2){for(const e of near(G.px,G.py,90*P.area))if(!e.boss&&inArc(e,G.px,G.py,a,1.1)){e.kx+=Math.cos(a)*150;e.ky+=Math.sin(a)*150}G.shake=Math.max(G.shake,META.opt.shake?4:0)}}}})}}
// 보스 몸통까지 맞게: 서 있는 몸 위쪽도 판정에 넣는다
{const n0=near;near=function(x,y,r){const o=n0(x,y,r),b=G.boss;if(b&&!b.dead&&!b.dz&&!o.includes(b)){const cy=b.y-95/TL,hx=b.r*.85+r,hy=120/TL+r;if(((x-b.x)/hx)**2+((y-cy)/hy)**2<1)o.push(b)}return o}}
// 새 그림이 다 준비된 뒤 출진하도록 미리 부른다
function preV9(st,hk){const id=st&&st.boss?String(BOSS[st.boss].img).slice(2):'red';return['e_fx','i3_'+hk,'i3_oni','i3_spider','i3_foxe',grOf(st),'bs_'+id+'_0','bs_'+id+'_1']}

const FXM={"hand":[24,3,287,330],"spike":[339,9,330,318],"eye":[676,3,328,330],"orb":[1011,5,330,326],"pillar":[1388,3,248,330],"fring":[1686,3,323,330],"ball":[2019,71,330,193],"patch":[3,387,330,234],"ofuda":[352,339,303,330],"seal":[675,339,330,329],"light":[1042,339,268,330],"lotus":[1347,349,330,309],"crys":[1683,367,330,274],"lance":[2019,411,330,186],"snow":[3,676,330,328],"icicle":[383,675,241,330],"burst":[675,688,330,304],"crater":[1011,700,330,279],"boom":[1347,678,330,323],"shock":[1683,684,330,312],"tent":[2023,675,321,330],"smoke":[3,1018,330,315],"claw":[349,1011,309,330],"kunai":[675,1074,330,203],"arc":[1027,1011,297,330],"thin":[1355,1011,314,330],"spin":[1684,1011,327,330],"thrust":[2019,1090,330,171],"soul":[50,1347,235,330],"crow":[339,1357,330,309],"lamp":[697,1347,285,330],"moon":[1011,1347,329,330],"bolt":[1374,1347,276,330],"zig":[1683,1415,330,193],"elec":[2019,1354,330,316],"cloud":[3,1728,330,240],"wave":[339,1705,330,285],"whirl":[675,1683,329,330],"geyser":[1017,1683,317,330],"warc":[1347,1685,330,325],"torn":[1703,1683,289,330],"warc2":[2020,1683,328,330],"gust":[3,2074,330,220],"leaf":[343,2019,322,330]};
/* ================= v10: 수묵 기술 효과 ================= */
const FXS={};// 조각 그림 (색 입힌 것은 한 번만 만들어 둔다)
const FXMONO={arc:1,thin:1,spin:1,thrust:1,burst:1,shock:1,crater:1};
const PCOL={fire:'#ff8436',volt:'#ffdf6a',water:'#6fbdf0',metal:'#efe9dc',leaf:'#8fe0b0',ice:'#c4ecff',arcane:'#ffcf7a',shadow:'#a87fe0',spirit:'#7fcaff',blood:'#ff4646',petal:'#ff9fc4',night:'#9484c0',gold:'#ffd06a',earth:'#d0ab74',soul:'#c58bff'};
function fxs(n,c){const m=FXM[n];if(!m||!ready('e_fx'))return null;const k=n+(c||'');let s=FXS[k];if(s)return s;s=mk(m[2],m[3]);const x=s.getContext('2d'),im=img('e_fx'),D=()=>x.drawImage(im,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);D();
 if(c){const dp=c.endsWith('!');if(dp)c=c.slice(0,-1);x.globalCompositeOperation=FXMONO[n]?'multiply':'color';x.fillStyle=c;x.fillRect(0,0,m[2],m[3]);if(dp){x.globalCompositeOperation='multiply';x.fillRect(0,0,m[2],m[3])}x.globalCompositeOperation='destination-in';D()}return FXS[k]=s}
// 가운데 기준으로 그리기 / 발치 기준으로 세우기
function fxC(n,c,x,y,w,h,rot,fy){const s=fxs(n,c);if(!s)return;cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(fy)cx.scale(1,-1);cx.drawImage(s,-w/2,-h/2,w,h);cx.restore()}
function fxB(n,c,x,y,w,h,fl,lean){const s=fxs(n,c);if(!s)return;cx.save();cx.translate(x,y);if(fl)cx.scale(-1,1);if(lean)cx.transform(1,0,lean,1,0,0);cx.drawImage(s,-w/2,-h*.94,w,h);cx.restore()}
const fxA=n=>{const m=FXM[n];return m?m[2]/m[3]:1};
const eo=t=>1-(1-t)*(1-t)*(1-t);

// 종류 → [그림, 움직임, 크기, 길이(초), 옵션]
const FXD={
 'melee/thrust':['thrust','stab',190,.24],'melee/heavy-cleave':['arc','slash',300,.34],'melee/spin-slash':['spin','spin',300,.42],'melee/double-slash':['thin','slash2',210,.3],'melee/dagger-flurry':['claw','slash2',150,.28],'melee/whip-crack':['arc','slash',330,.32],'melee/spear-sweep':['warc2','slash',330,.34],'melee/scythe-reap':['moon','slash',240,.34],'melee/hammer-smash':['crater','burst',240,.5,{up:1}],
 'impacts/hit-spark':['burst','burst',84,.18],'impacts/crit-hit':['burst','burst',130,.22],'impacts/blunt-hit':['burst','burst',90,.18],'impacts/parry':['burst','burst',150,.26],'impacts/shield-block':['shock','burst',170,.28],'impacts/ground-slam':['crater','burst',270,.55,{up:1,ring:1}],'impacts/heavy-landing':['crater','burst',240,.5,{up:1,ring:1}],
 'explosions/big-explosion':['boom','burst',300,.6,{up:1,ring:1}],'explosions/implosion':['burst','burst',280,.34],'explosions/smoke-bomb':['smoke','puff',230,.9],'shadow/dark-explosion':['smoke','puff',330,.7],
 'fire/fire-ring':['fring','ringG',360,.6],'fire/fire-tornado':['pillar','loop',210,1.6],'fire/spirit-flame':['soul','loop',74,1.2],
 'lightning/lightning-strike':['bolt','bolt',330,.34],'lightning/thunderclap':['elec','burst',290,.36],'lightning/storm-cloud':['cloud','hover',84,1.6],
 'water/whirlpool':['whirl','swirlG',330,1.4],'water/wave-crash':['wave','surge',250,.55],'water/geyser':['geyser','rise',250,.7],
 'ice/frost-nova':['snow','ringG',340,.6],'ice/icicle-fall':['icicle','fall',190,.42],'ice/ice-lance':['lance','fly',120,1.2],'ice/ice-shatter':['crys','burst',130,.34],'ice/blizzard-vortex':['snow','swirlG',420,1.4],'status/frozen':['crys','stand',86,1.4],
 'nature/tornado':['torn','loop',190,1.6],'nature/quake':['crater','burst',300,.6,{up:1,ring:1}],'nature/poison-cloud':['smoke','loopC',190,1.6,{c:'#7fae4a',al:.6}],
 'holy/divine-shield':['shock','shield',150,1],'holy/smite':['light','rise',230,.5],'holy/holy-pillar':['light','rise',300,.7],'holy/heal':['lotus','bloom',150,.8],'holy/heal-aoe':['seal','ringG',330,1],
 'arcane/magic-circle-cast':['seal','ringG',400,1.3],'arcane/mana-burst':['ofuda','burst',82,.35,{ring:1}],'arcane/blink-out':['smoke','puff',130,.45],'arcane/blink-in':['smoke','puff',150,.45],
 'shadow/shadow-tendrils':['tent','rise',190,1.4],'shadow/hex-sigil':['eye','ringG',250,1],'spawn/soul-rise':['soul','bloom',90,.8],'status/rage':['pillar','aura',200,1],'ui/level-up':['seal','ringG',260,.9],
 'projectiles/arrow':['thrust','fly',70,1.2],'critters/bird':['crow','bird',78,1.6]};
pfx=function(id,x,y,o={}){const d=FXD[id];if(!d||!G)return null;const op=d[4]||{},cap=META.opt.lowfx?16:44;if(PX.list.length>=cap){const i=PX.list.findIndex(q=>!q.fol&&!q.life);PX.list.splice(i<0?0:i,1)}
 const pal=o.pal,fs=o.s||(d[0]==='soul'&&pal==='fire'?'pillar':d[0]),mono=FXMONO[fs],c=o.c||op.c||(pal?(mono||/spirit|petal|blood|shadow|night|soul|ice|metal/.test(pal)?PCOL[pal]:null):mono?null:null);let sz=d[2];if(o.opt){if(o.opt.reach)sz=o.opt.reach*4.1;else if(o.opt.radius)sz=o.opt.radius*4.4;else if(o.opt.height)sz=o.opt.height*2;else if(o.opt.length)sz=o.opt.length*4}
 const it={id,s:fs,k:d[1],sz:sz*(o.z||1),T:d[3],op,c,x,y,a:o.flip?(o.angle||0)+Math.PI:o.angle||0,fl:!!o.flip,life:o.life||0,al:o.al,dy:o.dy||0,fol:o.fol||null,t:0,off:0,rs:R()*TAU,f:{stop(){it.off=it.off||1e-6},done:()=>it.dead,options:{x,y}}};PX.list.push(it);return it};
pxUpd=function(dt){for(const q of PX.list){q.t+=dt;if(q.fol&&!q.off){const p=q.fol(q);if(p){q.x=p[0];q.y=p[1];if(p[2]!==undefined)q.a=p[2]}else q.off=1e-6}const long=q.life||q.fol||/loop|hover|swirlG|aura|shield|bird|fly|stand/.test(q.k);if(!q.off&&((q.life&&q.t>q.life)||(!q.life&&!q.fol&&q.t>q.T)||q.t>20))q.off=1e-6;if(q.off){q.off+=dt;if(!long||q.off>.2)q.dead=1}}PX.list=PX.list.filter(q=>!q.dead)};
const FXG={ringG:1,swirlG:1},CLOUDY=106;// CLOUDY: 먹구름 높이(머리 바로 위)
function fxAlpha(q){return(q.al||1)*(q.off?Math.max(0,1-q.off/.2):1)}
function fxOne(q){const n=q.s,c=q.c,ar=fxA(n),S=q.sz,W=ar>=1?S:S*ar,H=ar>=1?S/ar:S,rep=q.life||q.fol,p=rep?Math.min(1,q.t/q.T):clamp(q.t/q.T,0,1),A=fxAlpha(q),T=q.t,J=Math.floor(T*11);cx.globalCompositeOperation='source-over';
 const shock=()=>{if(q.op.ring&&p<.7){const r=S*(.35+.95*eo(p/.7));cx.globalAlpha=(1-p/.7)*.8;fxC('shock',c,q.x,q.y,r*1.25,r*1.25,q.rs)}};
 switch(q.k){
  case'slash':{const e=eo(Math.min(1,p/.45)),z=.72+.36*e;cx.globalAlpha=A*(p<.5?1:1-(p-.5)/.5);const dx=Math.cos(q.a)*S*.16,dy=Math.sin(q.a)*S*.16;fxC(n,c,q.x+dx,q.y+dy,W*z*.92,H*z*(.55+.5*e),q.a-.55+.6*e);break}
  case'slash2':{for(let i=0;i<2;i++){const u=clamp((p-i*.28)/.62,0,1);if(!u||u>=1)continue;const e=eo(Math.min(1,u/.5));cx.globalAlpha=A*(u<.5?1:1-(u-.5)/.5);fxC(n,c,q.x,q.y-20,W*(.7+.35*e),H*(.5+.5*e),q.a+(i?.75:-.75),i)}break}
  case'spin':{const e=eo(Math.min(1,p/.4));cx.globalAlpha=A*(p<.55?1:1-(p-.55)/.45);fxC(n,c,q.x,q.y,S*(.6+.45*e),S*(.6+.45*e),q.rs+p*7);break}
  case'stab':{const e=eo(Math.min(1,p/.4)),L=S*(.35+.75*e);up(q.y);cx.globalAlpha=A*(p<.5?1:1-(p-.5)/.5);fxC(n,c,q.x+Math.cos(q.a)*L*.5,q.y+Math.sin(q.a)*L*.5*TL,L,H*(1.15-.4*p),Math.atan2(Math.sin(q.a)*TL,Math.cos(q.a)));dn(q.y);break}
  case'burst':{shock();const e=eo(Math.min(1,p/.38)),z=.45+.6*e;cx.globalAlpha=A*(p<.45?1:1-(p-.45)/.55);up(q.y);if(q.op.up)fxB(n,c,q.x,q.y+8,W*z,H*(.3+.75*e),q.rs>3);else fxC(n,c,q.x,q.y-14,W*z,H*z,q.rs);dn(q.y);break}
  case'puff':{const z=.4+.75*eo(p);cx.globalAlpha=A*(1-p*p)*.92;up(q.y);fxC(n,c,q.x,q.y-S*.2,W*z,H*z,q.rs+p*.5);dn(q.y);break}
  case'rise':{const u=rep?Math.min(1,T/.16):Math.min(1,p/.28),e=eo(u),fd=rep?1:p<.6?1:1-(p-.6)/.4;cx.globalAlpha=A*fd;up(q.y);fxB(n,c,q.x,q.y+6,W*(.7+.3*e)*(1+.03*Math.sin(T*17)),H*Math.max(.02,e)*(1+.04*Math.sin(T*13)),J&1&&n!=='light',.05*Math.sin(T*9));dn(q.y);break}
  case'surge':{const e=eo(p);const dx=Math.cos(q.a)*S*.55*e,dy=Math.sin(q.a)*S*.55*e;cx.globalAlpha=A*(p<.6?1:1-(p-.6)/.4);up(q.y+dy);fxB(n,c,q.x+dx,q.y+dy+10,W*(.75+.3*e),H*(.35+.7*Math.sin(Math.min(1,p*1.25)*Math.PI/2)),Math.cos(q.a)<0);dn(q.y+dy);break}
  case'bolt':{const h=S,w=S*ar*1.05;cx.globalAlpha=A*(p<.12?1:p<.2?.35:p<.55?1:1-(p-.55)/.45);up(q.y);fxB(n,c,q.x,q.y+8,w,h,q.rs>3);cx.globalCompositeOperation='lighter';cx.globalAlpha=(1-p)*.55;cx.drawImage(glowSpr('rgba(255,235,150,.9)',96),q.x-S*.4,q.y-S*.28,S*.8,S*.5);dn(q.y);break}
  case'fall':{up(q.y);const u=Math.min(1,p/.55),y=-(1-u*u)*260;cx.globalAlpha=A*(p<.7?1:1-(p-.7)/.3);const s=fxs(n,c);if(s)cx.drawImage(s,q.x-W/2,q.y+y-H*.92,W,H);if(p>.5){const z=eo((p-.5)/.5);cx.globalAlpha=1-(p-.5)*2;fxB('crys',c,q.x,q.y+8,S*.8*z,S*.75*z)}dn(q.y);break}
  case'fly':{up(q.y);const a=Math.atan2(Math.sin(q.a)*TL,Math.cos(q.a));cx.globalAlpha=A;fxC(n,c,q.x,q.y-26,W,H,a);dn(q.y);break}
  case'bird':{up(q.y);const f=Math.cos(q.a)<0||(q._px!==undefined&&q.x<q._px);q._px=q.x;const s=fxs(n,c);cx.globalAlpha=A;if(s){cx.save();cx.translate(q.x,q.y-34);if(f)cx.scale(-1,1);const w=1+.0*T;cx.scale(w,.72+.34*Math.sin(T*22));cx.drawImage(s,-W/2,-H/2,W,H);cx.restore()}dn(q.y);break}
  case'loop':{up(q.y);const e=Math.min(1,T/.18);cx.globalCompositeOperation='lighter';cx.globalAlpha=A*.3;const g=n==='soul'?'rgba(90,190,255,.8)':n==='torn'?'rgba(140,230,180,.4)':'rgba(255,120,40,.8)';cx.drawImage(glowSpr(g,96),q.x-S*.55,q.y-H*.95,S*1.1,H*1.15);cx.globalCompositeOperation='source-over';cx.globalAlpha=A;fxB(n,c,q.x,q.y+6,W*e*(1+.05*Math.sin(T*15+q.rs)),H*e*(1+.05*Math.sin(T*19)),n==='torn'?Math.floor(T*9)&1:J&1,.07*Math.sin(T*8+q.rs));dn(q.y);break}
  case'loopC':{up(q.y);cx.globalAlpha=A*(q.op.al||1)*Math.min(1,T/.3);for(let i=0;i<3;i++){const a=q.rs+i*2.1+T*.35;fxC(n,c,q.x+Math.cos(a)*S*.24,q.y-S*.12+Math.sin(a)*S*.12,W*(.62+.06*Math.sin(T*2+i)),H*(.55+.05*Math.sin(T*2.4+i)),a*.25)}dn(q.y);break}
  case'hover':{up(q.y);cx.globalAlpha=A*Math.min(1,T/.25);fxC(n,c,q.x,q.y-CLOUDY+q.dy+Math.sin(T*2)*3,W*(1+.03*Math.sin(T*5)),H*(1+.05*Math.sin(T*4)),0);dn(q.y);break}
  case'stand':{up(q.y);cx.globalAlpha=A*.88;const e=eo(Math.min(1,T/.14));fxB(n,c,q.x,q.y+8,W*e,H*e*1.15);dn(q.y);break}
  case'bloom':{up(q.y);const e=eo(p);cx.globalAlpha=A*(p<.5?1:1-(p-.5)/.5);fxC(n,c,q.x,q.y-20-60*e,W*(.35+.7*e),H*(.35+.7*e),n==='soul'?0:(e-.5)*.5);dn(q.y);break}
  case'aura':{up(q.y);cx.globalAlpha=A*.42;fxB(n,c,q.x,q.y+16,W*1.15*(1+.05*Math.sin(T*14)),H*.8*(1+.08*Math.sin(T*17)),J&1);dn(q.y);break}
  case'shield':{up(q.y);cx.globalAlpha=A*(.55+.12*Math.sin(T*6));fxC(n,c||'#ffe2a8',q.x,q.y-56,S*1.02,S*1.12,T*.9);cx.globalAlpha=A*.3;fxC(n,c||'#ffe2a8',q.x,q.y-56,S*.86,S*.95,-T*1.4);dn(q.y);break}
  case'ringG':{const e=eo(Math.min(1,p/.45)),z=.25+.8*e;cx.globalAlpha=A*(rep?1:p<.5?1:1-(p-.5)/.5);fxC(n,c,q.x,q.y,S*z,S*z,q.rs+(n==='seal'||n==='eye'?T*.7:e*.9));break}
  case'swirlG':{const e=Math.min(1,T/.25);cx.globalAlpha=A*.92;fxC(n,c,q.x,q.y,S*e,S*e,-T*(n==='snow'?1.1:3.4));break}}
 cx.globalAlpha=1}
function pxDrawG(){for(const q of PX.list)if(FXG[q.k])fxOne(q)}
pxDraw=function(){cx.filter='none';for(const q of PX.list)if(!FXG[q.k])fxOne(q);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'};

// ---------- 참격·파문·번개 (기술 판정 그림) ----------
const fxTint=c=>{const m=String(c||'').match(/#([0-9a-f]{6})/i);return m?'#'+m[1]:null};
{const d1=drawFx;drawFx=function(f){const a=f.t/f.T,p=1-a;cx.save();cx.globalCompositeOperation='source-over';let ok=1;switch(f.k){
  case'arc':{const e=eo(Math.min(1,p/.5)),fd=p<.45?1:1-(p-.45)/.55,c=fxTint(f.c2)||fxTint(f.c1);cx.globalAlpha=fd;if(f.h>2.4)fxC('spin',c,f.x,f.y,f.r*2.25*(.75+.27*e),f.r*2.25*(.75+.27*e),f.a+p*6);else{const n=f.spr||(f.h<.6?'thrust':'arc'),L=f.r;if(n==='thrust'){const w=L*(.6+.55*e);fxC(n,c,f.x+Math.cos(f.a)*w*.55,f.y+Math.sin(f.a)*w*.55,w,w*.5*(1.2-.5*p),f.a)}else{const h=2*L*Math.sin(Math.min(1.45,f.h))*1.12*(.55+.48*e),w=L*.95;fxC(n,f.spr?null:c,f.x+Math.cos(f.a)*L*(.42+.14*e),f.y+Math.sin(f.a)*L*(.42+.14*e),w,h,f.a+(-.45+.45*e)*(f.flip?-1:1),f.flip)}}break}
  case'blade':cx.globalAlpha=.95;fxC(f.fr?'warc2':'warc',null,f.x,f.y,f.r*3.1,f.r*3.7,f.a-Math.PI/2);break;
  case'lamp':up(f.y);{const z=f.r*5.2*(1+.04*Math.sin(G.t*9+f.x));fxC('lamp',null,f.x,f.y-12,z*fxA('lamp'),z,.08*Math.sin(G.t*4+f.y))}dn(f.y);break;
  case'sky':cx.globalAlpha=a>.75?1:a>.6?.4:Math.min(1,a*1.7);up(f.y);fxB('bolt',f.c||null,f.x,f.y+44,(f.z||330)*fxA('bolt')*(f.wd||1),f.z||330,f.x&1);dn(f.y);break;
  case'bolt':{const dx=f.x2-f.x,dy=f.y2-f.y,L=Math.hypot(dx,dy)||1;cx.globalAlpha=a;fxC('zig',f.c||null,(f.x+f.x2)/2,(f.y+f.y2)/2,L*1.12,Math.min(f.h||90,L*.5),Math.atan2(dy,dx),(G.t*30)&1);break}
  case'nova':{const e=eo(p),r=f.r*2.15*(.3+.72*e);cx.globalAlpha=Math.min(1,a*1.6)*(f.c?.72:1);if(f.c)fxC('snow',null,f.x,f.y,r,r,p*.8);else fxC('shock','#ffd68a',f.x,f.y,r,r,p);break}
  case'ring':{const r=f.r*2.2*(.55+.5*eo(p));cx.globalAlpha=Math.min(1,a*1.3);fxC('shock',fxTint(f.c),f.x,f.y,r,r,f.x+p*.6);break}
  case'slam':{const e=eo(Math.min(1,p/.5)),r=f.r*2.2*(.4+.65*e);cx.globalAlpha=a;fxC('shock','#ffdca0',f.x,f.y,r,r,1+p);cx.globalAlpha=Math.min(1,a*1.7);up(f.y);fxB('crater',null,f.x,f.y+36,f.r*1.7*(.6+.4*e),f.r*1.35*(.35+.65*e));dn(f.y);break}
  case'boom':{const e=eo(Math.min(1,p/.45));cx.globalAlpha=Math.min(1,a*1.8);up(f.y);fxB(f.s||'boom',f.tc||null,f.x,f.y+26,f.r*2.3*(.4+.65*e),f.r*2.1*(.35+.7*e),f.x&1);dn(f.y);break}
  default:ok=0}cx.restore();if(!ok)d1(f)}}

// ---------- 날아가는 것 ----------
function drawProj(p){const a=Math.atan2(p.vy*TL,p.vx),T=G.t;if(p.kind==='none')return;let n,sz,rot=a,c=null,g=0;switch(p.kind){case'kunai':n='kunai';sz=62;break;case'tal':n='ofuda';sz=p.sz||44;c=p.c||null;rot=Math.sin(T*9+p.x*.02)*.35;g=p.glow||'rgba(255,190,110,.55)';break;case'wind':n=p.fire?'arc':'warc2';c=p.fire?'#ff8436':null;sz=p.r*3.4;break;case'moon':n='moon';sz=p.r*3.3;rot=T*13;g='rgba(190,220,255,.7)';break;case'ink':n=p.spr;sz=p.sz||60;c=p.c||null;g=p.glow||0;if(p.spin)rot=T*p.spin;else if(p.upr)rot=0;break;default:return}
 const ar=fxA(n),W=ar>=1?sz:sz*ar,H=ar>=1?sz/ar:sz;up(p.y);if(g){cx.globalCompositeOperation='lighter';cx.globalAlpha=.4;cx.drawImage(glowSpr(g,48),p.x-sz*.7,p.y-sz*.7,sz*1.4,sz*1.4);cx.globalCompositeOperation='source-over'}cx.globalAlpha=p.t<.12?p.t/.12:1;
 if(p.kind==='ink'&&p.upr){const f=p.vx<0;cx.save();cx.translate(p.x,p.y);if(f)cx.scale(-1,1);const s=fxs(n,c);if(p.flap)cx.scale(1,.74+.32*Math.sin(T*20+p.x*.01));if(s)cx.drawImage(s,-W/2,-H/2,W,H);cx.restore()}else fxC(n,c,p.x,p.y,W,H,rot,Math.cos(a)<0&&!p.spin&&p.kind!=='moon'&&p.kind!=='tal');cx.globalAlpha=1;dn(p.y)}

// ---------- 장판 ----------
function drawPool(q){const T=G.t,a=Math.min(1,q.t/.35)*Math.min(1,(q._a=(q._a||0)+.08)),r=q.r,s0=q._s||(q._s=1+(R()*6|0));cx.globalAlpha=a*.5;
 if(q.spr){if(q.flat){cx.globalAlpha=a*(q.al||.8);fxC(q.spr,q.fc||null,q.x,q.y,r*2.1,r*2.1,T*(q.rv??.5)+s0)}else{cx.save();cx.rotate(0);cx.drawImage(blot(s0%5),q.x-r,q.y-r*.9,r*2,r*1.8);cx.restore();cx.globalAlpha=a;up(q.y);fxB(q.spr,q.fc||null,q.x,q.y+12,r*2,r*2/fxA(q.spr)*(1+.05*Math.sin(T*11+s0)),(Math.floor(T*8)+s0)&1);dn(q.y)}cx.globalAlpha=1;return}
 if(q.el==='fire'){cx.drawImage(blot(s0%5),q.x-r*1.1,q.y-r,r*2.2,r*2);cx.globalAlpha=a*.95;up(q.y);for(let i=0;i<(r>50?3:1);i++){const ox=r>50?(i-1)*r*.62:0,w=r*(r>50?1.05:1.6);fxB('patch',null,q.x+ox,q.y+14+(i&1?8:0),w,w*.72*(1+.08*Math.sin(T*12+i*2+s0)),(Math.floor(T*8)+i+s0)&1)}dn(q.y)}
 else if(q.petal){cx.globalAlpha=a*.55;fxC('lotus',null,q.x,q.y,r*1.9,r*1.9,T*.5+s0);if(R()<.3)addP('petal',q.x+rr(-r,r),q.y+rr(-r,r),rr(-10,10),-10,1,4,'#ffc0d8')}
 else if(/120,200,80/.test(q.c))return void(cx.globalAlpha=1);
 else{cx.globalAlpha=a*.85;cx.save();cx.translate(q.x,q.y);cx.rotate(s0);cx.drawImage(fxBlood(s0%5),-r*1.15,-r*1.15,r*2.3,r*2.3);cx.restore();cx.globalAlpha=a*(.45+.12*Math.sin(T*4));fxC('spin','#ff4646',q.x,q.y,r*1.9,r*1.9,T*1.2);if(R()<.12)addP('drop',q.x+rr(-r,r)*.6,q.y+rr(-r,r)*.6,0,-30,.6,2,'#ff3050')}cx.globalAlpha=1}
const BLB=[];function fxBlood(i){if(BLB[i])return BLB[i];const b=blot(i),c=mk(150,150),x=c.getContext('2d');x.drawImage(b,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(132,10,24,.86)';x.fillRect(0,0,150,150);return BLB[i]=c}

// ---------- 적 탄: 핏빛 소용돌이 구슬 ----------
ebTop=function(){const T=G.t;for(const q of G.eb){up(q.y);const k=Math.min(1,.55+(q.age||0)*2.2),r=q.r*k,vy1=q.vy*TL,sp=Math.hypot(q.vx,vy1)||1,ux=q.vx/sp,uy=vy1/sp,L=Math.min(38,(q.age||0)*170),c=fxTint(q.c);
  if(L>5){cx.globalAlpha=.5;cx.lineCap='round';cx.strokeStyle='#12060c';cx.lineWidth=r*1.7;cx.beginPath();cx.moveTo(q.x-ux*L,q.y-uy*L);cx.lineTo(q.x,q.y);cx.stroke();cx.globalAlpha=.75;cx.strokeStyle=q.c;cx.lineWidth=r*.8;cx.beginPath();cx.moveTo(q.x-ux*L*.8,q.y-uy*L*.8);cx.lineTo(q.x,q.y);cx.stroke()}
  cx.globalAlpha=1;const s=r*4.1;fxC(q.spr||'orb',q.spr?null:c,q.x,q.y,s,s,q.spr==='moon'?T*9:T*5+q.r);cx.fillStyle='#fff';cx.beginPath();cx.arc(q.x,q.y,Math.max(2.2,r*.36),0,TAU);cx.fill();dn(q.y)}cx.globalAlpha=1};
// 오의 참격선: 먹붓 한 획
ultSlashDraw=function(){if(!G||!G.uslash||!G.uslash.length)return;const L=Math.max(VW,VH);for(const q of G.uslash){q.t-=1/60;const k=Math.max(0,q.t/q.T),e=eo(1-k);cx.globalAlpha=Math.min(1,k*1.8);fxC('thrust',fxTint(q.c),G.px,G.py,L*(.8+.9*e),150*(.35+.8*k),q.a);cx.globalAlpha=1}G.uslash=G.uslash.filter(q=>q.t>0)};

/* ================= v10: 검사별 전용 기술 트리 · 특수 능력 ================= */
// ---------- 기술 재료 ----------
const kAim=(fa,r)=>{if(MAN())return fa;const t=tgtN(G.px,G.py,r||RCH[G.dsrc]||430);return t?Math.atan2(t.y-G.py,t.x-G.px):fa};
const dqT=(t,f)=>G.dq.push({t,f});
function kArc(S,a,r,h,o={}){const R0=r*S.area,d=S.dmg*(o.m||1),go=()=>{const x=G.px,y=G.py;G.eff.push({k:'arc',x,y,a,r:R0,h,t:o.T||.3,T:o.T||.3,c1:'#fff',c2:o.c||'#ffffff',spr:o.spr,flip:o.flip});for(const e of near(x,y,R0))if(h>2.4||inArc(e,x,y,a,h)){hit(e,d,S.el,0,o.kb??45);if(o.on)o.on(e)}sfx(o.sf||'slash');if(o.sh)ushake(o.sh)};o.dl?dqT(o.dl,go):go()}
function kLine(S,x0,y0,a,L,w,o={}){const x1=x0+Math.cos(a)*L,y1=y0+Math.sin(a)*L,seen=new Set();segHit(x0,y0,x1,y1,w,S.dmg*(o.m||1),S.el,o.kb||30,seen);G.kfx.push({n:o.spr||'thrust',c:o.c||null,x:(x0+x1)/2,y:(y0+y1)/2,w:L*1.12,h:w*(o.hh||3.2),a,t:0,T:o.T||.3,g:1});return seen}
function kShot(S,a,v,o){proj({x:o.x??G.px,y:o.y??G.py,vx:Math.cos(a)*v*S.ps,vy:Math.sin(a)*v*S.ps,r:o.r||14,dmg:S.dmg*(o.m||1),pierce:o.pc??2,t:o.t||1.2,el:S.el,kind:'ink',spr:o.spr,sz:o.sz||70,c:o.c,glow:o.glow,spin:o.spin,upr:o.upr,flap:o.flap,home:o.home,ret:o.ret,ex:o.ex,kb:o.kb||20,bleed:o.bleed})}
function kZone(S,x,y,r,life,o={}){G.pools.push({x,y,r:r*S.area,t:life*S.dur,tick:0,dmg:S.dmg*(o.m||1),el:S.el,c:'rgba(0,0,0,.2)',spr:o.spr,flat:o.flat,fc:o.c,al:o.al,rv:o.rv,ls:o.ls,...(o.x||{})})}
// 살아 움직이는 것: f(dt,z)가 매 프레임 돈다
function kLive(t,f,o={}){const z={t,T:t,f,x:G.px,y:G.py,src:G.dsrc,hm:new Map(),...o};G.zn.push(z);return z}
function zHit(z,x,y,r,d,el,gap,kb,on){for(const e of near(x,y,r)){const l=z.hm.get(e);if(l&&G.t-l<gap)continue;z.hm.set(e,G.t);hit(e,d,el,0,kb||10);if(on)on(e)}}
function kOrbit(S,n,R0,life,o){const z0=R()*TAU;kLive(life*S.dur,(dt,z)=>{z.an=(z.an||z0)+dt*(o.w||2.6);z.P=[];const rr_=R0*S.area*Math.min(1,(z.T-z.t)/.3);for(let i=0;i<n;i++){const a=z.an+i*TAU/n,x=G.px+Math.cos(a)*rr_,y=G.py+Math.sin(a)*rr_;z.P.push([x,y,a]);zHit(z,x,y,(o.r||30)*S.area,S.dmg*(o.m||1),S.el,o.gap||.4,o.kb||20,o.on)}},{d:z=>{const A=Math.min(1,z.t/.25);for(const[x,y,a]of z.P||[]){up(y);cx.globalAlpha=A;if(o.upr){fxB(o.spr,o.c,x,y+26,o.sz*fxA(o.spr)*(1+.04*Math.sin(G.t*14+a)),o.sz,Math.floor(G.t*9+a)&1)}else fxC(o.spr,o.c,x,y,o.sz*Math.min(1,fxA(o.spr)),o.sz/Math.max(1,fxA(o.spr)),o.tan?Math.atan2(Math.sin(a)*TL,Math.cos(a)):G.t*(o.spin||0)+a);dn(y)}cx.globalAlpha=1}})}
const pull=(x,y,r,v,dt)=>{for(const e of near(x,y,r)){if(e.boss||e.elite)continue;const dx=x-e.x,dy=y-e.y,l=hyp(dx,dy)||1;if(l>20){e.x+=dx/l*v*dt;e.y+=dy/l*v*dt}}};
const pts=n=>{const L=pickMix(n);while(L.length<n)L.push({x:G.px+rr(-180,180),y:G.py+rr(-140,140),fake:1});return L};
const ft=e=>e.fake?e.y+30:efoot(e);

// ---------- 전용 기술 54종 ----------
// [이름, 버튼 글자, 설명, 짝 비급, 최종기 이름, 대기, 피해, 속성, 동작, 그림, 함수]
const HTR={
kaede:[['홍련도','불꽃을 두른 칼. 베고 돌파한다',
 ['화염 참','화염','불꽃 초승달로 앞을 넓게 벤다','ember','홍련 대회전',.95,24,'fire','slash','arc',(S,fa)=>{const a=kAim(fa),n=Math.min(3,S.n);for(let i=0;i<n;i++)kArc(S,a+(i===1?Math.PI:i===2?Math.PI/2:0),125,S.ev?Math.PI:1.15,{c:'#ff7a2c',dl:.1+i*.1,flip:i&1})}],
 ['연옥 가르기','연옥','땅을 갈라 불길이 치솟는 길을 낸다','drum','연옥도',2.6,30,'fire','overhead','pillar',(S,fa)=>{const a=kAim(fa),m=S.ev?3:1;for(let q=0;q<m;q++){const b=a+(q?(q===1?.55:-.55):0);for(let i=0;i<5;i++)dqT(.12+i*.07,()=>{const x=G.px+Math.cos(b)*(70+i*62),y=G.py+Math.sin(b)*(70+i*62);pfx('fire/fire-tornado',x,y+20,{life:.5,z:.8});aoe(x,y,58*S.area,S.dmg,'fire',40);if(i%2===0)G.pools.push({x,y,r:44*S.area,t:1.8*S.dur,tick:0,dmg:S.dmg*.22,el:'fire',c:'rgba(255,110,40,.3)'})})}sfx('boom')}]],
 ['작열','불씨를 심고 한꺼번에 터뜨린다',
 ['불씨 심기','불씨','적들에게 불씨를 심어 0.8초 뒤 터뜨린다','mirror','연쇄 폭염',1.7,22,'fire','throw','ball',(S,fa)=>{for(const e of pts(Math.min(7,S.n+1))){G.kfx.push({n:'soul',c:'#ffd24a',e,x:e.x,y:e.y-20,w:34,h:40,a:0,t:0,T:.8,u:1});dqT(.8,()=>{const x=e.x,y=e.y;G.eff.push({k:'boom',x,y,r:58*S.area,t:.35,T:.35,tc:'#ffb648',s:'burst'});aoe(x,y,66*S.area,S.dmg,'fire',50);if(S.ev&&!e.fake)for(const o of near(x,y,150).slice(0,2))dqT(.35,()=>{G.eff.push({k:'boom',x:o.x,y:o.y,r:46*S.area,t:.3,T:.3,tc:'#ffb648',s:'burst'});aoe(o.x,o.y,50*S.area,S.dmg*.6,'fire',30)});sfx('boom')})}}],
 ['화산 분출','화산','적이 모인 땅이 솟구쳐 폭발한다','life','분화구',4,48,'fire','overhead','boom',(S,fa)=>{const n=S.ev?3:1+(S.n>3?1:0);pts(n).forEach((e,i)=>dqT(.2+i*.25,()=>{const x=e.x,y=e.y;pfx('explosions/big-explosion',x,ft(e),{});aoe(x,y,120*S.area,S.dmg,'fire',90);ushake(6);sfx('boom');G.pools.push({x,y:y+20,r:78*S.area,t:2.4*S.dur,tick:0,dmg:S.dmg*.14,el:'fire',c:'rgba(255,110,40,.3)'})}))}]],
 ['등불지기','꺼지지 않는 불로 몸을 지킨다',
 ['수호 화륜','화륜','불의 고리가 퍼지며 적을 밀어낸다','armorP','대화륜',2.2,24,'fire','cast','fring',(S,fa)=>{for(let k=0;k<(S.ev?2:1);k++)dqT(.05+k*.35,()=>{const r=150*S.area*(1+k*.35);pfx('fire/fire-ring',G.px,HFOOT(),{opt:{reach:r/1.9}});aoe(G.px,G.py,r,S.dmg,'fire',120);sfx('fire')})}],
 ['봉황','봉황','불새가 날아가 적을 꿰뚫고 돌아온다','lightP','쌍봉황',2.8,30,'fire','throw','ball',(S,fa)=>{const a=kAim(fa),n=(S.ev?2:1)+Math.floor(S.n/3);for(let i=0;i<n;i++)kShot(S,a+(i-(n-1)/2)*.5,430,{spr:'ball',sz:150,r:36*S.area,pc:99,t:1.7,ret:.7,glow:'rgba(255,120,40,.8)',kb:30});sfx('fire')}]]],
ren:[['발도','한순간에 베고 지나간다',
 ['섬광 발도','발도','긴 직선을 번개처럼 베어 꿰뚫는다','ember','백뢰 발도',1.25,30,'thunder','thrust','thrust',(S,fa)=>{const a=kAim(fa),n=Math.min(3,1+Math.floor((S.n-1)/2)+(S.ev?1:0));for(let i=0;i<n;i++)dqT(.08+i*.12,()=>{kLine(S,G.px,G.py,a+(i?(i===1?.3:-.3):0),330*S.area,30,{c:'#ffe27a',hh:3.6});sfx('slash')})}],
 ['잔상 연참','잔상','잔상이 적들 사이를 오가며 벤다','feather','천뢰 잔상',2.4,26,'thunder','slash2','thin',(S,fa)=>{const L=pts(Math.min(8,S.n+2+(S.ev?3:0)));let px=G.px,py=G.py;L.forEach((e,i)=>dqT(.06+i*.07,()=>{const a=Math.atan2(e.y-py,e.x-px);G.kfx.push({n:'zig',x:(px+e.x)/2,y:(py+e.y)/2,w:hyp(e.x-px,e.y-py)*1.1,h:46,a,t:0,T:.22,g:1});pfx('melee/double-slash',e.x,e.y,{...pfxFace(a),pal:'volt',z:.7});aoe(e.x,e.y,52*S.area,S.dmg,'thunder',15);px=e.x;py=e.y;sfx('slash')}))}]],
 ['낙뢰','하늘에서 벼락을 부른다',
 ['벼락','벼락','적들 머리 위로 벼락이 떨어진다','drum','천둥 신위',1.6,24,'thunder','cast','bolt',(S,fa)=>{pts(S.n+1).forEach((e,i)=>dqT(i*.05,()=>{G.eff.push({k:'sky',x:e.x,y:e.y,t:.3,T:.3});aoe(e.x,e.y,54*S.area,S.dmg,'thunder',15);if(S.ev&&!e.fake&&!e.dead)chain(e,2,S.dmg*.5)}));sfx('thunder')}],
 ['뇌운','뇌운','먹구름이 따라다니며 번개비를 쏟는다','incense','폭풍의 눈',6,19,'thunder','cast','cloud',(S,fa)=>{const life=4*S.dur;pfx('lightning/storm-cloud',G.px,G.py,{life,z:S.ev?1.25:1,fol:()=>[G.px,G.py]});kLive(life,(dt,z)=>{z.k=(z.k||0)-dt;if(z.k<=0){z.k=(S.ev?.2:.34)/(1+S.n*.08);const c=near(G.px,G.py,270*S.area).filter(e=>!e.dead);const e=tgtOf(c);if(e){G.eff.push({k:'bolt',x:G.px,y:G.py-(CLOUDY+12)/TL,x2:e.x,y2:e.y,t:.24,T:.24,c:'#a274ff',h:52});pfx('impacts/hit-spark',e.x,e.y,{c:'#b48cff',z:.8});aoe(e.x,e.y,46,S.dmg,'thunder',8);sfx('thunder')}}})}]],
 ['전류','적에서 적으로 번개를 옮긴다',
 ['사슬 번개','사슬','번개가 적 사이를 튀며 이어진다','beads','뇌룡 사슬',1.3,20,'thunder','throw','zig',(S,fa)=>{const t=tgtN(G.px,G.py,380);if(!t)return;for(let k=0;k<(S.ev?2:1);k++){const s=k?pickMix(1)[0]||t:t;G.eff.push({k:'bolt',x:G.px,y:G.py-20,x2:s.x,y2:s.y,t:.25,T:.25});hit(s,S.dmg,'thunder',0,20);chain(s,3+S.n,S.dmg*.8)}}],
 ['뇌구','뇌구','번개 구슬이 굴러가며 주변을 지진다','lightP','뇌신 구슬',3.6,16,'thunder','cast','elec',(S,fa)=>{const a0=kAim(fa),n=1+(S.n>3?1:0)+(S.ev?1:0);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.6;kLive(2.6*S.dur,(dt,z)=>{z.x+=Math.cos(a)*130*dt;z.y+=Math.sin(a)*130*dt;zHit(z,z.x,z.y,(S.ev?92:70)*S.area,S.dmg,'thunder',.28,5)},{d:z=>{up(z.y);cx.globalAlpha=Math.min(1,z.t/.2);const s=(S.ev?158:118)*S.area*(1+.06*Math.sin(G.t*21));cx.globalAlpha*=.88;fxC('elec','#7accc4',z.x,z.y,s,s,G.t*5);dn(z.y);cx.globalAlpha=1}})}sfx('thunder')}]]],
shizuku:[['파도','밀려오는 물결로 쓸어낸다',
 ['파도 베기','파도','앞으로 나아가는 물결 초승달을 날린다','lightP','만파',1.2,20,'water','slash','warc',(S,fa)=>{const a=kAim(fa),n=Math.min(5,Math.ceil(S.n/2)+(S.ev?2:0));for(let i=0;i<n;i++)kShot(S,a+(i-(n-1)/2)*.34,340,{spr:'warc',sz:118,r:34*S.area,pc:99,t:1.05,kb:60});sfx('water')}],
 ['해일','해일','거대한 파도가 화면을 밀고 지나간다','spring','대해일',5,44,'water','overhead','wave',(S,fa)=>{const a=kAim(fa);for(let k=0;k<(S.ev?2:1);k++)dqT(k*.5,()=>{let sx=G.px-Math.cos(a)*60,sy=G.py-Math.sin(a)*60;kLive(1.25,(dt,z)=>{z.x=sx+=Math.cos(a)*430*dt;z.y=sy+=Math.sin(a)*430*dt;for(let j=-1;j<=1;j++)zHit(z,z.x-Math.sin(a)*j*85*S.area,z.y+Math.cos(a)*j*85*S.area,64*S.area,S.dmg,'water',9,230)},{d:z=>{const A=.86*Math.min(1,z.t/.25,(z.T-z.t)/.15);for(let j=-1;j<=1;j++){const x=z.x-Math.sin(a)*j*88*S.area,y=z.y+Math.cos(a)*j*88*S.area;up(y);cx.globalAlpha=A;fxB('wave',null,x,y+34,185*S.area,150*S.area*(1+.06*Math.sin(G.t*9+j)),Math.cos(a)<0);dn(y)}cx.globalAlpha=1}});sfx('water');ushake(5)})}]],
 ['소용돌이','적을 끌어모아 가둔다',
 ['물결 고리','고리','물의 칼날이 몸 주위를 돈다','ember','만류 고리',5.4,17,'water','cast','warc',(S,fa)=>{kOrbit(S,Math.min(7,S.n+2+(S.ev?2:0)),112,4.6,{spr:'warc',c:'#e2f6ff',sz:78,r:34,tan:1,w:3.2,kb:26});sfx('water')}],
 ['심연','심연','깊은 소용돌이가 적을 빨아들인다','mirror','무저갱',5,13,'water','cast','whirl',(S,fa)=>{const C=castPt(fa,360,170),r=135*S.area*(S.ev?1.35:1),life=3*S.dur;pfx('water/whirlpool',C.x,C.y,{life,z:r*2/330,c:'#5b46c8',al:.78});kLive(life,(dt,z)=>{pull(C.x,C.y,r*1.5,150,dt);zHit(z,C.x,C.y,r,S.dmg,'water',.32,0);if(S.ev&&z.t<.05&&!z.b){z.b=1;pfx('water/geyser',C.x,C.y+20,{z:1.3});aoe(C.x,C.y,r*1.2,S.dmg*5,'water',160)}});sfx('water')}]],
 ['치유의 비','싸우면서 상처를 씻는다',
 ['이슬비','이슬비','비가 내려 적을 때리고 체력을 채운다','pin','감로',4.2,12,'water','cast','geyser',(S,fa)=>{const life=2.6*S.dur;kLive(life,(dt,z)=>{z.k=(z.k||0)-dt;if(z.k<=0){z.k=.13;const a=R()*TAU,d=Math.sqrt(R())*190*S.area,x=G.px+Math.cos(a)*d,y=G.py+Math.sin(a)*d;pfx('water/geyser',x,y+18,{z:.32,c:'#5fd89a'});aoe(x,y,46*S.area,S.dmg,'water',10);z.h=(z.h||0)+1;if(z.h%6===0)heal(S.ev?2.2:1.2)}});sfx('water')}],
 ['용오름','용오름','물기둥이 적을 쫓아다니며 솟구친다','life','수룡승천',5.5,24,'water','overhead','geyser',(S,fa)=>{const n=1+(S.n>3?1:0)+(S.ev?1:0);for(let i=0;i<n;i++)kLive(3*S.dur,(dt,z)=>{const t=pickNear(z.x,z.y,420,i);if(t){const dx=t.x-z.x,dy=t.y-z.y,l=hyp(dx,dy)||1;z.x+=dx/l*Math.min(l,165*dt);z.y+=dy/l*Math.min(l,165*dt)}zHit(z,z.x,z.y,62*S.area,S.dmg,'water',.4,30)},{x:G.px+rr(-90,90),y:G.py+rr(-60,60),d:z=>{up(z.y);const A=Math.min(1,z.t/.2,(z.T-z.t)/.2);cx.globalAlpha=A*.85;fxB('geyser',null,z.x,z.y+34,112*S.area*(1+.05*Math.sin(G.t*13)),152*S.area*A*(1+.06*Math.sin(G.t*10)),Math.floor(G.t*8)&1);dn(z.y);cx.globalAlpha=1}});heal(2);sfx('water')}]]],
akane:[['대검','무겁고 넓게 부순다',
 ['대참','대참','대검을 크게 휘둘러 앞을 쓸어버린다','ember','천하 대참',1.45,40,'phys','slash','arc',(S,fa)=>{const a=kAim(fa);kArc(S,a,150,1.35,{c:'#f4e4c8',dl:.14,kb:110,sh:4,T:.36});if(S.ev||S.n>4)kArc(S,a+Math.PI,150,1.35,{c:'#f4e4c8',dl:.34,kb:110,flip:1,T:.36})}],
 ['산 가르기','산','땅을 내려쳐 갈라진 틈이 뻗어 나간다','drum','개천벽지',3.2,42,'phys','overhead','crater',(S,fa)=>{const a=kAim(fa),m=S.ev?3:1;for(let q=0;q<m;q++){const b=a+[0,.5,-.5][q];for(let i=0;i<4+Math.floor(S.n/2);i++)dqT(.18+i*.08,()=>{const x=G.px+Math.cos(b)*(60+i*70),y=G.py+Math.sin(b)*(60+i*70);pfx('impacts/heavy-landing',x,y+24,{z:.62+i*.05,c:'#d99a52'});aoe(x,y,62*S.area,S.dmg*(i?.75:1.2),'phys',70);if(i===0){ushake(9);sfx('heavy')}})}}]],
 ['방진','막고 되받아친다',
 ['가시 갑주','가시','갑옷에서 칼날이 뻗어 주변을 찌른다','armorP','천인 갑주',2,24,'phys','kneel','spike',(S,fa)=>{G.wallT=Math.max(G.wallT||0,S.ev?.9:.5);const n=8,r=92*S.area;for(let i=0;i<n;i++){const a=i*TAU/n+.2;dqT(.04+(i%2)*.06,()=>{G.kfx.push({n:'spike',c:'#b9c4d2',x:G.px+Math.cos(a)*r*.75,y:G.py+Math.sin(a)*r*.75+26,w:82,h:92,a:0,t:0,T:.42,b:1})})}dqT(.08,()=>{aoe(G.px,G.py,r*1.25,S.dmg*(S.ev?1.5:1),'phys',90);sfx('parry')})}],
 ['철벽 돌파','돌파','방패 충격파로 적을 기절시킨다','life','성벽 붕괴',3.6,32,'phys','thrust','shock',(S,fa)=>{const a=kAim(fa);for(let i=0;i<(S.ev?4:3);i++)dqT(.08+i*.09,()=>{const x=G.px+Math.cos(a)*(70+i*75),y=G.py+Math.sin(a)*(70+i*75);G.eff.push({k:'ring',x,y,r:(58+i*16)*S.area,t:.35,T:.35,c:'#ffdca0'});for(const e of near(x,y,(62+i*14)*S.area)){hit(e,S.dmg*.8,'phys',0,150);if(!e.boss)e.s.frz=.7}sfx('heavy')})}]],
 ['투혼','다칠수록 강해진다',
 ['피의 일격','일격','잃은 체력만큼 강해지는 내려찍기','spring','혈전',2.2,40,'blood','overhead','spike',(S,fa)=>{const C=castPt(fa,250,130),m=1+(1-G.hp/P.maxhp)*1.6;dqT(.2,()=>{G.kfx.push({n:'spike',x:C.x,y:C.y+34,w:230*S.area,h:210*S.area,a:0,t:0,T:.55,b:1});aoe(C.x,C.y,105*S.area,S.dmg*m,'blood',80);if(S.ev)heal(P.maxhp*.015);ushake(6);sfx('heavy')})}],
 ['전장의 포효','포효','포효로 적을 짓누르고 공격력을 올린다','pin','귀신의 포효',7,26,'phys','cast','shock',(S,fa)=>{G.roarT=4*S.dur;G.roarM=S.ev?.45:.28;for(let i=0;i<3;i++)G.eff.push({k:'ring',x:G.px,y:G.py,r:(120+i*70)*S.area,t:.45+i*.1,T:.45+i*.1,c:i&1?'#ffffff':'#ff5a4a'});for(const e of near(G.px,G.py,250*S.area)){hit(e,S.dmg,'phys',0,120);if(!e.boss)e.s.chill=3}growl(90,.6,.5);ushake(7)}]]],
genzo:[['질풍','보이지 않는 칼날을 날린다',
 ['바람 칼날','칼날','적을 꿰뚫는 바람 초승달을 날린다','lightP','질풍 난무',1,18,'wind','slash','warc2',(S,fa)=>{const a=kAim(fa),n=S.n;for(let q=0;q<(S.ev?2:1);q++)for(let i=0;i<n;i++)kShot(S,a+(i-(n-1)/2)*.2+(q?Math.PI:0),440,{spr:'warc2',sz:92,r:26*S.area,pc:99,t:.95,kb:45});sfx('wind')}],
 ['난풍 연무','연무','사방으로 칼바람을 연달아 흩뿌린다','drum','천인 연무',3,17,'wind','spin','warc2',(S,fa)=>{const w=S.ev?3:2,n=6+S.n;for(let q=0;q<w;q++)dqT(q*.16,()=>{G.eff.push({k:'arc',x:G.px,y:G.py,a:0,r:95*S.area,h:3,t:.3,T:.3,c1:'#fff',c2:'#8fe0b0'});for(let i=0;i<n;i++)kShot(S,i*TAU/n+q*.3,380,{spr:'warc2',c:'#e8efe9',sz:60,r:20*S.area,pc:3,t:.7});sfx('wind')})}]],
 ['회오리','바람 기둥으로 적을 휘감는다',
 ['회오리 풀기','회오리','회오리가 돌아다니며 적을 휘감는다','spring','대선풍',3.2,14,'wind','cast','torn',(S,fa)=>{const a0=kAim(fa),n=1+Math.floor(S.n/2)+(S.ev?1:0);for(let i=0;i<n;i++){let a=a0+(i-(n-1)/2)*.7;kLive(3*S.dur,(dt,z)=>{a+=Math.sin(G.t*2+i*2)*dt*1.4;z.x+=Math.cos(a)*125*dt;z.y+=Math.sin(a)*125*dt;pull(z.x,z.y,90*S.area,70,dt);zHit(z,z.x,z.y,56*S.area,S.dmg,'wind',.3,8)},{d:z=>{up(z.y);const A=Math.min(1,z.t/.25,(z.T-z.t)/.2);cx.globalAlpha=A;fxB('torn',null,z.x,z.y+34,98*S.area*(1+.06*Math.sin(G.t*14+i)),130*S.area,Math.floor(G.t*10+i)&1,.09*Math.sin(G.t*5+i));dn(z.y);cx.globalAlpha=1}})}sfx('wind')}],
 ['태풍의 눈','태풍','몸을 중심으로 태풍을 일으켜 끌어당겨 벤다','mirror','천지 태풍',6.5,18,'wind','spin','leaf',(S,fa)=>{const r=165*S.area*(S.ev?1.3:1);kLive(3*S.dur,(dt,z)=>{pull(G.px,G.py,r*1.5,95,dt);zHit(z,G.px,G.py,r,S.dmg,'wind',.34,0)},{gd:z=>{const A=Math.min(1,z.t/.3,(z.T-z.t)/.25);cx.globalAlpha=A*.62;fxC('leaf',null,G.px,G.py+40,r*2.2,r*2.2,G.t*4.4);cx.globalAlpha=A*.28;fxC('spin','#8fe0b0',G.px,G.py+40,r*1.5,r*1.5,G.t*7);cx.globalAlpha=1}});sfx('wind')}]],
 ['낙엽','움직일수록 거세진다',
 ['낙엽 춤','낙엽','날 선 낙엽이 몸 주위를 돈다','pin','만추',5,15,'wind','cast','leaf',(S,fa)=>{kOrbit(S,Math.min(6,2+Math.floor(S.n/2)+(S.ev?2:0)),125,4.4,{spr:'leaf',c:'#ff7a3a',sz:68,r:36,spin:9,w:3.6,gap:.34});sfx('wind')}],
 ['순풍','순풍','달려온 길에 칼바람이 남는다','feather','질주풍',4.5,16,'wind','cast','gust',(S,fa)=>{G.windT=3.2*S.dur;kLive(3.2*S.dur,(dt,z)=>{z.k=(z.k||0)-dt;if(z.k<=0){z.k=.16;const mv=hyp(G.mx,G.my)>0,a=mv?Math.atan2(G.my,G.mx):R()*TAU,x=G.px-Math.cos(a)*34,y=G.py-Math.sin(a)*34;G.kfx.push({n:'gust',x,y:y-6,al:.6,w:120*S.area,h:58*S.area,a:a+Math.PI,t:0,T:.55,g:1});aoe(x,y,66*S.area,S.dmg*(mv?1.5:.8)*(S.ev?1.5:1),'wind',60)}});sfx('wind')}]]],
yuki:[['빙창','얼음으로 꿰뚫는다',
 ['서릿발 창','서릿발','적을 꿰뚫는 서릿발 창을 던진다','lightP','천빙창',1.15,22,'frost','throw','lance',(S,fa)=>{const a=kAim(fa,520),n=S.n+(S.ev?2:0);for(let i=0;i<n;i++)kShot(S,a+(i-(n-1)/2)*.14,560,{spr:'lance',sz:112,r:17*S.area,pc:4,t:1});sfx('ice')}],
 ['고드름 비','고드름','적들 위로 고드름이 쏟아진다','drum','빙산 낙하',2.8,26,'frost','cast','icicle',(S,fa)=>{pts(S.n+2+(S.ev?3:0)).forEach((e,i)=>dqT(i*.07,()=>{const x=e.x,y=e.y;pfx('ice/icicle-fall',x,ft(e),{z:S.ev?1.35:1});dqT(.22,()=>{aoe(x,y,58*S.area*(S.ev?1.3:1),S.dmg,'frost',25);sfx('ice')})}))}]],
 ['결계','얼려서 멈춰 세운다',
 ['서리 파문','파문','얼음 파문이 퍼지며 적을 늦춘다','mirror','절대영도',2.4,20,'frost','kneel','snow',(S,fa)=>{const r=160*S.area;G.eff.push({k:'nova',x:G.px,y:G.py+30,r,t:.55,T:.55,c:'#bff0ff'});dqT(.12,()=>{for(const e of near(G.px,G.py,r)){hit(e,S.dmg,'frost',0,30);if(!e.boss){e.s.chill=2.4;if(S.ev)e.s.frz=1.2}}sfx('ice')})}],
 ['빙화 정원','정원','얼음꽃이 피어난 땅이 적을 얼린다','spring','만년설원',4.8,12,'frost','cast','crys',(S,fa)=>{const n=1+Math.floor(S.n/3)+(S.ev?1:0);pts(n).forEach((e,i)=>{const x=e.x,y=e.y,r=(S.ev?108:88)*S.area;for(let k=0;k<5;k++)dqT(k*.05,()=>pfx('status/frozen',x+Math.cos(k*1.26)*r*.6,y+Math.sin(k*1.26)*r*.6+18,{life:3*S.dur,z:.7,al:.8}));kLive(3*S.dur,(dt,z)=>{zHit(z,x,y,r,S.dmg,'frost',.45,0,o=>{if(!o.boss)o.s.chill=1.2})},{gd:z=>{cx.globalAlpha=Math.min(.7,z.t);cx.globalAlpha*=.75;fxC('snow',null,x,y,r*1.9,r*1.9,G.t*.3+i);cx.globalAlpha=1}})});sfx('ice')}]],
 ['눈보라','숨결로 휩쓸어 얼린다',
 ['눈보라 숨결','눈보라','앞쪽으로 눈보라를 길게 내뿜는다','life','백야',2.6,11,'frost','cast','gust',(S,fa)=>{const a=kAim(fa);kLive(1.1*S.dur,(dt,z)=>{z.k=(z.k||0)-dt;if(z.k<=0){z.k=.14;const L=(S.ev?300:235)*S.area,b=a+rr(-.3,.3);G.kfx.push({n:'gust',c:'#bfe8ff',x:G.px+Math.cos(b)*L*.55,y:G.py+Math.sin(b)*L*.55,w:L*.9,h:110,a:b,t:0,T:.35,g:1});for(const e of near(G.px,G.py,L))if(inArc(e,G.px,G.py,a,.62)){hit(e,S.dmg,'frost',0,18);if(!e.boss)e.s.chill=1.5}for(let i=0;i<3;i++)addP('shard',G.px,G.py-20,Math.cos(b)*rr(300,520),Math.sin(b)*rr(300,520),.5,5,'#e0f8ff')}});sfx('ice')}],
 ['얼음 분신','분신','얼음 분신을 세워 두면 잠시 뒤 터진다','armorP','빙결 군무',4,40,'frost','kneel','crys',(S,fa)=>{const n=1+Math.floor(S.n/3)+(S.ev?1:0);for(let i=0;i<n;i++){const C=i?pts(1)[0]:{x:G.px,y:G.py},x=C.x,y=C.y;pfx('status/frozen',x,y+40,{life:1,z:1.2,c:'#b7a6e6',al:.85});kLive(1,(dt,z)=>pull(x,y,150,60,dt));dqT(1,()=>{pfx('ice/ice-shatter',x,y+20,{z:1.9,c:'#b7a6e6'});G.eff.push({k:'ring',x,y:y+20,r:125*S.area,t:.4,T:.4,c:'#b7a6e6'});aoe(x,y,135*S.area,S.dmg,'frost',100);sfx('ice');ushake(4)})}}]]],
haru:[['부적','종이 한 장으로 귀신을 봉한다',
 ['추적 부적','추적','적을 쫓아가 터지는 부적','beads','천수 부적',1.2,18,'mark','throw','ofuda',(S,fa)=>{const n=S.n+1;for(let i=0;i<n;i++)proj({x:G.px,y:G.py,vx:Math.cos(fa+i*TAU/n)*270,vy:Math.sin(fa+i*TAU/n)*270,r:10,dmg:S.dmg,pierce:0,t:2.6,el:'mark',kind:'tal',home:1,ex:(S.ev?72:46)*S.area});sfx('throw')}],
 ['봉인 진','봉인','부적이 적을 에워싸고 한꺼번에 터진다','mirror','백귀 봉인',4.2,46,'mark','cast','seal',(S,fa)=>{const C=castPt(fa,360,170),r=130*S.area*(S.ev?1.3:1),n=8;pfx('arcane/magic-circle-cast',C.x,C.y+20,{z:r*2/400,c:'#a06af0',al:.85});for(let i=0;i<n;i++){const a=i*TAU/n;G.kfx.push({n:'ofuda',x:C.x+Math.cos(a)*r,y:C.y+Math.sin(a)*r,w:34,h:44,a:0,t:0,T:.85,u:1})}kLive(.8,(dt,z)=>pull(C.x,C.y,r*1.15,120,dt));dqT(.8,()=>{pfx('holy/smite',C.x,C.y+30,{z:1.4});aoe(C.x,C.y,r,S.dmg,'mark',60);for(const e of near(C.x,C.y,r))e.s.mark=4;ushake(6);sfx('boom')})}]],
 ['약초','꽃으로 치유하고 정화한다',
 ['벚꽃 바람','벚꽃','벚꽃 결계가 적을 베고 상처를 아문다','pin','천본앵',.55,12,'phys','cast','lotus',(S,fa)=>{const r=125*S.area;G.eff.push({k:'aura',x:G.px,y:G.py,r,t:.5,T:.5});aoe(G.px,G.py,r,S.dmg,'phys',4);if(R()<(S.ev?.75:.4))heal(.8,1)}],
 ['연꽃 등','연꽃','연꽃이 피어난 자리에 빛기둥이 솟는다','spring','극락정토',4.4,30,'mark','cast','lotus',(S,fa)=>{pts(1+Math.floor(S.n/2)+(S.ev?2:0)).forEach((e,i)=>dqT(i*.12,()=>{const x=e.x,y=e.y;kZone(S,x,y+16,72,2,{m:.2,spr:'lotus',flat:1,al:.75,rv:.6});dqT(.25,()=>{pfx('holy/holy-pillar',x,ft(e),{z:.9});aoe(x,y,74*S.area,S.dmg,'mark',30);heal(S.ev?2:1);sfx('crit')})}))}]],
 ['식신','함께 싸우는 작은 신들',
 ['고양이 할퀴기','고양이','식신 고양이의 발톱이 적을 할퀸다','feather','묘신 난무',1.5,22,'blood','slash','claw',(S,fa)=>{pts(Math.min(7,S.n+1+(S.ev?2:0))).forEach((e,i)=>dqT(i*.08,()=>{pfx('melee/dagger-flurry',e.x,e.y,{...pfxFace(R()*TAU),z:.9});aoe(e.x,e.y,50*S.area,S.dmg,'blood',15);sfx('slash')}))}],
 ['까마귀 식신','까마귀','까마귀들이 날아가 쪼고 돌아온다','shadow','팔지조',2.2,18,'phys','cast','crow',(S,fa)=>{const n=S.n+1+(S.ev?2:0);for(let i=0;i<n;i++)kShot(S,R()*TAU,330,{spr:'crow',sz:72,r:18,pc:4,t:2,home:1,upr:1,flap:1,ret:1.3,bleed:.35});sfx('caw')}]]],
kage:[['암기','그림자에서 날붙이를 던진다',
 ['쿠나이','쿠나이','가까운 적에게 쿠나이를 던진다','shadow','천본 쿠나이',.8,13,'phys','throw','kunai',(S,fa)=>{const a=kAim(fa,520),n=S.n+1+(S.ev?3:0);for(let i=0;i<n;i++)proj({x:G.px,y:G.py,vx:Math.cos(a+(i-(n-1)/2)*.11)*590*S.ps,vy:Math.sin(a+(i-(n-1)/2)*.11)*590*S.ps,r:10,dmg:S.dmg,pierce:1+Math.floor(S.n/2),t:1.1,el:'phys',kind:'kunai',bleed:.25});sfx('throw')}],
 ['그림자 비','비','적 머리 위로 칼비를 쏟는다','beads','만천화우',3.2,15,'phys','cast','kunai',(S,fa)=>{const C=castPt(fa,360,170),n=10+S.n*2+(S.ev?8:0),r=130*S.area;for(let i=0;i<n;i++)dqT(.05+i*.045,()=>{const a=R()*TAU,d=Math.sqrt(R())*r,x=C.x+Math.cos(a)*d,y=C.y+Math.sin(a)*d;G.kfx.push({n:'kunai',c:'#a06af0',x,y,w:64,h:22,a:Math.PI/2+.25,t:0,T:.22,fall:1});aoe(x,y,42,S.dmg,'phys',5);if(i%3===0)sfx('throw')})}]],
 ['암영','그림자가 대신 싸운다',
 ['그림자 손','손','적의 발밑에서 그림자가 솟아 붙잡는다','spring','심연의 손',2.6,18,'mark','cast','tent',(S,fa)=>{pts(1+Math.ceil(S.n/2)+(S.ev?1:0)).forEach((e,i)=>dqT(i*.08,()=>{const x=e.x,y=e.y,r=68*S.area;pfx('shadow/shadow-tendrils',x,ft(e)+6,{life:1.2,z:.95});kLive(1.2,(dt,z)=>zHit(z,x,y,r,S.dmg*.55,'mark',.3,0,o=>{if(!o.boss)o.s.chill=.6}))}))}],
 ['그림자 분신','분신','분신이 곁에서 함께 벤다','ember','백영',5.5,20,'phys','slash2','thin',(S,fa)=>{const n=1+(S.n>2?1:0)+(S.ev?1:0);for(let i=0;i<n;i++)kLive(4*S.dur,(dt,z)=>{const t=pickNear(z.x,z.y,380,i),tx=t?t.x-34*Math.sign(t.x-z.x||1):G.px+(i?60:-60),ty=t?t.y:G.py,dx=tx-z.x,dy=ty-z.y,l=hyp(dx,dy)||1;z.x+=dx/l*Math.min(l,330*dt);z.y+=dy/l*Math.min(l,330*dt);z.mv=l>30;if(t)z.fa=Math.atan2(t.y-z.y,t.x-z.x);z.k=(z.k||.3)-dt;z.at=(z.at||0)-dt;if(z.k<=0&&t&&hyp(t.x-z.x,t.y-z.y)<95){z.k=.5;z.at=.28;pfx('melee/double-slash',t.x,t.y,{...pfxFace(z.fa),pal:'shadow',z:.62});aoe(t.x,t.y,56*S.area,S.dmg,'phys',15);sfx('slash')}},{x:G.px+(i?60:-60),y:G.py,d:z=>{up(z.y);cx.save();cx.globalAlpha=Math.min(.62,z.t,(z.T-z.t)*3);cx.translate(z.x,z.y+56);cx.scale(1.12,1.12);const v=i3View(z.fa||0),L=z.at>0?[19,21]:[0,1,2,3,4,5,6,7];i3Draw(cx,'kage',z.at>0?L[z.at>.18?0:1]:z.mv?L[Math.floor(G.t*12+i*3)%8]:8,v[0],v[1],0,0,1,0,'brightness(.35) sepia(1) hue-rotate(220deg) saturate(2)');cx.restore();dn(z.y);cx.globalAlpha=1}})}]],
 ['독','스며들어 무너뜨린다',
 ['독연막','독','독안개를 피워 서서히 녹인다','incense','만독',3,9,'blood','throw','smoke',(S,fa)=>{pts(Math.min(4,1+Math.floor(S.n/2))).forEach(e=>{const life=3.2*S.dur,r=82*S.area*(S.ev?1.3:1);G.pools.push({x:e.x,y:e.y,r,t:life,tick:0,dmg:S.dmg,el:'blood',c:'rgba(120,200,80,.12)'});pfx('nature/poison-cloud',e.x,e.y+24,{life,z:r/90,al:.72})});sfx('hiss')}],
 ['혈조 참','혈조','핏빛 발톱으로 찢는다. 약한 적은 즉사','life','참수',2.3,34,'blood','slash','claw',(S,fa)=>{const a=kAim(fa),r=140*S.area;G.dq.push({t:.1,f:()=>{pfx('melee/dagger-flurry',G.px+Math.cos(a)*r*.6,G.py+Math.sin(a)*r*.6,{...pfxFace(a),z:1.7*S.area});for(const e of near(G.px,G.py,r))if(inArc(e,G.px,G.py,a,1.1)){const ex=!e.boss&&!e.elite&&e.hp<e.mhp*(S.ev?.4:.25);hit(e,ex?e.hp+9:S.dmg,'blood',0,35)}sfx('slash')}})}]]],
tsubaki:[['등불','길 잃은 혼을 비춘다',
 ['등불 쓸기','등불','등불을 휘둘러 불길로 앞을 쓸어낸다','ember','명도의 등불',1.25,25,'fire','slash','lamp',(S,fa)=>{const a=kAim(fa);kArc(S,a,155,1.05,{c:'#ff9a3c',dl:.12,kb:55});if(S.ev||S.n>3)kArc(S,a,155,1.05,{c:'#ffc46a',dl:.3,flip:1,kb:55})}],
 ['등불 행렬','행렬','등불들이 줄지어 떠가며 태운다','incense','백등 행렬',4,15,'fire','cast','lamp',(S,fa)=>{const a=kAim(fa),n=3+Math.floor(S.n/2)+(S.ev?3:0);for(let i=0;i<n;i++)dqT(i*.22,()=>kLive(2.6*S.dur,(dt,z)=>{const s=Math.sin(G.t*3+i)*60;z.x+=(Math.cos(a)*145-Math.sin(a)*s)*dt;z.y+=(Math.sin(a)*145+Math.cos(a)*s)*dt;zHit(z,z.x,z.y,46*S.area,S.dmg,'fire',.35,12)},{d:z=>{up(z.y);const A=Math.min(1,z.t/.3,(z.T-z.t)/.2);cx.globalCompositeOperation='lighter';cx.globalAlpha=A*.35;cx.drawImage(glowSpr('rgba(255,160,70,.9)',64),z.x-60,z.y-75,120,120);cx.globalCompositeOperation='source-over';cx.globalAlpha=A;fxC('lamp',null,z.x,z.y-14,62*fxA('lamp')*S.area,62*S.area,.1*Math.sin(G.t*4+i));dn(z.y);cx.globalAlpha=1}}));sfx('fire')}]],
 ['도깨비불','모은 혼을 부린다',
 ['귀화 고리','귀화','초록 귀신불이 몸 주위를 돈다','pin','귀화 만개',5,16,'fire','cast','soul',(S,fa)=>{kOrbit(S,Math.min(8,S.n+2+(S.ev?2:0)),132,4.6,{spr:'soul',c:'#4fd87a',sz:62,r:32,upr:1,w:2.4});sfx('fire')}],
 ['혼불 사냥','사냥','혼불이 적을 쫓아가 터진다','lightP','혼불 유성',2,20,'fire','throw','soul',(S,fa)=>{const n=S.n+1+(S.ev?2:0)+Math.min(3,Math.floor((G.souls||0)/15));for(let i=0;i<n;i++)kShot(S,fa+i*TAU/n,300,{spr:'soul',c:'#b06aff',sz:54,r:15,pc:0,t:2.4,home:1,upr:1,ex:50*S.area,glow:'rgba(170,90,255,.7)'});sfx('fire')}]],
 ['저승','저승의 문을 연다',
 ['저승꽃','저승꽃','붉은 꽃밭이 적의 피를 빨아들인다','life','피안화 들판',3.4,11,'blood','cast','lotus',(S,fa)=>{pts(1+Math.floor(S.n/2)).forEach((e,i)=>{kZone(S,e.x,e.y+14,(S.ev?104:80),3.2,{spr:'lotus',flat:1,c:'#ff2a3c',al:.9,rv:.35,ls:1})});sfx('fire')}],
 ['백귀의 손','귀수','땅에서 귀신의 손이 솟아 움켜쥔다','drum','백귀야행문',3.6,36,'mark','overhead','hand',(S,fa)=>{pts(1+Math.floor(S.n/2)+(S.ev?2:0)).forEach((e,i)=>dqT(i*.12,()=>{const x=e.x,y=e.y;G.kfx.push({n:'hand',x,y:ft(e)+10,w:150*S.area,h:190*S.area,a:0,t:0,T:.7,b:1});kLive(.45,(dt,z)=>pull(x,y,95,130,dt));dqT(.2,()=>{for(const o of near(x,y,74*S.area)){hit(o,S.dmg,'mark',0,0);if(!o.boss)o.s.frz=.6}ushake(3);sfx('heavy')})}))}]]]};
function pickNear(x,y,r,i){const L=near(x,y,r).filter(e=>!e.dead);if(!L.length)return null;L.sort((a,b)=>tgtCmp(a,b,x,y));return L[Math.min(i||0,L.length-1)]}

// 14마리 상대로 잰 초당 피해를 고르게 맞추는 배율
const KDM=.54,KHM={haru:.74,kaede:.95,shizuku:.95,genzo:1.05,yuki:1.3,kage:1.05,ren:1.08,tsubaki:.86};const KBAL={kaede1b:.62,kaede2a:1.1,ren0a:1.5,ren2a:1.4,ren2b:.62,shizuku0a:1.45,shizuku1a:1.6,shizuku1b:.7,shizuku2a:1.8,akane0a:1.5,akane1a:1.75,akane1b:1.4,akane2a:1.6,akane2b:1.4,genzo0a:1.25,genzo0b:1.25,genzo1a:.88,genzo1b:.85,genzo2a:1.7,genzo2b:1.7,yuki0a:1.2,yuki1a:1.2,yuki1b:.78,yuki2a:1.5,yuki2b:.86,haru0a:1.15,haru0b:1.4,haru1a:1.7,haru1b:.7,kage0a:1.15,kage0b:1.5,kage2a:.66,kage2b:1.6,tsubaki0a:1.6,tsubaki1a:1.5,tsubaki2a:.72,tsubaki2b:.7};
// ---------- 등록 ----------
const HWK={},KH={};// 검사 → 전용 기술 열쇠 / 열쇠 → {검사, 갈래, 단계}
for(const h in HTR){HWK[h]=[];HTR[h].forEach((B,bi)=>[B[2],B[3]].forEach((D,j)=>{const k=h+bi+'ab'[j],[n,sk,d,p,ev,cd,dmg,el,act,spr,f]=D;HWK[h].push(k);KH[k]={h,b:bi,j,B};WP[k]={n,k:sk,d,p,ev,cd,dmg:dmg*(KBAL[k]||1)*KDM*(KHM[h]||1),spr,br:B[0]};ELEM[k]=el;NWACT[k]=act;
 NEWW[k]=(S,fa,w)=>{slotHit(k);const m=mast(h,bi);if(m)S.dmg*=1.25;f(S,fa,w);if(m>1)G.dq.push({t:.32,src:k,f:()=>srcTag(k,()=>f({...S,dmg:S.dmg*.5},fa,w))})}}));HU[h].w=h+'0a';AWK2[h]=h+'1a'}
const UCW={kaede:'kaede1b',ren:'ren1b',shizuku:'shizuku1b',akane:'akane1a',genzo:'genzo1a',yuki:'yuki0a',haru:'haru1b',kage:'kage1a',tsubaki:'tsubaki2a'};for(const h in UCW)if(UQ[h]&&UQ[h].c)UQ[h].c.w=UCW[h];
for(const k in WLOCK)delete WLOCK[k];FUSE.length=0;
// 갈래 통달: 두 기술을 다 가지면 1(피해 +25%), 둘 다 최종기면 2(극의: 한 번 더 울린다)
function mast(h,b){if(!G)return 0;const a=G.wpn.find(w=>w.k===h+b+'a'),c=G.wpn.find(w=>w.k===h+b+'b');return a&&c?(a.evo&&c.evo?2:1):0}
const setWK=h=>{WK.length=0;WK.push(...HWK[h])};
const wOpen=k=>{const q=KH[k];return!q||!q.j||G.wpn.some(w=>w.k===q.h+q.b+'a'&&w.lv>=3)};
function mastSay(){for(let b=0;b<3;b++){const m=mast(G.hk,b);G.mst=G.mst||[0,0,0];if(m>G.mst[b]){G.mst[b]=m;const n=HTR[G.hk][b][0];say(m>1?`${n}, 극의!`:`${n}, 통달!`,m>1?`${n} 기술이 한 번 더 나간다`:`${n} 기술 피해 +25%`,null,3);sfx('evo');pfx('ui/level-up',G.px,HFOOT(),{fol:()=>[G.px,HFOOT()],life:1.2})}}}
// 기술 그림 아이콘
function wIco(k,s){const W=WP[k],m=W&&W.spr&&FXM[W.spr];if(!m)return esc(W?W.k:'');const z=s/Math.max(m[2],m[3]);return`<i class="fxi" style="width:${s}px;height:${s}px;background:url(img/e_fx.webp) ${-m[0]*z+(s-m[2]*z)/2}px ${-m[1]*z+(s-m[3]*z)/2}px/${2352*z}px ${2352*z}px no-repeat;clip-path:inset(${(s-m[3]*z)/2}px ${(s-m[2]*z)/2}px)"></i>`}

// ---------- 그림 조각·살아있는 기술 갱신 ----------
function kfxDraw(g){for(const q of G.kfx){if(!!q.g!==g)continue;const p=q.t/q.T,e=eo(Math.min(1,p/.4)),A=p<.55?1:1-(p-.55)/.45;let x=q.x,y=q.y;if(q.e&&!q.e.dead&&!q.e.fake){x=q.e.x;y=q.e.y-20}cx.globalAlpha=A*(q.al||1);if(q.g){fxC(q.n,q.c,x,y,q.w*(.5+.5*e),q.h*(1.15-.45*p),q.a)}else{up(y);if(q.b)fxB(q.n,q.c,x,y,q.w*(.75+.25*e),q.h*Math.max(.03,e)*(p>.6?1-(p-.6)*.8:1),Math.floor(x)&1);else if(q.fall)fxC(q.n,q.c,x,y-(1-p)*150,q.w,q.h,q.a);else fxC(q.n,q.c,x,y,q.w*(1+.08*Math.sin(G.t*16)),q.h*(1+.08*Math.sin(G.t*13)),q.a+(q.u?.12*Math.sin(G.t*8+x):0));dn(y)}}cx.globalAlpha=1}
{const a=pxDrawG;pxDrawG=function(){a();if(!G.zn)return;for(const z of G.zn)if(z.gd)z.gd(z);kfxDraw(true)};const b=pxDraw;pxDraw=function(){b();if(!G.zn)return;for(const z of G.zn)if(z.d&&z.t<z.T)z.d(z);kfxDraw(false);cx.globalCompositeOperation='source-over';
 // 큰 효과에 묻혀도 검사가 보이게 한 번 더 비춘다
 const near_=q=>Math.abs(q.x-G.px)<170&&Math.abs(q.y-G.py)<190;if(G._hd&&!(G.stealth>0)&&(PX.list.some(q=>!FXG[q.k]&&near_(q))||G.kfx.some(q=>!q.g&&near_(q))||G.zn.some(z=>z.d&&near_(z)))){up(G.py);cx.save();cx.translate(G.px,G.py+HFOOT()-G.py);cx.scale(1.22,1.22);cx.globalAlpha=.68;G._hd(cx);cx.restore();dn(G.py)}}}
function kUpd(dt){for(const z of G.zn){z.t-=dt;G.dsrc=z.src;if(z.t>0)z.f(dt,z)}G.dsrc=null;G.zn=G.zn.filter(z=>z.t>0);for(const q of G.kfx)q.t+=dt;G.kfx=G.kfx.filter(q=>q.t<q.T)}

// ---------- 특수 능력 ----------
const ABIL={kaede:['홍련 각성','적을 베어 열기가 가득 차면 6초 동안 공격력 +40%, 지나간 자리가 불탄다'],ren:['뇌광 이중 질주','질주를 두 번 이어 쓸 수 있고, 지나간 길의 적에게 번개가 친다'],shizuku:['물의 방울막','9초마다 방울막이 생겨 공격 한 번을 막고, 터지며 파도로 되갚는다'],akane:['불굴','체력이 낮을수록 강해지고(최대 +60%), 쓰러질 피해를 판마다 한 번 버틴다'],genzo:['바람길','계속 달리면 점점 빨라지고, 날아오는 탄을 바람이 흩어 버린다'],yuki:['얼음 발자국','질주한 자리에 서리가 터져 적을 얼리고, 언 적은 깨지며 주변을 벤다'],haru:['만복 고양이','레벨 업 선택지가 하나 더 많고, 고양이가 구슬을 물어 온다'],kage:['암살','질주하면 모습을 감추고 첫 일격이 2.5배. 숨은 채 처치하면 질주가 다시 찬다'],tsubaki:['백귀야행','영혼 25개를 모으면 8초 동안 혼불 귀신들이 함께 싸운다']};
for(const h in ABIL)if(UQ[h])UQ[h].t=ABIL[h];
const DCH=()=>G.hk==='ren'?(x3('ren')?3:2):1;
function ab0(){G.zn=[];G.kfx=[];G.awT=0;G.dch=DCH();G.bub=G.hk==='shizuku'?1:0;G.bubT=x3('shizuku')?5:9;G.wrun=0;G.spdM=1;G.nightT=0;G.gemT=4;G.roarT=0;if(G.hk==='akane')G.rev+=x3('akane')?2:1;if(G.hk==='kage'){P.crit+=.1;if(P.base)P.base.crit+=.1}}
function abUpd(dt){const h=G.hk;let m=1;G.spdM=1;if(G.roarT>0){G.roarT-=dt;m*=1+G.roarM}
 if(h==='kaede'){if(G.heat>=100&&!(G.awT>0)){G.heat=0;G.awT=x3('kaede')?9:6;say('타올라라, 홍련!',`${G.awT}초 동안 공격력 +40%`);sfx('evo');pfx('explosions/big-explosion',G.px,HFOOT(),{});aoe(G.px,G.py,170,udmg(26,G.us.q.lv),'fire',110);pfx('status/rage',G.px,HFOOT(),{life:G.awT,z:.7,al:.8,fol:()=>[G.px,HFOOT()]})}if(G.awT>0){G.awT-=dt;G.heat=0;m*=1.4;G.ftr=(G.ftr||0)-dt;if(G.ftr<=0){G.ftr=.22;G.pools.push({x:G.px,y:G.py+44,r:34,t:1.6,tick:0,dmg:9*P.might,el:'fire',c:'rgba(255,110,40,.3)',src:'self'})}}}
 else if(h==='shizuku'){if(!G.bub){G.bubT-=dt;if(G.bubT<=0){G.bub=1;sfx('heal')}}}
 else if(h==='akane')m*=1+(1-clamp(G.hp/P.maxhp,0,1))*.6;
 else if(h==='genzo'){G.wrun=clamp((G.wrun||0)+(hyp(G.mx,G.my)>0?dt/3.5:-dt/1.2),0,1);G.spdM=1+.28*G.wrun;for(const q of G.eb){if(q.wr||hyp(q.x-G.px,q.y-G.py)>78)continue;q.wr=1;if(R()<(.25+.45*G.wrun)*(x3('genzo')?2:1)){q.t=0;pfx('impacts/hit-spark',q.x,q.y,{pal:'leaf'});sfx('wind')}}}
 else if(h==='haru'){G.gemT-=dt;if(G.gemT<=0){G.gemT=x3('haru')?2:4;if(x3('haru'))heal(2,1);for(const g of G.gm)if(hyp(g.x-G.px,g.y-G.py)<460)g.pull=1}}
 else if(h==='tsubaki'){if((G.souls||0)>=(x3('tsubaki')?15:25)&&!(G.nightT>0)){G.souls-=x3('tsubaki')?15:25;G.nightT=8;say('가자, 백귀야행!','8초 동안 혼불이 함께 싸운다');sfx('evo');pfx('shadow/dark-explosion',G.px,HFOOT(),{});const S={dmg:udmg(20,G.us.q.lv),area:1,el:'fire',dur:1};for(let i=0;i<5;i++)kLive(8,(d2,z)=>{const t=pickNear(z.x,z.y,480,i),a=G.t*1.6+i*1.257,tx=t?t.x:G.px+Math.cos(a)*110,ty=t?t.y:G.py+Math.sin(a)*80,dx=tx-z.x,dy=ty-z.y,l=hyp(dx,dy)||1;z.x+=dx/l*Math.min(l,235*d2);z.y+=dy/l*Math.min(l,235*d2);z.fl=dx<0;zHit(z,z.x,z.y,44,S.dmg,'fire',.45,12)},{x:G.px+rr(-80,80),y:G.py+rr(-60,60),d:z=>{up(z.y);const A=Math.min(.9,z.t,(z.T-z.t)*2);cx.globalCompositeOperation='lighter';cx.globalAlpha=A*.35;cx.drawImage(glowSpr('rgba(90,190,255,.9)',64),z.x-60,z.y-70,120,130);cx.globalCompositeOperation='source-over';cx.globalAlpha=A;fxB('soul',null,z.x,z.y+34,84*(1+.06*Math.sin(G.t*13+i)),118*(1+.06*Math.sin(G.t*10+i)),z.fl,.1*Math.sin(G.t*6+i));dn(z.y);cx.globalAlpha=1}})}if(G.nightT>0)G.nightT-=dt}
 G.dmgM=(G.dmgM||1)*m;
 // 이중 질주 충전
 if(G.dch<DCH()&&G.dashCd<=0){G.dch=DCH()}
 if(G.dinv>0)G.dinv-=dt;if(!G.ms||G.t-G.ms>.5){G.ms=G.t;mastSay()}}
// 막기: 방울막
{const h0=hurt;hurt=function(d){if(G.inv>0||G.dashT>0)return;if(G.hk==='shizuku'&&G.bub){G.bub=0;G.bubT=x3('shizuku')?5:9;G.inv=.8;say('안 통해!','방울막이 공격을 막았다',null,1.8);pfx('water/geyser',G.px,HFOOT(),{});for(let i=0;i<8;i++)G.pr.push({x:G.px,y:G.py,vx:Math.cos(i*TAU/8)*330,vy:Math.sin(i*TAU/8)*330,r:30,dmg:udmg(24,G.us.q.lv),pierce:99,t:.7,el:'water',kind:'ink',spr:'warc',sz:110,kb:90,hit:new Map(),src:'self'});heal(4);sfx('water');return}h0(d)}}
// 질주: 거리 1.5배, 0.4초 무적, 검사별 효과
{const d0=dash;dash=function(){if(!G||G.paused)return;const two=G.hk==='ren'&&G.dashCd>0&&G.dch>1&&!(G.dashT>.02);if(two)G.dashCd=0;const t0=G.dashT;if(G.dashCd>0)return;d0();if(!(G.dashT>0)||G.dashT===t0)return;if(two)G.dch--;else G.dch=DCH();G.inv=Math.max(G.inv,.4);G.dinv=.4;const a=Math.atan2(G.fy,G.fx),x0=G.px,y0=G.py;
 G.kfx.push({n:'gust',c:HU[G.hk].col,x:x0+Math.cos(a)*105,y:y0+Math.sin(a)*105+30,w:300,h:92,a,t:0,T:.4,g:1});
 if(G.hk==='ren')G.dq.push({t:.27,src:'self',f:()=>{const seen=new Set();segHit(x0,y0,G.px,G.py,46,udmg(24,G.us.q.lv),'thunder',20,seen);G.eff.push({k:'bolt',x:x0,y:y0,x2:G.px,y2:G.py,t:.28,T:.28});for(const e of [...seen].slice(0,4))pfx('lightning/thunderclap',e.x,e.y,{z:.36});if(seen.size)sfx('thunder')}});
 if(G.hk==='yuki')for(const[tt,xx,yy]of[[0,x0,y0],[.27,0,0]])G.dq.push({t:tt,src:'self',f:()=>{const x=xx||G.px,y=yy||G.py;G.eff.push({k:'nova',x,y:y+30,r:x3('yuki')?172:115,t:.45,T:.45,c:'#bff0ff'});for(const e of near(x,y,x3('yuki')?172:115)){hit(e,udmg(x3('yuki')?24:12,G.us.q.lv),'frost',0,20);if(!e.boss)e.s.frz=1}sfx('ice')}});
 if(G.hk==='kaede')for(let i=0;i<4;i++)G.dq.push({t:.03+i*.068,f:()=>G.pools.push({x:G.px,y:G.py+40,r:36,t:1.8,tick:0,dmg:9*P.might,el:'fire',c:'rgba(255,110,40,.3)',src:'self'})})}}
{const k0=kill;kill=function(e){const st=G.hk==='kage'&&G.stealth>0&&!e.dead;k0(e);if(st){G.dashCd=0;G.stealth=Math.max(G.stealth,.6)}}}
{const u0=y7Upd;y7Upd=function(dt){u0(dt);if(!G||!G.zn)return;kUpd(dt);abUpd(dt)}}
{const i0=uqInit;uqInit=function(){ab0();i0()}}
{const r0=startRun0;startRun0=function(s,h,o){setWK(h);r0(s,h,o)}}
// 특성 막대
{const h0=uqHudT;uqHudT=function(){h0();const v={kaede:G.awT>0?G.awT/(x3('kaede')?9:6):G.heat/100,ren:G.dch/DCH(),shizuku:G.bub?1:1-G.bubT/(x3('shizuku')?5:9),akane:1-G.hp/P.maxhp,genzo:G.wrun,tsubaki:G.nightT>0?G.nightT/8:Math.min(1,(G.souls||0)/(x3('tsubaki')?15:25))}[G.hk];const t=$('hTr');if(t&&v!==undefined)t.querySelector('b').style.width=clamp(v,0,1)*100+'%'}}
// 방울막·무적 표시
{const u0=uqDrawW;uqDrawW=function(){u0();if(!G.zn)return;up(G.py);if(G.bub){const a=G.t*1.8,bx=G.px+Math.cos(a)*50,by=G.py-14+Math.sin(a)*16;cx.globalAlpha=.42+.08*Math.sin(G.t*3);fxC('shock','#7cc8f0',G.px,HFOOT()-3,104,34,0);cx.globalAlpha=.9;fxC('whirl',null,bx,by,40,42,G.t*2.4);cx.globalAlpha=1}if(G.dinv>0){cx.globalAlpha=Math.min(.55,G.dinv*2.4);fxC('spin',HU[G.hk].col,G.px,G.py-4,142,156,G.t*12);cx.globalAlpha=1}dn(G.py)}}

/* ================= v10: 칠야귀 새 공격 패턴 ================= */
// 예고는 모두 발밑 기준으로 그리고, 같은 자리로 판정한다
const FYO=()=>56/TL;
function bAdd(o){(G.bt=G.bt||[]).push({t:o.T,...o});return o}
const bCirc=(b,x,y,r,T,m,fx,o={})=>bAdd({k:'c',b,x,y,r,T,m,fx,...o});
const bLine=(b,x,y,a,L,w,T,m,fx,o={})=>bAdd({k:'l',b,x,y,a,L,w,T,m,fx,...o});
const bDonut=(b,x,y,r0,r1,T,m,fx,o={})=>bAdd({k:'d',b,x,y,r:r1,r0,T,m,fx,...o});
const bGo=(b,t,f)=>G.dq.push({t,f:()=>{if(!b.dead&&!G.over&&G.boss===b)f()}});
function bHold(b,t){b.state='swing';b.tt=t;b._hd=G.t+t;bGo(b,t,()=>{if(b.state==='swing'&&G.t>=b._hd-.05)b.state='chase'})}
function bHitP(q){let hit=false;const dx=G.px-q.x,dy=G.py-q.y;if(q.k==='c')hit=hyp(dx,dy)<q.r+8;else if(q.k==='d'){const d=hyp(dx,dy);hit=d<q.r&&d>q.r0}else{const c=Math.cos(q.a),s=Math.sin(q.a),u=dx*c+dy*s,v=Math.abs(-dx*s+dy*c);hit=u>-10&&u<q.L&&v<q.w+8}if(hit){G.hitBy=q.b.n;hurt(q.b.dmg*(q.m||1));if(q.slow&&G.inv<.6)G.slowT=q.slow}}
function btUpd(dt){if(!G.bt||!G.bt.length)return;for(const q of G.bt){if(q.b.dead){q.t=-1;continue}if(q.fol&&q.t>.28){q.x=G.px;q.y=G.py}q.t-=dt;if(q.t<=0&&!q.dn){q.dn=1;bHitP(q);if(q.fx)q.fx(q)}}G.bt=G.bt.filter(q=>q.t>0)}
function btDraw(){if(!G.bt)return;const O=FYO();for(const q of G.bt){const k=1-clamp(q.t/q.T,0,1),bl=q.t<.22?.25*Math.sin(G.t*60):0;cx.save();cx.translate(q.x,q.y+O);if(q.k==='l'){cx.rotate(q.a);cx.globalAlpha=.2+.2*k+bl*.5;cx.fillStyle='#8a0612';cx.fillRect(0,-q.w,q.L,q.w*2);cx.globalAlpha=.42;cx.fillStyle='#ff2a2a';cx.fillRect(0,-q.w,q.L*k,q.w*2);cx.globalAlpha=.9;cx.strokeStyle='#1a0408';cx.lineWidth=5;cx.strokeRect(0,-q.w,q.L,q.w*2);cx.strokeStyle='#ff7a5a';cx.lineWidth=2;cx.strokeRect(0,-q.w,q.L,q.w*2)}
  else{const R1=q.r;cx.beginPath();cx.arc(0,0,R1,0,TAU);if(q.k==='d')cx.arc(0,0,q.r0,0,TAU,true);cx.globalAlpha=.22+.16*k+bl*.5;cx.fillStyle='#8a0612';cx.fill();cx.beginPath();if(q.k==='d'){cx.arc(0,0,q.r0+(R1-q.r0)*k,0,TAU);cx.arc(0,0,q.r0,0,TAU,true)}else cx.arc(0,0,R1*k,0,TAU);cx.globalAlpha=.42;cx.fillStyle='#ff2a2a';cx.fill();cx.globalAlpha=.95;for(const[c,w]of[['#1a0408',5],['#ff7a5a',2]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.arc(0,0,R1,0,TAU);cx.stroke();if(q.k==='d'){cx.beginPath();cx.arc(0,0,q.r0,0,TAU);cx.stroke()}}}
  cx.restore()}cx.globalAlpha=1}
{const g0=pxDrawG;pxDrawG=function(){btDraw();g0()}}
{const u0=y7Upd;y7Upd=function(dt){u0(dt);btUpd(dt)}}
// 터지는 그림
const bFx=(n,c,w,h,o={})=>q=>{G.kfx.push({n,c,x:q.x,y:q.y+FYO()+8-(q.k==='l'?0:0),w,h,a:0,t:0,T:o.T||.5,b:1});if(o.sh)ushake(o.sh);sfx(o.sf||'boom')};
const bBar=(n,c,o={})=>q=>{const O=FYO();G.kfx.push({n:'thrust',c:o.lc||c||'#ff5a4a',x:q.x+Math.cos(q.a)*q.L/2,y:q.y+O+Math.sin(q.a)*q.L/2,w:q.L*1.08,h:q.w*3.6,a:q.a,t:0,T:.34,g:1});if(n)for(let d=70;d<q.L;d+=o.gap||105)G.kfx.push({n,c,x:q.x+Math.cos(q.a)*d,y:q.y+O+Math.sin(q.a)*d+8,w:o.w||120,h:o.h||120,a:0,t:-d/2600,T:.5,b:1});ushake(o.sh||6);sfx(o.sf||'slash')};
const aTo=(b)=>Math.atan2(G.py-b.y,G.px-b.x);

// 칠야귀마다 고유 패턴 4개 (뒤 2개는 분노 뒤에 열린다)
const BSG={
 red:{fire(b){// 불길이 물결처럼 번진다
   bTell(b,.55,()=>{for(let i=0;i<4;i++)bDonut(b,b.x,b.y,i*115+30,i*115+130,.55+i*.38,.9,q=>{const n=8+i*4;for(let k=0;k<n;k++){const a=k/n*TAU+i;G.kfx.push({n:'pillar',x:q.x+Math.cos(a)*(q.r0+q.r)/2,y:q.y+FYO()+Math.sin(a)*(q.r0+q.r)/2+8,w:82,h:120,a:0,t:0,T:.42,b:1})}ushake(5);sfx('fire')})})},
  club(b){// 방망이 세 번 내려찍기: 매번 내 자리를 노린다
   bHold(b,2.3);for(let i=0;i<3;i++)bGo(b,i*.62,()=>bCirc(b,G.px,G.py,105+i*22,.72,1.15,bFx('crater',null,270+i*50,220+i*40,{sh:10,sf:'heavy'}),{fol:i===2}))},
  cross(b){bHold(b,1.5);const a=aTo(b);for(let i=0;i<4;i++)bLine(b,b.x,b.y,a+i*Math.PI/2,560,38,.8,1,bBar('pillar',null,{w:92,h:135,sf:'fire'}));for(let i=0;i<4;i++)bGo(b,.55,()=>bLine(b,b.x,b.y,a+Math.PI/4+i*Math.PI/2,560,38,.8,1,bBar('pillar',null,{w:92,h:135,sf:'fire'})))},
  meteor(b){for(let i=0;i<11;i++)bGo(b,i*.2,()=>{const near_=i%3===0,x=G.px+(near_?rr(-40,40):rr(-300,300)),y=G.py+(near_?rr(-40,40):rr(-230,230));bCirc(b,x,y,74,.85,.95,bFx('boom',null,190,185,{sh:5}))})}},
 white:{leap3(b){// 연속 도약
   b._lp=2;BNEW.leap(b);bGo(b,1.15,()=>BNEW.leap(b));bGo(b,2.3,()=>BNEW.leap(b))},
  bone(b){// 틈이 움직이는 뼈 벽
   bTell(b,.5,()=>{const a0=aTo(b);for(let w=0;w<4;w++)bGo(b,w*.5,()=>{const g=rr(-.55,.55);for(let i=-9;i<=9;i++){const a=a0+i*.13;if(Math.abs(i*.13-g)<.2)continue;ebShot(b.x,b.y,a,190,9,5,b.dmg*.65,'#e8e0d0')}sfx('throw')})})},
  claw(b){bHold(b,1.7);const a=aTo(b);for(let i=0;i<3;i++)bGo(b,i*.42,()=>{const p=aTo(b)+(i-1)*.12;bLine(b,b.x,b.y,p,400,62,.55,1,q=>{for(let d=90;d<400;d+=120)pfx('melee/dagger-flurry',q.x+Math.cos(q.a)*d,q.y+FYO()-40+Math.sin(q.a)*d,{...pfxFace(q.a),z:1.35});ushake(7);sfx('slash')})})},
  roar(b){bTell(b,.7,()=>{growl(70,.9,.6);ushake(16);bDonut(b,b.x,b.y,150,430,.75,1.1,q=>{for(let i=0;i<3;i++)G.eff.push({k:'ring',x:q.x,y:q.y+FYO(),r:190+i*110,t:.5,T:.5,c:'#ffffff'});sfx('boom')});bGo(b,.9,()=>bCirc(b,b.x,b.y,165,.6,1.2,bFx('crater',null,380,280,{sh:12,sf:'heavy'})))})}},
 flower:{vine(b){// 발밑에서 가시덩굴이 십자로
   for(let k=0;k<3;k++)bGo(b,k*.7,()=>{const x=G.px,y=G.py,a=k*Math.PI/4;for(let i=0;i<4;i++)bLine(b,x,y,a+i*Math.PI/2,300,27,.72,.95,bBar('spike','#e85a8a',{w:86,h:100,gap:80}))})},
  petals(b){bTell(b,.45,()=>{for(let i=0;i<36;i++)bGo(b,i*.055,()=>{const a=i*.42;ebShot(b.x,b.y,a,140,8,5.5,b.dmg*.55,'#ff8ab4');ebShot(b.x,b.y,-a+.8,110,8,5.5,b.dmg*.55,'#ffb0cc')})})},
  garden(b){// 안전한 꽃 하나만 빼고 모두 터진다
   const L=[];for(let i=0;i<9;i++){const a=i/8*TAU,d=i<8?165:0;L.push([G.px+Math.cos(a)*d,G.py+Math.sin(a)*d])}const s=Math.floor(R()*8);L.forEach((p,i)=>{if(i!==s)bCirc(b,p[0],p[1],82,1.25,1.05,bFx('lotus','#ff3a6a',185,165,{sh:4}))});msg('빈자리로 피하라',1)},
  thorns(b){bHold(b,1.3);for(let i=0;i<8;i++)bLine(b,b.x,b.y,i/8*TAU+rr(-.05,.05),480,25,.9,.95,bBar('spike','#e85a8a',{w:86,h:105,gap:85}))}},
 armor:{iai(b){// 거합 삼연
   bHold(b,2.4);for(let i=0;i<3;i++)bGo(b,i*.72,()=>{const a=aTo(b),L=Math.max(380,hyp(G.px-b.x,G.py-b.y)+160);bLine(b,b.x,b.y,a,L,46,.5,1.15,q=>{bBar(null,'#ff8a6a',{sh:9})(q);b.x+=Math.cos(q.a)*q.L*.8;b.y+=Math.sin(q.a)*q.L*.8})})},
  blades(b){// 사방에서 날아드는 혼령의 칼
   for(let i=0;i<7;i++)bGo(b,i*.3,()=>{const a=R()*TAU,L=900,x=G.px-Math.cos(a)*L/2,y=G.py-Math.sin(a)*L/2;bLine(b,x,y,a,L,24,.78,.9,bBar(null,'#d8d0ff'))})},
  march(b){bHold(b,1.9);const a=aTo(b),n=5;for(let i=0;i<n;i++)bGo(b,i*.26,()=>{const d=110+i*105,s=80;for(let j=-1;j<=1;j++)bCirc(b,b.x+Math.cos(a)*d-Math.sin(a)*j*s,b.y+Math.sin(a)*d+Math.cos(a)*j*s,52,.62,1,bFx('spike',null,125,135,{sh:4,sf:'heavy'}))})},
  guard(b){// 투구 방패: 잠시 단단해지고 탄으로 되갚는다
   b.gd=2.2;say('부숴 봐라!','',b,1.8);pfx('holy/divine-shield',b.x,b.y,{life:2.2,pal:'metal',z:2.4,fol:()=>[b.x,b.y]});bGo(b,2.2,()=>{b.gd=0;for(let k=0;k<2;k++)bGo(b,k*.35,()=>{for(let i=0;i<20;i++)ebShot(b.x,b.y,i/20*TAU+k*.157,180,9,5,b.dmg*.7,'#ff8a5a')});ushake(10);sfx('boom')})}},
 snow:{rows(b){// 줄지어 떨어지는 고드름, 한 줄은 비어 있다
   const v=R()<.5,s=Math.floor(R()*5)-2;for(let i=-3;i<=3;i++){if(i===s)continue;bGo(b,Math.abs(i-s)*.09,()=>{const o=i*118;bLine(b,G.px+(v?o:-520),G.py+(v?-430:o),v?Math.PI/2:0,v?860:1040,44,1.05,1,q=>{for(let d=60;d<q.L;d+=130)pfx('ice/icicle-fall',q.x+Math.cos(q.a)*d,q.y+FYO()+Math.sin(q.a)*d,{});ushake(4);sfx('ice')},{slow:1.2})})}},
  close(b){// 조여드는 눈보라 고리, 틈으로 빠져나온다
   const x=G.px,y=G.py,g=R()*TAU;for(let k=0;k<2;k++)bGo(b,k*.8,()=>{for(let i=0;i<26;i++){const a=i/26*TAU;let d=a-g-k*2.2;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));if(d<.45)continue;ebShot(x+Math.cos(a)*330,y+Math.sin(a)*330,a+Math.PI,105,9,3.1,b.dmg*.6,'#a8e4ff')}sfx('ice')})},
  lance(b){bTell(b,.5,()=>{for(let w=0;w<5;w++)bGo(b,w*.28,()=>{const a=aTo(b);for(const o of[-.26,0,.26])G.eb.push({x:b.x,y:b.y,vx:Math.cos(a+o)*300,vy:Math.sin(a+o)*300,r:10,t:3.4,dmg:b.dmg*.7,c:'#c8f0ff'});sfx('ice')})})},
  zero(b){bHold(b,1.7);bDonut(b,b.x,b.y,125,520,1.45,1.25,q=>{G.eff.push({k:'nova',x:q.x,y:q.y+FYO(),r:480,t:.6,T:.6,c:'#bff0ff'});ushake(12);sfx('ice')},{slow:2});msg('품으로 파고들어라',1)}},
 many:{hands(b){// 손이 발밑에서 계속 솟는다
   for(let i=0;i<8;i++)bGo(b,i*.36,()=>bCirc(b,G.px+G.mx*60,G.py+G.my*60,62,.62,1,bFx('hand',null,150,190,{sh:4,sf:'heavy'}),{slow:.8}))},
  eyes(b){// 눈 네 개가 차례로 빛줄기를 쏜다
   for(let i=0;i<4;i++){const a=i*Math.PI/2+R()*.6,x=G.px+Math.cos(a)*300,y=G.py+Math.sin(a)*230;pfx('shadow/hex-sigil',x,y+FYO(),{life:2.4,z:.75});bGo(b,.45+i*.34,()=>{const q=Math.atan2(G.py-y,G.px-x);bLine(b,x,y,q,700,28,.6,1,bBar(null,'#ff4a5a'))})}},
  faces(b){bTell(b,.5,()=>{for(let w=0;w<3;w++)bGo(b,w*.55,()=>{const n=16;for(let i=0;i<n;i++)ebShot(b.x,b.y,i/n*TAU+w*.2,w%2?120:175,9,5.5,b.dmg*.6,'#d07ae8')})})},
  swamp(b){for(let i=0;i<14;i++){const a=i*2.4,d=60+i*24;bGo(b,i*.07,()=>bCirc(b,G.px+Math.cos(a)*d,G.py+Math.sin(a)*d,66,1.1,.95,bFx('tent',null,150,150,{sf:'hiss'}),{slow:1.5}))}}},
 moon:{crescent(b){// 돌아오는 초승달
   bTell(b,.45,()=>{const a=aTo(b);for(const o of[-.5,0,.5]){const q={x:b.x,y:b.y,vx:Math.cos(a+o)*330,vy:Math.sin(a+o)*330,r:19,t:3.6,dmg:b.dmg*.95,c:'#ff5a5a',spr:'moon',bm:1,b};G.eb.push(q)}sfx('slash')})},
  eclipse(b){// 바깥 → 안쪽
   bHold(b,2.4);bDonut(b,b.x,b.y,170,560,1.1,1.2,q=>{for(let i=0;i<2;i++)G.eff.push({k:'ring',x:q.x,y:q.y+FYO(),r:300+i*180,t:.5,T:.5,c:'#ff3a3a'});ushake(10);sfx('boom')});bGo(b,1.1,()=>bCirc(b,b.x,b.y,190,.95,1.3,q=>{pfx('shadow/dark-explosion',q.x,q.y+FYO(),{z:1.4});ushake(14);sfx('boom')}))},
  thousand(b){for(let i=0;i<10;i++)bGo(b,i*.2,()=>{const a=i*1.1+R()*.5,L=1000;bLine(b,G.px-Math.cos(a)*L/2+rr(-60,60),G.py-Math.sin(a)*L/2+rr(-60,60),a,L,22,.7,.95,bBar(null,'#ff6a6a'))})},
  night(b){bTell(b,.6,()=>{for(let i=0;i<54;i++)bGo(b,i*.045,()=>{const a=i*.37;ebShot(b.x,b.y,a,150,9,5.5,b.dmg*.6,'#ff4a4a');ebShot(b.x,b.y,a+Math.PI,150,9,5.5,b.dmg*.6,'#ff4a4a')})})}},
 neon:{fox(b){// 쫓아오는 푸른 불
   for(let i=0;i<7;i++)bGo(b,i*.22,()=>{const a=aTo(b)+rr(-1.3,1.3);G.eb.push({x:b.x,y:b.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,r:12,t:4.2,dmg:b.dmg*.75,c:'#3affd0',hm:1.5})});sfx('fire')},
  clones(b){// 분신들이 동시에 꿰뚫는다
   const n=4;for(let i=0;i<n;i++){const a=i/n*TAU+R(),x=G.px+Math.cos(a)*330,y=G.py+Math.sin(a)*260;G.kfx.push({n:'smoke',c:'#3ac8b0',x,y:y+FYO(),w:130,h:130,a:0,t:0,T:.6});bGo(b,.25+i*.22,()=>{const q=Math.atan2(G.py-y,G.px-x);bLine(b,x,y,q,640,36,.65,1.05,bBar('soul',null,{w:70,h:95,lc:'#5affd8',sf:'dash'}))})}},
  ringfire(b){for(let k=0;k<3;k++)bGo(b,k*.6,()=>{const x=G.px,y=G.py;for(let i=0;i<7;i++){const a=i/7*TAU+k*.4;bCirc(b,x+Math.cos(a)*(105+k*25),y+Math.sin(a)*(105+k*25),50,.8,.95,bFx('soul',null,95,130,{sf:'fire'}))}})},
  dash4(b){b._dn=3;b.state='tele';b.tt=.55;const d=hyp(G.px-b.x,G.py-b.y)||1;b.cx=(G.px-b.x)/d;b.cy=(G.py-b.y)/d;G.eff.push({k:'line',x:b.x,y:b.y,dx:b.cx,dy:b.cy,t:.55,T:.55})}}};
const SIG={};for(const k in BSG){SIG[k]=Object.keys(BSG[k]);for(const p of SIG[k])BNEW[k+'_'+p]=BSG[k][p]}
{const p0=bossPick;bossPick=function(b,d){const id=bId(b),L=SIG[id];if(L&&R()<(b.rage?.68:.55)){const n=b.rage?4:2;let q=b._bag;if(!q||!q.length||(b.rage&&!b._br)){if(b.rage)b._br=1;q=b._bag=L.slice(0,n).sort(()=>R()-.5)}const s=id+'_'+q.pop();b._cb=b.rage&&R()<.4;return s}b._cb=0;return p0(b,d)}}
// 분노 뒤에는 가끔 숨 돌릴 틈 없이 이어진다 + 특수 탄 움직임
{const u0=updBoss;updBoss=function(dt){const b=G.boss,a0=b?b.at:0;u0(dt);const B=G.boss;if(B&&B.at>a0+.5){if(B._cb){B._cb=0;B.at=Math.min(B.at,1.15)}else B.at=Math.max(B.at,1.75)}
 if(B&&B._dn&&B.state==='chase'){B._dn--;if(B._dn>0){const d=hyp(G.px-B.x,G.py-B.y)||1;B.state='tele';B.tt=.4;B.cx=(G.px-B.x)/d;B.cy=(G.py-B.y)/d;G.eff.push({k:'line',x:B.x,y:B.y,dx:B.cx,dy:B.cy,t:.4,T:.4})}}
 for(const q of G.eb){if(q.hm>0){q.hm-=dt;const a=Math.atan2(G.py-q.y,G.px-q.x),v=hyp(q.vx,q.vy),c=Math.atan2(q.vy,q.vx),da=Math.atan2(Math.sin(a-c),Math.cos(a-c)),n=c+clamp(da,-1.9*dt,1.9*dt);q.vx=Math.cos(n)*v;q.vy=Math.sin(n)*v}else if(q.bm&&(q.age||0)>1.15&&!q.bk){const t=q.b,a=Math.atan2(t.y-q.y,t.x-q.x);q.vx+=Math.cos(a)*620*dt;q.vy+=Math.sin(a)*620*dt;if((q.age||0)>2)q.bk=1}}}}
{const h0=hit;hit=function(e,d,el,dot,kb){return h0(e,e&&e.boss&&e.gd>0?d*.25:d,el,dot,kb)}}
{const r0=startRun0;startRun0=function(s,h,o){r0(s,h,o);G.bt=[]}}

/* ================= v10: 계정별 저장 ================= */
// 계정마다 저장 칸이 따로 있다. 비밀번호 원문은 어디에도 저장하지 않는다(소금 친 해시만).
const ACC=(()=>{try{const a=JSON.parse(localStorage.getItem('yahwa_acc'));if(a&&a.list&&a.list.length)return a}catch(e){}return{cur:'guest',list:[{id:'guest',n:'기본 계정'}]}})();
const accSave=()=>{try{localStorage.setItem('yahwa_acc',JSON.stringify(ACC))}catch(e){}};
const accCur=()=>ACC.list.find(a=>a.id===ACC.cur)||ACC.list[0];
const saveKey=id=>(id||accCur().id)==='guest'?'yahwa1':'yahwa1_'+(id||accCur().id);
async function pinHash(p,salt){const d=new TextEncoder().encode(salt+'|'+p);if(crypto.subtle){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:120000},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}let h=5381;for(const x of d)h=(h*33^x)>>>0;return'x'+h}
const rid=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,10);
// ---------- 온라인 저장 (아티팩트에서 로그인했을 때만) ----------
const CLD={db:null,uid:null,st:'off',at:0,t:null,busy:0,again:0};
const cldCol=()=>CLD.db.collection('data/users/'+CLD.uid);
async function cldInit(){try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id||!/^[\w-]+$/.test(id))return;CLD.db=db;CLD.uid=id;CLD.st='on';await cldPull()}catch(e){CLD.st='err'}accUi()}
// 마지막으로 맞춘 시각을 계정마다 기억한다 → 어느 쪽이 바뀌었는지 안다. 빈 기록은 절대 온라인 기록을 덮지 않는다
const synR=()=>{try{return JSON.parse(localStorage.getItem('yahwa_syn'))||{}}catch(e){return{}}},synW=(id,t)=>{const o=synR();o[id]=t;try{localStorage.setItem('yahwa_syn',JSON.stringify(o))}catch(e){}};
const prog=m=>m&&m.st?(m.st.time||0)+(m.st.runs||0)*10+(m.st.kills||0)*.01:0;
const metaTxt=m=>`정화 ${Object.keys(m.clr||{}).length}막 · 금화 ${(m.gold||0).toLocaleString()} · 플레이 ${Math.floor((m.st.time||0)/60)}분<br><span class="mute">${m.ts?new Date(m.ts).toLocaleString('ko-KR'):''}</span>`;
function cldTake(aid,str,ts){localStorage.setItem(saveKey(aid),str);synW(aid,ts);if(aid===accCur().id){META=loadM();metaInit();if($('hub').classList.contains('on'))hubTab(HT)}}
async function cldPull(){const r=await cldCol().get(),docs=(r&&r.docs)||[];let ask=null;for(const d of docs){const v=typeof d.data==='function'?d.data():d.data||d,id=String(d.id||'');if(!v||!id.startsWith('save_')||typeof v.s!=='string')continue;const aid=id.slice(5);if(!/^[a-z0-9]{1,16}$/.test(aid))continue;let m;try{m=JSON.parse(v.s)}catch(e){continue}if(!m||m.v!==1)continue;
  if(!ACC.list.some(x=>x.id===aid)){const a={id:aid,n:String(v.n||'계정').slice(0,14)};if(v.h&&v.z){a.h=String(v.h);a.z=String(v.z)}ACC.list.push(a);accSave()}
  let l=null;try{l=JSON.parse(localStorage.getItem(saveKey(aid)))}catch(e){}const syn=synR()[aid]||0,ts=m.ts||0;if(l&&ts===syn)continue;const dirty=l&&prog(l)>0&&(l.ts||0)>syn;
  if(!dirty)cldTake(aid,v.s,ts);else if(aid===accCur().id)ask={aid,s:v.s,ts,m,l};else if(prog(m)>=prog(l))cldTake(aid,v.s,ts)}
 const fin=()=>{CLD.ready=1;CLD.at=Date.now();cldPush(1);accUi()};if(!ask)return fin();if(G&&!G.over)return void(CLD.st='wait');
 modal('어느 기록을 쓸까요?',`<p>온라인 기록과 이 기기의 기록이 다릅니다.</p><div class="accs"><div class="card"><b>온라인</b><br>${metaTxt(ask.m)}</div><div class="card"><b>이 기기</b><br>${metaTxt(ask.l)}</div></div>`,[['온라인 기록',()=>{try{localStorage.setItem(saveKey(ask.aid)+'_old',JSON.stringify(ask.l))}catch(e){}cldTake(ask.aid,ask.s,ask.ts);closeM();fin();toast('온라인 기록을 불러왔다')},'red'],['이 기기 기록',()=>{closeM();fin()}]])}
const CDQ=new Set();
function cldPush(now){if(!CLD.db||!CLD.ready)return;CDQ.add(accCur().id);if(CLD.t&&!now)return;clearTimeout(CLD.t);CLD.t=setTimeout(cldFlush,now?200:4000)}
async function cldFlush(){CLD.t=null;if(CLD.busy){CLD.t=setTimeout(cldFlush,800);return}CLD.busy=1;try{for(const id of[...CDQ]){CDQ.delete(id);const a=ACC.list.find(x=>x.id===id),s=localStorage.getItem(saveKey(id));if(!a||!s)continue;const m=JSON.parse(s);if(!prog(m)&&id==='guest')continue;const ts=m.ts||0,o={n:a.n,ts,s};if(a.h){o.h=a.h;o.z=a.z}try{await cldCol().doc('save_'+id).set(o);synW(id,ts)}catch(e){CDQ.add(id);throw e}}CLD.st='on';CLD.at=Date.now()}catch(e){CLD.st='err'}CLD.busy=0;accUi()}
addEventListener('visibilitychange',()=>{if(document.hidden&&CLD.db)cldPush(1)});
// ---------- 계정 화면 ----------
const cldTxt=()=>CLD.st==='on'?`온라인 저장 켜짐 · ${new Date(CLD.at).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}`:CLD.st==='wait'?'온라인 기록 확인 대기':CLD.st==='err'?'온라인 저장 실패 · 이 기기에는 저장됨':'이 기기에 저장 중';
function accUi(){const c=$('accChip');if(c)c.textContent=accCur().n;const s=$('accSt');if(s){s.textContent=cldTxt();s.className='mute '+(CLD.st==='on'?'ok':CLD.st==='wait'?'온라인 기록 확인 대기':CLD.st==='err'?'bad':'')}}
function accHtml(){return`<div class="card acc" style="margin-top:10px"><b>계정</b> <span id="accSt" class="mute">${cldTxt()}</span><div class="accs">${ACC.list.map(a=>{let m=null;try{m=a.id===accCur().id?META:JSON.parse(localStorage.getItem(saveKey(a.id)))}catch(e){}const n=m&&m.clr?Object.keys(m.clr).length:0;return`<button data-acc="${esc(a.id)}" class="${a.id===accCur().id?'on':''}"><b>${esc(a.n)}${a.h?' <i>잠금</i>':''}</b><span>${m?`정화 ${n}막 · 금화 ${(m.gold||0).toLocaleString()}`:'새 기록'}</span></button>`}).join('')}<button data-accnew="1" class="new"><b>＋ 새 계정</b><span>기록을 따로 저장</span></button></div><div class="row" style="margin-top:8px"><button data-accren="1">이름 변경</button><button data-accpin="1">${accCur().h?'비밀번호 변경·해제':'비밀번호 설정'}</button>${accCur().id!=='guest'?'<button data-accdel="1">계정 삭제</button>':''}</div>${CLD.db?'':'<p class="mute" style="margin:8px 0 0">다른 기기로 옮기기: 아래 「파일로 저장」 → 새 기기에서 「불러오기」</p>'}</div>`}
function accForm(t,fields,btn,ok){modal(t,fields.map(f=>`<label class="af"><span>${f[1]}</span><input id="${f[0]}" type="${f[2]||'text'}" maxlength="${f[3]||14}" autocomplete="off" value="${esc(f[4]||'')}"></label>`).join('')+'<p id="afE" class="by" style="min-height:1.4em"></p>',[[btn,async()=>{const v={};fields.forEach(f=>v[f[0]]=$(f[0]).value.trim());const e=await ok(v);if(e)$('afE').textContent=e},'red'],['취소',closeM]]);setTimeout(()=>{const i=$(fields[0][0]);i&&i.focus()},60)}
function accGo(id){saveM();ACC.cur=id;accSave();META=loadM();metaInit();saveM();closeM();accUi();hubTab('lobby');toast(accCur().n+' 계정으로 접속')}
function accBind(){const q=s=>$('hpane').querySelector(s);$('hpane').querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{const a=ACC.list.find(x=>x.id===b.dataset.acc);if(!a||a.id===accCur().id)return;if(a.h)accForm(a.n,[['afP','비밀번호','password',24]],'접속',async v=>{if(await pinHash(v.afP,a.z)!==a.h)return'비밀번호가 다르다';accGo(a.id)});else accGo(a.id)});
 q('[data-accnew]').onclick=()=>{if(ACC.list.length>=8)return toast('계정은 8개까지');accForm('새 계정',[['afN','이름'],['afP','비밀번호 (선택)','password',24]],'만들기',async v=>{if(!v.afN)return'이름을 입력';if(ACC.list.some(a=>a.n===v.afN))return'이미 있는 이름';if(v.afP&&v.afP.length<4)return'비밀번호는 4자 이상';const a={id:rid(),n:v.afN};if(v.afP){a.z=rid();a.h=await pinHash(v.afP,a.z)}ACC.list.push(a);accGo(a.id)})};
 q('[data-accren]').onclick=()=>accForm('이름 변경',[['afN','이름','text',14,accCur().n]],'변경',v=>{if(!v.afN)return'이름을 입력';if(ACC.list.some(a=>a.n===v.afN&&a.id!==accCur().id))return'이미 있는 이름';accCur().n=v.afN;accSave();cldPush(1);closeM();accUi();hubTab('opt')});
 q('[data-accpin]').onclick=()=>{const a=accCur(),F=[];if(a.h)F.push(['afO','지금 비밀번호','password',24]);F.push(['afP','새 비밀번호'+(a.h?' (비우면 해제)':''),'password',24]);accForm('비밀번호',F,'저장',async v=>{if(a.h&&await pinHash(v.afO,a.z)!==a.h)return'지금 비밀번호가 다르다';if(!v.afP&&!a.h)return'비밀번호를 입력';if(v.afP&&v.afP.length<4)return'4자 이상';if(v.afP){a.z=rid();a.h=await pinHash(v.afP,a.z)}else{delete a.h;delete a.z}accSave();cldPush(1);closeM();hubTab('opt');toast('저장 완료')})};
 const d=q('[data-accdel]');if(d)d.onclick=()=>modal('계정 삭제',`<p>「${esc(accCur().n)}」의 기록이 모두 사라집니다. 되돌릴 수 없어요.</p>`,[['삭제',async()=>{const a=accCur();ACC.list=ACC.list.filter(x=>x!==a);localStorage.removeItem(saveKey(a.id));localStorage.removeItem(saveKey(a.id)+'_run');if(CLD.db)cldCol().doc('save_'+a.id).delete().catch(()=>{});ACC.cur='guest';if(!ACC.list.length)ACC.list=[{id:'guest',n:'기본 계정'}];else if(!ACC.list.some(x=>x.id==='guest'))ACC.cur=ACC.list[0].id;accSave();META=loadM();metaInit();closeM();accUi();hubTab('lobby')},'red'],['취소',closeM]])}

/* ================= v10.1: 전투 자동 저장 · 이어하기 ================= */
const runKey=()=>saveKey()+'_run';
const runClr=()=>{try{localStorage.removeItem(runKey())}catch(e){}};
function runRead(){try{const r=JSON.parse(localStorage.getItem(runKey()));return r&&r.v===1&&ST.some(s=>s.id===r.st)&&HU[r.hk]&&META.hu[r.hk].have?r:null}catch(e){return null}}
const RKEYS=['t','kills','kw','gold','lv','xp','xpn','hp','ult','combo','maxCombo','reacts','heal','rev','stones','loot','bag','eqN','eqD','rerolls','skips','bans','evT','prT','lastBossMin','bossDone','ultN','lastHurt','bossT0','pendLv','souls','heat','wrun','hitBy'];
function runSave(){if(!G||G.over||G.tut||!G.zn||!(G.t>3)||G.hp<=0||G._acc!==accCur().id)return;const o={v:1,at:Date.now(),st:G.st.id,hk:G.hk,d:G.diff,arc:G.arc,ch:G.chalId,g:{},w:G.wpn.map(w=>[w.k,w.lv,w.evo?1:0]),p:G.pas,u:[G.us.q.lv,G.us.e.lv],b:[...G.banish],el:G.eliteT,md:G.misDone,dl:G.dlog};for(const k of RKEYS)if(G[k]!==undefined)o.g[k]=G[k];if(G.boss&&!G.boss.dead){o.bh=G.boss.hp/G.boss.mhp;if(G.st.endless)o.g.lastBossMin=Math.max(-1,G.lastBossMin-1)}else if(G.bpre&&!G.bossDone&&G.st.endless&&G.preT>G.t)o.g.lastBossMin=G.lastBossMin-1;try{localStorage.setItem(runKey(),JSON.stringify(o))}catch(e){}}
function runResume(){const r=runRead();if(!r)return runUi();const i=ST.findIndex(s=>s.id===r.st);startRun(i,r.hk,{diff:r.d,arc:r.arc,chal:r.ch,resume:1,cb:()=>{const g=G;for(const k in r.g)if(RKEYS.includes(k))g[k]=r.g[k];g.wpn=[];for(const[k,l,e]of r.w)if(WP[k]&&(KH[k]||{}).h===r.hk){addWeapon(k);const w=g.wpn[g.wpn.length-1];w.lv=clamp(l|0,1,8);w.evo=e?1:0}if(!g.wpn.length)addWeapon(HU[r.hk].w);
  g.pas={};for(const k in r.p||{})if(PS[k])g.pas[k]=clamp(r.p[k]|0,1,5);pasApply();g.hp=clamp(r.g.hp||P.maxhp,1,P.maxhp);if(r.u){g.us.q.lv=clamp(r.u[0]|0,1,5);g.us.e.lv=clamp(r.u[1]|0,1,5)}g.banish=new Set(r.b||[]);g.eliteT=(r.el||[]).filter(x=>x>r.g.t);if(r.md&&r.md.length===g.mis.length)g.misDone=r.md;g.dlog=r.dl||{};g.mst=[0,1,2].map(b=>mast(r.hk,b));g._bh=r.bh;g.inv=3;hudSlots();misHud();msg('이어서 싸운다',1.8);
  if(g.bossDone&&!g.st.endless)g.dq.push({t:1.5,f:()=>{if(!G.over)endRun(true)}});else if(g.pendLv>0)levelUp()}})}
{const s0=startRun0;startRun0=function(s,h,o){if(!(o&&o.resume))runClr();s0(s,h,o);G._acc=accCur().id}}
{const e0=endRun;endRun=function(c){if(G&&!G.over&&!G.tut)runClr();e0(c)}}
{const b0=spawnBoss;spawnBoss=function(m){b0(m);if(G._bh&&G.boss){G.boss.hp=G.boss.mhp*clamp(G._bh,.02,1);G._bh=0}}}
setInterval(runSave,2000);addEventListener('pagehide',runSave);addEventListener('beforeunload',runSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)runSave()});
// 타이틀에 「이어하기」
function runUi(){let b=$('tCont');const r=(!G||G.over)&&runRead();if(!r){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='tCont';b.className='red';$('tStart').parentNode.insertBefore(b,$('tStart'));b.onclick=()=>{sfx('click');runResume()}}const s=ST.find(x=>x.id===r.st);b.innerHTML=`이어하기 <small>${HU[r.hk].n} · ${s.endless?'끝없는 밤':(s.act||1)+'막'} · ${fmt(r.g.t)}</small>`}
{const w0=show;show=function(i,o){w0(i,o);if(i==='title')runUi()};const a0=accUi;accUi=function(){a0();runUi()}}

/* ================= v10.2: 말풍선 · 오의 준비 알림 ================= */
// say(외침, 효과 설명, 보스, 초): 말하는 사람 입 앞에 말풍선. 큰 화면 글씨는 오의가 찼을 때만 쓴다
function say(t,sub,b,d){if(!G)return;const L=G.say||(G.say=[]);const old=L.findIndex(q=>q.b===(b||null));const q={t,sub:sub||'',b:b||null,a:0,d:d||2.6};if(old>=0){const o=L[old];if(!b&&o.a<1.1&&o.d-o.a>.6){(G.sayQ=G.sayQ||[]).push(q);return}L.splice(old,1)}L.push(q)}
function sayUpd(dt){if(G.say){for(const q of G.say)if(!q.v)q.a+=dt;G.say=G.say.filter(q=>q.a<q.d&&!(q.b&&q.b.dead))}if(G.sayQ&&G.sayQ.length&&!(G.say||[]).some(q=>!q.b&&q.a<1.3)){const q=G.sayQ.shift();G.say=(G.say||[]).filter(o=>o.b);G.say.push(q)}}
// 붓 자국: 점을 이어 굵기가 변하는 먹선을 긋는다
function inkLine(x,pts,w,seed){let s=seed;const rn=()=>(s=(s*16807)%2147483647)/2147483647;let acc=0;const ph=rn()*9;for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),n=Math.max(1,L/(w*.22));for(let k=0;k<n;k++){const u=k/n;acc+=L/n;const wv=w*(.62+.34*Math.sin(acc/(w*11)+ph)+.2*Math.sin(acc/(w*3.7)+ph*2)),X=a+(c-a)*u+(rn()-.5)*w*.22,Y=b+(d-b)*u+(rn()-.5)*w*.22;x.globalAlpha=rn()<.07?.35:.95;x.beginPath();x.ellipse(X,Y,Math.max(.5,wv*.62),Math.max(.4,wv*.46),Math.atan2(d-b,c-a),0,7);x.fill()}}x.globalAlpha=1}
// 말풍선 한 장 (한지 + 먹붓 테두리). 한 번만 그려 두고 쓴다
const SF1='"Song Myung","Noto Serif KR",serif',SF2='"Noto Sans KR",sans-serif';
// 너비를 넘으면 낱말에서 줄을 바꾼다
function sayWrap(m,t,mw){if(!t)return[];const L=[];let l='';for(const w of String(t).split(' ')){const n=l?l+' '+w:w;if(l&&m.measureText(n).width>mw){L.push(l);l=w}else l=n}L.push(l);if(L.length===2){const W=t.split(' ');let bi=1,bv=1e9;for(let i=1;i<W.length;i++){const v=Math.max(m.measureText(W.slice(0,i).join(' ')).width,m.measureText(W.slice(i).join(' ')).width);if(v<bv){bv=v;bi=i}}return[W.slice(0,bi).join(' '),W.slice(bi).join(' ')]}return L}
// 단위는 모니터 실제 화소. z = 1칸이 몇 화소인지
function sayMake(q,dir,f1,f2,z,mw){const m=mk(4,4).getContext('2d'),F1=`400 ${f1}px ${SF1}`,F2=`700 ${f2}px ${SF2}`;
 if(document.fonts&&!q.fl)try{q.fl=1;const w=[[F1,q.t],[F2,q.sub]].filter(v=>v[1]&&!document.fonts.check(...v));if(w.length)Promise.all(w.map(v=>document.fonts.load(...v))).then(()=>{q.im=null},()=>{})}catch(e){}
 m.font=F1;const T1=sayWrap(m,q.t,mw),w1=Math.max(...T1.map(t=>m.measureText(t).width));m.font=F2;const T2=sayWrap(m,q.sub,mw),w2=T2.length?Math.max(...T2.map(t=>m.measureText(t).width)):0,h1=f1*1.25,h2=f2*1.42,W=Math.round(Math.max(w1,w2)+36*z),h=Math.round(h1*T1.length+(T2.length?h2*T2.length+2*z:0)+18*z),p=Math.round(16*z),tl=18*z,c=mk(Math.ceil(W+p*2),Math.ceil(h+p+tl+6*z)),x=c.getContext('2d');
 let sd=7;for(const ch of q.t)sd=(sd*31+ch.charCodeAt(0))%99991+3;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,cxn=p+W/2,cyn=p+h/2,P=[],N=56,tipA=dir>0?Math.PI*.80:Math.PI*.20,tip=[dir>0?p+4*z:p+W-4*z,p+h+tl];
 for(let i=0;i<=N;i++){const a=tipA+.13+(Math.PI*2-.26)*i/N,ca=Math.cos(a),sa=Math.sin(a),e=.42,wb=1+(i&&i<N?(rn()-.5)*.028:0);P.push([cxn+Math.sign(ca)*Math.pow(Math.abs(ca),e)*W/2*wb,cyn+Math.sign(sa)*Math.pow(Math.abs(sa),e)*h/2*wb])}
 const poly=()=>{x.beginPath();x.moveTo(tip[0],tip[1]);for(const v of P)x.lineTo(v[0],v[1]);x.closePath()},B=!!q.b;
 // 먹 번짐 그림자
 x.save();x.shadowColor=B?'rgba(120,10,10,.75)':'rgba(10,6,8,.7)';x.shadowBlur=9*z;poly();x.fillStyle=B?'#1b0a0c':'#e9dcbd';x.fill();x.restore();
 x.save();poly();x.clip();const g=x.createRadialGradient(cxn,cyn,h*.2,cxn,cyn,W*.62);if(B){g.addColorStop(0,'#2c1012');g.addColorStop(1,'#120608')}else{g.addColorStop(0,'#f1e7cd');g.addColorStop(1,'#d5c199')}x.fillStyle=g;x.fillRect(0,0,W+p*2,h+p+tl);
 // 한지 결과 얼룩
 for(let i=0;i<70;i++){x.globalAlpha=.05+rn()*.1;x.strokeStyle=B?'#7a3230':'#8a6f45';x.lineWidth=.5*z;const a=p+rn()*W,b=p+rn()*h;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+8*z*(rn()-.5),b+6*z*(rn()-.5),a+22*z*(rn()-.5),b+7*z*(rn()-.5));x.stroke()}
 for(let i=0;i<5;i++){const a=p+rn()*W,b=p+(rn()<.5?0:h),r=h*(.25+rn()*.35),k=x.createRadialGradient(a,b,0,a,b,r);k.addColorStop(0,B?'rgba(150,24,20,.35)':'rgba(60,42,30,.22)');k.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=1;x.fillStyle=k;x.fillRect(a-r,b-r,r*2,r*2)}x.restore();
 x.fillStyle=B?'#b3241c':'#15100f';inkLine(x,[tip,...P,tip],3*z,sd+5);
 for(let i=0;i<7;i++){const v=P[Math.floor(rn()*P.length)];x.globalAlpha=.75;x.beginPath();x.arc(v[0]+(rn()-.5)*16*z,v[1]+(rn()-.5)*14*z,(.5+rn()*1.1)*z,0,7);x.fill()}x.globalAlpha=1;
 x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const tx=Math.round(cxn);let ty=p+9*z+h1/2;x.font=F1;x.fillStyle=x.strokeStyle=B?'#ffece0':'#140b09';x.lineWidth=f1*.032;for(const t of T1){x.strokeText(t,tx,Math.round(ty));x.fillText(t,tx,Math.round(ty));ty+=h1}
 if(T2.length){ty+=2*z-h1/2+h2/2;x.font=F2;x.fillStyle=B?'#ffb9a4':'#8c1a12';for(const t of T2){x.fillText(t,tx,Math.round(ty));ty+=h2}}
 return q.im={c,w:c.width,h:c.height,tx:Math.round(tip[0]),ty:Math.round(tip[1]),W,dir,z}}
// 말풍선 전용 판: 게임 그림판은 느려지면 해상도를 낮추므로 글씨는 따로, 모니터 실제 화소로 그린다
const SCV=document.createElement('canvas'),SCX=SCV.getContext('2d');SCV.id='sayCv';cv.after(SCV);let sayDirty=0,sayT=0;
function sayFit(){const b=cv.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),w=Math.round(b.width*d),h=Math.round(b.height*d);if(w&&h&&(SCV.width!==w||SCV.height!==h)){SCV.width=w;SCV.height=h}SCV._d=d;SCV._w=b.width;SCV._h=b.height}
function sayDraw(){if(sayDirty){SCX.setTransform(1,0,0,1,0,0);SCX.clearRect(0,0,SCV.width,SCV.height);sayDirty=0}if(!G.say||!G.say.length)return;const nw=performance.now(),rd=Math.min(.1,(nw-(sayDraw.t||nw))/1000);sayDraw.t=nw;if(!G.paused)for(const q of G.say)if(q.v)q.a+=rd;
 if(!SCV.width||nw-sayT>400){sayT=nw;sayFit()}const d=SCV._d,rw=SCV._w,rh=SCV._h,k=clamp(Math.min(rw,rh)/720,.8,1.25),z=d*k,mob=rw<700||rh<520,cz=Math.max(1,G.camZ||1);if(!rw)return;sayDirty=1;
 for(const q of G.say){const b=q.b,f1=Math.round(Math.max(b?18:17,(b?25:22)*k)*d),f2=Math.round(Math.max(13,15.5*k)*d),mw=Math.min(rw*.5,400*k)*d,pop=q.a<.16?.55+.45*eo(q.a/.16)+.1*Math.sin(q.a/.16*Math.PI):1,al=Math.min(1,(q.d-q.a)/.25);
  const H=b?(BHT[bId(b)]||330)*(innerHeight<520?.86:1):0,gy=b?b.y:G.py,X=b?b.x:G.px,off=b?H*.09:15,my=b?b.y+b.r*.9-H*.84-(b.dz||0):G.py+HFOOT()-G.py-98;
  // 게임 그림판의 입 위치를 이 판의 화소 위치로 옮긴다
  cx.save();up(gy);const M=cx.getTransform(),at=dx=>{const v=M.transformPoint(new DOMPoint(X+dx,my));return[v.x/cv.width*SCV.width,v.y/cv.height*SCV.height]};cx.restore();
  let im=q.im;if(!im||im.z!==z){let dir=im?im.dir:q.dir||(b?(G.px>b.x?1:-1):((G.face||1)<0?-1:1));im=sayMake(q,dir,f1,f2,z,mw);if(!q.dir){const L=at(dir*off)[0];if(dir>0?L+im.W+14*z>SCV.width:L-im.W-14*z<0)im=sayMake(q,-dir,f1,f2,z,mw);q.dir=im.dir}}
  let[px,py]=at(im.dir*off);const mn=(b?(mob?100:176):(mob?44:60))*d,ov=mn-(py-im.ty);if(ov>0){py+=ov;if(b)px+=im.dir*(at(H*.1)[0]-at(0)[0])}
  // 옆으로 넘치면 화면 안으로 당긴다
  const l=px-im.tx,e=4*d;if(l<e)px+=e-l;else if(l+im.w>SCV.width-e)px-=l+im.w-SCV.width+e;
  SCX.globalAlpha=al;if(pop===1){SCX.setTransform(1,0,0,1,0,0);SCX.drawImage(im.c,Math.round(px)-im.tx,Math.round(py)-im.ty)}else{SCX.setTransform(pop,0,0,pop,px,py);SCX.drawImage(im.c,-im.tx,-im.ty)}}SCX.globalAlpha=1}
{const s0=startRun0;startRun0=function(s,h,o){sayDirty=0;SCX.setTransform(1,0,0,1,0,0);SCX.clearRect(0,0,SCV.width,SCV.height);s0(s,h,o)}}
// 먹 붓질 한 획 (오의 알림·진행 알림 바탕)
function inkBand(w,h,seed,col){const c=mk(w,h),x=c.getContext('2d');let s=seed;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<h*1.5;i++){const y=h*(.12+.76*rn()),e=Math.abs(y/h-.5)*2,a=w*(.02+.13*rn()+e*e*.1),b=w*(.98-.17*rn()-e*e*.12),k=x.createLinearGradient(a,0,b,0),al=.2+.3*rn();k.addColorStop(0,`rgba(10,6,9,${al})`);k.addColorStop(.75,`rgba(10,6,9,${al})`);k.addColorStop(1,'rgba(10,6,9,0)');x.strokeStyle=k;x.lineWidth=1+rn()*h*.045;x.lineCap='round';x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(w/2,y-h*.05,b,y+h*.03*(rn()-.5));x.stroke()}
 if(col){x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,col);g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,col);x.globalAlpha=.6;x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';x.fillStyle=col}else x.fillStyle='#0a0609';
 for(let i=0;i<26;i++){x.globalAlpha=.3+.5*rn();x.beginPath();x.arc(w*rn(),h*(rn()<.5?.02+.13*rn():.85+.13*rn()),1+rn()*h*.014,0,7);x.fill()}return c.toDataURL()}
$('hMsg').style.backgroundImage=`url(${inkBand(420,70,77)})`;
// 음성 대사도 검사 입 앞 말풍선으로. 녹음 길이만큼 떠 있는다 (v: 배속과 상관없이 실제 시간으로 센다)
bark=function(kind,force){if(!G||(!force&&G.barkT>G.t))return;const h=HU[G.hk],o=(G.say||[]).find(q=>!q.b);if(o&&!o.v&&o.a<1.4&&!force)return;G.barkT=G.t+7;const L=pick(h.bk&&h.bk[kind]?[...BARK[kind],...h.bk[kind],...h.bk[kind]]:BARK[kind]),x=VIX[G.hk+'|'+L[0]],d=clamp((x&&META.opt.voice?x[0][2]:0)+.7,2.4,4.5),Q=G.sayQ||[],qi=kind==='evo'?Q.findIndex(q=>/^최종기/.test(q.sub)):-1,sub=qi>=0?Q.splice(qi,1)[0].sub:kind==='evo'&&o&&o.a<.15&&/^최종기/.test(o.sub)?o.sub:'';G.say=(G.say||[]).filter(q=>q.b);G.say.push({t:L[1],sub,b:null,a:0,d:sub?Math.max(3,d):d,v:1});vox(G.hk,'skill');sayV(L[0],G.hk)};
{const e0=ebTop;ebTop=function(){e0();sayDraw()}}
// 오의가 다 찼을 때 한 번만 크게 알린다 (자동으로 쓰는 중이면 알리지 않는다)
function ultReady(dt){const f=G.ult>=ultNeed();if(!f){G._ur=0;ultHide();return}if(G._ur||G.tut||isAuto('u'))return;G._ur=1;let e=$('ultR');if(!e){e=document.createElement('div');e.id='ultR';$('game').append(e)}const h=HU[G.hk],tc=matchMedia('(pointer:coarse)').matches;e.style.setProperty('--uc',h.col);const bk=ultReady.c||(ultReady.c={});e.style.setProperty('--ub',`url(${bk[G.hk]||(bk[G.hk]=inkBand(1100,330,G.hk.length*131+G.hk.charCodeAt(0),h.col))})`);e.innerHTML=`<small>오의 준비 완료</small><b>${esc(h.ult[1])}</b><span>${tc?'오의 버튼을 누르세요':`<kbd>${kl(META.keys.ult)}</kbd> 를 누르세요`}</span>`;e.className='';void e.offsetWidth;e.className='on';sfx('evo');clearTimeout(ultReady.t);ultReady.t=setTimeout(ultHide,2300)}
function ultHide(){const e=$('ultR');if(e&&e.className)e.className=''}
{const u0=y8Upd;y8Upd=function(dt){u0(dt);sayUpd(dt);ultReady(dt)}}
{const s0=startRun0;startRun0=function(s,h,o){ultHide();s0(s,h,o)}}
{const e0=endRun;endRun=function(c){ultHide();e0(c)}}

/* ================= v10.3: 자동 공격 대상 고르기 · 기술 칸 번쩍임 ================= */
// near: 가까운 적 우선, strong: 강한 적 우선 (칠야귀 > 정예 > 체력 많은 순, 같으면 가까운 순)
function TGT(){return META.opt.tgt||'near'}
const tgtW=e=>e.boss?1e12:e.elite?1e9+e.mhp:e.mhp;
function tgtCmp(a,b,x,y){if(TGT()==='strong'){const d=tgtW(b)-tgtW(a);if(Math.abs(d)>1)return d}return hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y)}
function tgtN(x,y,r){if(TGT()!=='strong')return nearest(x,y,r);let b=null;for(const e of near(x,y,r)){if(e.dead||hyp(e.x-x,e.y-y)>r)continue;if(!b||tgtCmp(e,b,x,y)<0)b=e}return b}
function tgtOf(L){let b=null;for(const e of L)if(!e.dead&&(!b||tgtCmp(e,b,G.px,G.py)<0))b=e;return b}
// 쫓아가는 탄: 한 번 정한 상대를 끝까지 쫓고, 이미 맞힌 적은 건너뛴다
function tgtHome(p){if(TGT()!=='strong')return nearest(p.x,p.y,500);if(p.tg&&!p.tg.dead&&!p.hit.has(p.tg))return p.tg;let b=null;for(const e of near(p.x,p.y,500))if(!e.dead&&!p.hit.has(e)&&(!b||tgtCmp(e,b,p.x,p.y)<0))b=e;return p.tg=b}
// 짧은 기술은 닿는 적 가운데서 고른다 (멀리 있는 강한 적을 향해 헛치지 않게)
const RCH={kaede0a:150,akane0a:175,tsubaki0a:180,kage2b:165,yuki2a:250,akane1b:290,ren0a:350};
function slotHit(k){const i=G.wpn.findIndex(w=>w.k===k),b=i>=0&&document.querySelector(`[data-sk="${i}"]`);if(b&&b.animate)b.animate([{transform:'translateY(-7px) scale(1.14)',filter:'brightness(2.1)'},{transform:'none',filter:'none'}],{duration:340,easing:'ease-out'})}
function tgtHud(){const b=$('bTgt');if(!b)return;b.style.display=META.opt.manual?'none':'';b.innerHTML=`${TGT()==='strong'?'강한 적':'가까운 적'} 우선<kbd>${kl(META.keys.tgt)}</kbd>`}
function toggleTgt(){META.opt.tgt=TGT()==='strong'?'near':'strong';saveM();tgtHud();toast(TGT()==='strong'?'강한 적부터 공격':'가까운 적부터 공격');sfx('click')}
{const h0=hudSlots;hudSlots=function(){h0();tgtHud()}}
$('bTgt').onclick=toggleTgt;

/* ================= v10.4: 의상 상점 · 새 펫 그림 · 고난도 금화 ================= */
const I3C={"akane1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[25,5,226,249],[62,58,227,223],[36,64,227,245],[37,58,227,250],[37,66,227,246],[60,70,227,244],[28,3,187,244],[30,55,227,231],[4,37,227,249],[4,33,227,244],[4,46,227,241],[4,56,227,239],[32,9,226,225],[27,4,226,227],[35,43,215,246],[33,43,213,248],[1,83,227,252],[7,24,227,252],[28,23,208,248],[25,3,187,244],[46,45,206,252],[37,43,201,246],[9,43,227,251],[22,9,189,204],[54,8,211,243],[59,8,199,252],[23,6,150,252],[1,75,189,242],[36,135,227,243],[1,98,225,245],[1,47,211,248],[1,61,206,252],[36,56,186,245],[35,102,210,252],[18,80,227,244],[2,85,194,252],[52,32,218,245],[44,47,207,246],[4,47,210,249],[35,48,214,246],[1,71,218,244],[42,3,205,250],[86,5,219,252],[50,5,193,246],[49,5,186,252],[39,5,186,248],[33,4,188,249],[1,41,177,253],[56,6,207,252],[42,6,227,253],[17,8,191,248],[49,66,227,246],[4,27,227,249],[61,5,227,246],[1,32,178,243],[15,4,227,235],[4,29,185,245],[1,2,198,244],[37,8,190,223],[1,42,211,248],[13,47,206,247],[23,48,215,245],[20,48,207,241],[30,24,223,241],[23,67,227,240],[22,83,227,239],[43,0,180,250],[41,6,178,251],[39,6,179,245],[36,6,222,253],[27,24,155,243],[21,19,161,243]]},"akane2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[27,5,227,250],[62,57,227,224],[36,47,227,245],[37,41,227,250],[37,51,227,246],[60,62,227,244],[39,7,185,247],[73,7,227,234],[41,7,227,247],[35,5,227,240],[25,7,227,237],[78,7,227,240],[31,9,226,226],[27,6,226,229],[47,0,215,246],[50,31,226,248],[1,65,227,252],[7,2,227,254],[45,7,207,252],[45,9,185,250],[64,7,207,252],[64,7,202,246],[17,41,227,251],[2,9,194,204],[53,8,227,243],[49,8,199,252],[23,8,182,254],[1,73,189,243],[36,111,227,243],[1,98,225,246],[1,47,210,248],[2,59,189,252],[5,21,181,245],[1,102,211,252],[22,61,227,243],[21,70,227,252],[54,28,220,242],[44,29,207,246],[4,31,210,249],[35,34,214,246],[1,55,218,245],[42,5,205,250],[46,5,219,252],[81,6,193,246],[79,8,186,252],[77,6,186,248],[46,5,186,249],[1,42,184,248],[56,6,209,252],[83,6,227,253],[13,6,149,253],[49,53,227,245],[4,17,227,251],[50,0,227,246],[1,32,187,244],[41,7,227,238],[4,30,184,246],[1,7,167,249],[37,0,191,206],[1,42,211,249],[14,35,206,247],[35,35,215,245],[21,35,207,241],[61,26,223,241],[24,67,227,240],[22,82,227,240],[78,7,185,250],[80,7,178,251],[75,7,183,245],[47,7,220,253],[26,25,158,243],[44,19,163,247]]},"genzo1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[42,74,226,244],[2,74,227,226],[50,70,170,239],[53,68,168,244],[71,66,174,248],[49,86,163,245],[43,50,201,247],[47,66,198,236],[38,53,212,249],[41,43,213,234],[35,55,217,222],[62,59,222,217],[42,72,218,227],[34,75,227,239],[48,52,217,241],[31,49,218,239],[36,69,227,249],[35,78,227,248],[38,55,201,251],[38,53,199,250],[47,8,150,252],[41,5,152,253],[63,28,208,252],[55,45,191,250],[63,55,212,239],[47,86,205,246],[45,90,206,253],[1,120,181,238],[54,107,193,246],[1,96,186,243],[2,83,158,247],[25,69,222,253],[34,54,206,254],[45,111,204,249],[30,94,227,245],[2,99,184,250],[46,84,209,251],[75,51,217,252],[41,53,226,244],[60,61,224,243],[1,47,170,244],[52,69,189,250],[28,64,226,234],[2,77,179,222],[58,4,217,253],[46,77,207,248],[40,80,161,249],[3,85,171,251],[66,60,196,252],[55,54,201,252],[52,43,199,253],[68,86,227,244],[32,36,226,250],[66,76,211,246],[10,83,173,254],[43,70,227,236],[70,66,159,254],[45,55,164,243],[40,4,184,198],[44,71,205,249],[29,56,181,241],[29,65,180,242],[32,59,182,241],[73,62,164,254],[33,68,197,242],[32,0,190,242],[86,49,171,250],[87,50,169,253],[87,51,169,245],[68,62,186,251],[65,74,148,243],[61,74,154,243]]},"genzo2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[23,76,227,245],[2,76,227,228],[39,72,170,241],[33,70,170,247],[44,66,176,248],[40,88,165,247],[35,46,203,242],[38,64,200,232],[35,50,212,246],[41,41,213,231],[35,59,217,222],[43,59,224,216],[36,74,219,229],[23,77,227,240],[48,54,217,243],[31,51,218,241],[40,71,227,250],[35,77,227,247],[40,56,204,248],[40,50,201,247],[47,6,155,250],[39,3,155,250],[61,27,207,252],[52,44,191,250],[60,55,212,238],[51,86,207,254],[48,90,206,252],[2,120,183,244],[55,105,194,245],[1,98,190,243],[1,83,176,247],[25,69,222,252],[32,56,206,245],[51,112,204,245],[21,97,227,246],[19,101,181,251],[50,84,209,252],[56,49,220,250],[42,54,227,244],[65,59,225,244],[1,47,195,245],[28,67,189,250],[28,66,226,236],[2,80,185,213],[51,6,218,245],[50,76,209,246],[43,79,162,249],[5,84,175,252],[28,60,199,252],[48,54,202,252],[50,41,197,251],[63,0,227,245],[34,32,227,246],[68,0,211,246],[12,83,176,243],[34,67,227,236],[54,72,188,244],[46,53,176,243],[49,2,184,208],[48,61,204,247],[31,56,187,239],[31,68,183,242],[33,59,186,239],[45,60,165,252],[31,68,197,242],[29,64,186,242],[65,48,170,248],[66,50,168,253],[66,49,169,245],[58,62,186,251],[46,73,165,243],[43,73,167,243]]},"haru1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[39,83,174,248],[52,91,166,229],[34,80,173,235],[39,77,174,238],[46,81,192,249],[46,91,173,236],[51,62,168,241],[60,72,169,233],[52,56,180,239],[48,54,182,236],[40,65,180,234],[62,71,158,239],[39,82,184,228],[37,80,183,235],[45,66,177,239],[41,67,180,239],[35,73,171,240],[24,69,210,246],[57,55,165,249],[49,51,171,244],[49,60,182,249],[53,62,183,248],[62,56,153,246],[49,74,167,250],[32,110,192,237],[28,109,188,239],[42,95,176,251],[39,137,183,253],[58,130,178,244],[50,104,186,243],[61,70,156,251],[55,70,159,252],[58,64,162,245],[44,122,198,249],[34,95,200,256],[35,101,180,256],[63,65,179,242],[62,67,178,242],[62,67,178,242],[62,67,179,243],[61,71,176,245],[51,92,189,250],[70,57,190,248],[71,57,181,248],[71,55,173,246],[71,55,173,246],[73,72,168,249],[30,78,178,251],[52,95,193,252],[76,83,173,250],[60,70,167,243],[60,70,166,243],[63,71,173,243],[64,2,178,242],[39,75,180,251],[70,64,177,236],[72,55,155,247],[73,54,155,247],[74,55,153,247],[73,55,168,247],[63,69,179,241],[64,69,178,241],[61,68,175,241],[62,70,169,239],[36,111,195,225],[31,102,192,229],[72,55,186,248],[72,55,172,248],[73,55,179,247],[75,55,155,247],[74,66,154,243],[75,65,156,247]]},"haru2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[35,73,173,246],[42,91,163,230],[37,74,166,234],[37,67,176,236],[50,76,189,250],[43,90,172,235],[42,62,171,242],[42,71,171,231],[34,56,177,239],[31,53,181,234],[32,62,180,232],[33,69,160,234],[37,76,176,225],[41,72,181,231],[36,66,188,238],[39,66,182,238],[36,71,171,239],[13,67,211,253],[32,51,167,242],[29,49,176,238],[25,60,181,247],[27,60,183,247],[28,60,153,246],[23,74,168,250],[37,105,200,232],[35,109,197,234],[29,91,174,247],[30,136,181,252],[53,110,180,245],[53,104,186,246],[27,70,156,249],[28,70,161,252],[33,62,163,245],[40,122,201,250],[23,85,201,246],[32,0,187,254],[40,67,179,240],[41,66,181,241],[44,68,182,241],[42,69,181,241],[50,77,182,244],[49,96,188,250],[67,55,188,246],[16,54,182,246],[17,54,172,246],[15,54,173,246],[19,73,168,249],[13,77,178,251],[42,88,193,252],[45,82,175,249],[38,71,167,239],[41,71,169,239],[38,71,175,239],[42,64,180,237],[33,76,209,253],[21,63,192,233],[21,54,160,246],[17,55,159,246],[16,55,158,246],[13,55,172,246],[39,2,181,239],[40,71,180,239],[40,71,179,239],[37,71,170,235],[39,111,199,227],[36,102,194,229],[18,55,197,247],[16,55,175,247],[17,54,188,247],[14,54,165,247],[23,67,162,243],[17,66,168,247]]},"kaede1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[41,89,227,245],[67,93,226,223],[48,85,167,235],[50,79,172,241],[67,83,173,250],[79,98,165,249],[52,46,202,244],[59,63,198,233],[39,54,211,247],[39,51,210,235],[52,55,214,221],[65,62,217,221],[43,85,216,228],[33,78,227,239],[2,85,172,250],[3,85,174,244],[64,88,226,253],[64,0,227,248],[56,54,200,252],[49,50,198,249],[80,79,164,248],[79,79,163,247],[60,28,205,252],[54,43,174,250],[61,81,210,243],[51,96,208,253],[48,99,209,252],[1,131,181,250],[56,130,193,246],[1,97,189,249],[1,116,165,249],[25,71,221,252],[35,53,207,245],[51,110,206,244],[21,0,227,246],[9,0,181,251],[50,91,207,249],[70,50,217,252],[42,54,225,244],[66,83,223,243],[1,85,172,248],[55,98,188,250],[31,63,212,253],[1,79,190,228],[42,2,175,245],[52,78,206,249],[80,77,160,249],[4,86,176,253],[58,87,196,252],[74,77,202,252],[46,62,151,252],[64,91,227,244],[37,34,227,248],[69,79,209,246],[11,85,179,244],[47,71,227,237],[65,67,167,252],[48,55,164,249],[45,0,187,204],[49,83,208,248],[31,64,183,237],[48,64,181,238],[35,64,183,237],[61,65,166,253],[26,105,197,243],[26,103,185,242],[79,49,173,248],[81,49,168,249],[80,48,168,250],[78,62,183,251],[62,76,152,243],[62,75,156,247]]},"kaede2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[41,82,227,245],[67,94,226,223],[48,85,167,235],[50,79,172,242],[62,81,173,248],[79,95,163,248],[32,46,202,241],[44,61,198,230],[27,52,212,246],[41,46,212,231],[34,52,215,225],[61,60,219,225],[43,86,216,228],[33,78,227,238],[2,85,172,250],[3,85,174,244],[63,88,224,253],[64,0,227,248],[41,53,200,248],[33,50,198,247],[55,76,183,248],[55,76,182,245],[60,28,205,252],[51,43,197,250],[61,81,210,243],[51,94,208,253],[48,97,209,252],[1,129,181,248],[58,130,195,245],[1,98,189,249],[1,115,207,249],[25,69,221,253],[31,53,207,245],[51,114,206,245],[20,94,227,246],[20,100,181,251],[50,90,207,249],[70,53,217,252],[44,53,226,253],[66,83,223,243],[1,85,172,248],[55,98,188,250],[31,63,212,253],[1,79,191,227],[42,0,175,245],[52,76,204,247],[80,75,160,249],[3,86,176,253],[58,88,196,252],[74,79,202,252],[46,63,151,251],[64,91,227,245],[37,34,227,247],[69,80,209,246],[11,85,179,254],[47,71,227,236],[65,71,167,252],[48,56,164,249],[45,0,187,204],[49,84,208,248],[31,65,183,236],[49,65,181,237],[35,67,183,238],[61,67,166,253],[31,103,198,242],[29,101,185,242],[79,49,173,249],[81,49,168,250],[80,50,168,252],[78,62,183,251],[62,76,152,243],[62,74,156,247]]},"kage1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[36,94,168,245],[44,103,165,227],[40,83,164,225],[43,85,169,241],[39,83,174,247],[56,104,163,247],[36,61,174,243],[43,73,165,231],[33,60,165,248],[36,48,174,234],[36,67,177,220],[45,73,166,220],[42,89,163,230],[27,59,177,239],[41,126,178,253],[60,137,179,254],[54,78,155,238],[47,79,155,237],[42,66,168,248],[41,55,169,246],[24,98,170,254],[25,93,170,252],[62,82,144,254],[37,77,159,254],[49,77,168,237],[50,77,166,237],[50,80,158,239],[33,126,179,247],[20,67,197,187],[55,98,175,245],[25,74,180,247],[33,73,167,252],[53,78,155,245],[37,118,200,244],[19,38,188,202],[38,104,173,252],[53,73,167,239],[29,61,181,247],[23,77,191,234],[23,89,188,231],[51,79,181,246],[34,80,188,250],[56,71,142,249],[51,76,185,243],[48,79,186,244],[41,84,146,247],[58,86,154,251],[30,91,169,252],[34,79,197,252],[49,72,183,252],[80,69,178,252],[21,94,199,255],[40,51,202,249],[63,84,194,246],[29,91,169,252],[37,81,179,237],[55,76,165,239],[46,0,198,251],[56,59,183,218],[48,89,196,247],[36,72,180,237],[37,70,183,239],[37,73,184,239],[43,73,162,237],[25,75,187,231],[27,75,185,234],[50,59,166,249],[51,61,165,249],[53,60,168,249],[60,70,143,249],[47,85,146,243],[32,83,152,243]]},"kage2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[55,92,167,243],[69,103,164,227],[66,83,164,224],[55,83,166,241],[62,81,171,245],[71,107,163,249],[43,63,172,245],[57,74,164,233],[48,58,162,245],[45,47,173,233],[56,65,177,220],[50,72,162,219],[62,92,163,231],[45,57,177,239],[72,125,177,253],[72,136,176,254],[53,80,155,239],[45,79,155,237],[53,66,166,248],[56,57,169,247],[34,96,166,251],[35,93,167,251],[62,81,144,252],[37,78,158,253],[47,77,168,237],[47,78,165,237],[48,80,158,237],[31,124,180,242],[20,69,196,187],[52,100,174,248],[25,74,179,247],[34,74,167,256],[53,77,154,254],[37,119,200,244],[19,38,187,200],[39,106,170,253],[46,73,157,237],[31,60,177,246],[44,75,189,235],[16,66,200,234],[52,75,169,245],[59,77,187,250],[47,66,149,249],[78,76,182,254],[40,78,183,244],[66,83,146,249],[53,85,152,251],[29,88,167,251],[68,66,196,252],[51,71,180,251],[82,69,180,251],[26,94,198,254],[40,40,190,247],[68,82,176,246],[30,90,171,254],[45,79,179,237],[68,72,154,239],[51,82,184,252],[71,60,175,209],[51,89,196,247],[46,72,179,238],[43,68,182,238],[41,72,184,238],[40,74,158,237],[40,65,183,231],[42,75,182,235],[85,59,166,249],[86,61,165,249],[86,59,166,249],[82,69,148,249],[45,83,146,242],[28,81,153,243]]},"ren1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[25,70,227,249],[76,83,204,229],[44,68,171,232],[37,62,179,234],[36,71,178,251],[76,85,182,250],[35,21,176,246],[52,61,227,233],[2,41,227,246],[2,38,211,242],[26,49,215,238],[45,62,227,238],[35,61,227,226],[27,57,227,232],[71,53,169,244],[71,53,169,244],[65,75,226,253],[70,77,227,247],[42,39,191,252],[39,17,175,248],[61,46,189,252],[62,46,189,251],[56,17,203,252],[49,39,180,250],[64,77,211,247],[47,86,216,254],[42,91,226,253],[1,120,188,237],[55,133,193,246],[1,98,190,243],[1,109,180,254],[24,65,227,252],[32,44,217,245],[44,93,214,252],[22,87,227,245],[18,92,185,252],[45,86,216,254],[72,36,227,251],[35,44,224,242],[65,70,226,243],[1,77,186,248],[45,82,194,250],[26,54,222,244],[2,57,190,232],[44,9,197,245],[43,64,208,251],[59,66,169,249],[4,77,179,249],[59,71,204,252],[65,70,206,244],[40,46,156,253],[65,0,226,246],[28,26,227,252],[67,0,215,246],[13,71,183,252],[50,56,227,235],[51,4,192,252],[42,55,179,249],[67,5,194,203],[40,70,209,246],[24,52,191,241],[40,52,187,242],[27,52,189,241],[67,51,169,244],[23,94,199,240],[19,91,192,242],[57,29,177,253],[60,31,174,252],[61,29,175,253],[71,44,187,251],[61,70,177,243],[41,69,165,243]]},"ren2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[24,62,227,253],[72,83,204,230],[43,68,173,233],[37,62,179,234],[36,71,179,251],[77,83,183,248],[36,19,182,243],[52,59,227,232],[36,41,227,245],[30,36,209,239],[24,47,214,235],[43,60,227,236],[33,62,227,226],[27,55,227,232],[61,51,168,242],[61,51,168,242],[60,77,226,250],[62,79,227,249],[46,39,189,250],[39,17,179,247],[86,46,187,251],[85,46,187,251],[55,17,205,252],[47,39,172,250],[58,77,215,247],[45,86,220,246],[44,91,219,254],[1,120,188,245],[55,131,194,245],[1,98,190,250],[1,109,164,247],[22,65,227,252],[31,44,216,245],[47,97,215,247],[12,88,227,246],[14,91,188,252],[43,86,220,253],[76,34,227,254],[39,40,227,243],[65,70,224,246],[1,74,177,246],[43,82,192,250],[27,54,222,247],[1,61,192,216],[51,5,178,245],[43,56,211,251],[90,66,173,249],[2,75,181,254],[56,72,204,252],[85,68,204,244],[42,46,149,253],[64,0,227,246],[28,24,227,250],[66,0,214,246],[11,73,184,243],[65,56,227,236],[61,55,192,248],[44,55,162,249],[61,5,193,199],[42,55,213,252],[26,50,193,238],[42,51,189,240],[29,50,191,239],[60,49,168,242],[19,88,199,241],[16,87,189,243],[87,27,178,251],[87,29,173,250],[87,27,175,251],[84,44,185,251],[73,68,157,243],[71,67,155,247]]},"shizuku1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[34,90,226,246],[82,98,199,217],[55,81,158,225],[50,76,165,228],[45,85,166,248],[87,101,172,248],[44,38,168,238],[84,78,211,231],[48,60,215,240],[41,54,197,233],[37,66,205,230],[89,79,205,236],[47,78,215,218],[44,76,224,224],[42,72,179,233],[54,73,180,233],[72,92,213,248],[76,90,227,241],[57,61,175,245],[51,38,167,239],[78,53,168,248],[81,53,172,248],[71,36,199,252],[61,55,168,250],[69,87,201,238],[54,98,201,247],[52,105,203,249],[1,129,180,232],[64,145,194,245],[1,95,179,243],[1,115,158,249],[35,76,212,247],[42,65,198,252],[52,117,199,244],[34,0,227,253],[2,100,176,251],[54,102,202,248],[78,59,207,248],[47,55,219,247],[68,87,212,243],[9,90,166,240],[59,102,182,250],[37,70,205,249],[2,82,174,215],[58,5,167,250],[57,83,199,245],[92,83,155,249],[15,90,167,247],[69,93,190,252],[87,86,195,248],[57,68,146,248],[76,0,227,250],[43,35,227,243],[69,83,202,246],[23,90,172,251],[78,76,227,232],[75,71,170,239],[51,65,157,250],[51,2,186,201],[53,88,202,246],[40,0,180,233],[53,70,176,233],[43,71,177,234],[75,70,155,237],[35,113,198,242],[34,101,182,241],[82,55,165,248],[84,56,163,247],[83,55,163,248],[83,68,177,247],[50,83,149,241],[49,81,155,243]]},"shizuku2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[29,67,227,249],[42,98,199,221],[35,83,172,228],[36,78,178,231],[37,83,179,250],[47,98,170,246],[39,38,169,236],[49,78,211,230],[33,60,215,239],[33,56,197,234],[34,65,203,229],[45,79,205,236],[33,79,217,222],[37,74,227,228],[42,74,184,234],[50,75,180,235],[40,94,213,250],[38,92,227,246],[41,61,175,245],[40,38,168,238],[44,53,177,247],[50,54,177,247],[56,40,197,252],[54,56,168,250],[46,86,203,254],[55,102,208,251],[54,104,205,250],[1,131,179,243],[49,120,193,246],[1,95,184,246],[1,114,172,249],[33,80,210,252],[39,67,198,253],[54,118,200,244],[24,101,227,246],[2,101,180,251],[56,100,208,247],[51,56,209,245],[49,55,221,247],[67,89,215,243],[9,89,189,239],[52,101,189,250],[36,70,205,250],[2,64,180,233],[27,5,188,250],[55,83,199,245],[34,84,158,249],[15,81,173,250],[50,95,190,252],[46,85,193,247],[57,68,148,248],[71,97,227,252],[43,33,227,240],[71,85,204,246],[23,75,177,253],[36,76,227,233],[56,74,188,241],[51,68,199,252],[49,3,184,217],[48,88,201,246],[40,72,180,234],[47,72,181,234],[43,73,183,234],[54,72,172,239],[33,106,196,243],[32,100,180,243],[51,53,184,246],[54,54,168,245],[56,53,179,246],[56,67,177,245],[42,83,173,243],[44,81,174,247]]},"tsubaki1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[29,71,227,244],[57,87,211,242],[54,70,172,247],[47,68,176,233],[47,67,188,248],[63,89,173,244],[43,28,203,242],[54,67,227,233],[2,46,227,243],[33,43,211,241],[26,55,213,253],[55,68,218,238],[37,71,219,231],[34,69,227,229],[62,62,220,238],[63,62,220,239],[50,60,207,239],[1,78,176,234],[50,51,195,248],[39,26,192,243],[71,21,227,250],[71,25,227,250],[60,8,156,252],[60,98,163,250],[2,85,196,256],[19,136,226,245],[26,119,227,245],[2,115,183,254],[64,138,194,245],[1,102,184,248],[61,85,168,251],[53,94,227,252],[2,64,185,247],[43,113,207,250],[22,94,227,256],[27,98,180,256],[35,57,181,246],[40,57,182,246],[44,57,183,246],[42,57,182,253],[6,76,169,243],[31,89,206,250],[79,59,165,246],[79,57,166,250],[80,59,168,251],[80,57,170,254],[82,71,226,249],[1,84,178,254],[58,89,196,252],[82,73,193,248],[49,65,196,239],[5,76,186,240],[2,91,197,250],[16,0,227,243],[5,83,181,243],[72,66,227,234],[84,2,152,247],[55,94,164,249],[75,0,170,252],[57,65,226,250],[32,59,206,238],[45,59,206,238],[35,59,205,238],[62,63,163,252],[26,107,198,241],[25,102,186,242],[41,0,167,247],[74,52,167,256],[75,51,168,245],[79,55,186,256],[65,54,160,243],[65,51,168,248]]},"tsubaki2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[32,75,227,249],[53,88,211,242],[53,68,167,249],[47,59,179,236],[42,68,193,248],[64,89,173,244],[42,25,204,239],[52,68,227,230],[2,51,227,240],[32,48,211,241],[35,57,213,253],[65,70,219,238],[38,73,219,230],[34,71,227,229],[60,62,222,237],[60,62,221,237],[50,58,209,237],[1,80,178,233],[48,53,197,245],[41,24,195,240],[60,18,227,247],[60,23,227,247],[64,6,166,252],[36,103,163,250],[2,83,197,248],[19,131,227,246],[27,112,227,244],[2,112,182,248],[61,135,223,245],[1,100,186,247],[35,84,168,251],[51,94,227,252],[54,63,187,247],[48,114,209,245],[22,97,227,256],[2,102,182,256],[32,59,187,246],[38,59,188,246],[42,59,189,246],[39,59,189,253],[5,81,198,243],[26,87,209,250],[28,59,165,249],[27,57,166,249],[27,59,169,255],[27,59,170,253],[62,73,160,249],[1,87,178,252],[30,89,198,252],[57,76,191,248],[34,64,196,239],[3,81,207,240],[2,95,211,249],[16,112,227,244],[7,83,181,253],[34,67,227,234],[26,2,168,247],[23,97,193,249],[31,0,169,252],[17,63,226,252],[30,61,204,236],[41,62,205,236],[33,62,204,236],[36,64,175,250],[16,105,200,240],[25,102,190,240],[23,48,183,245],[24,50,174,254],[24,0,181,245],[45,58,188,256],[35,0,163,246],[30,51,170,251]]},"yuki1":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[48,87,227,244],[71,93,223,225],[53,82,168,231],[52,79,171,238],[63,83,171,243],[72,92,165,250],[36,46,200,239],[52,55,197,235],[20,43,211,246],[19,40,207,230],[39,47,211,228],[61,56,223,222],[45,83,213,228],[38,81,227,238],[1,84,170,247],[1,84,174,254],[62,81,221,252],[64,81,227,248],[42,47,206,247],[39,41,197,243],[89,72,179,248],[90,72,182,243],[61,28,203,252],[54,42,173,250],[61,79,209,250],[50,88,210,254],[47,94,211,252],[1,132,192,249],[60,140,194,245],[1,96,187,247],[1,114,172,248],[29,69,219,253],[37,54,204,245],[42,113,205,249],[20,89,227,246],[22,92,184,250],[47,89,212,250],[79,44,216,249],[45,48,226,251],[62,77,223,243],[1,83,170,244],[54,97,187,250],[32,61,213,254],[2,77,198,241],[49,7,174,245],[51,77,218,249],[89,71,164,249],[8,85,181,254],[61,86,196,252],[81,77,197,251],[54,53,151,249],[66,87,227,253],[38,30,227,242],[65,0,208,246],[13,83,183,253],[73,62,227,233],[69,66,161,250],[45,57,181,253],[48,2,197,201],[49,83,219,248],[35,61,184,237],[49,61,182,237],[38,61,183,236],[61,61,165,245],[23,99,198,240],[19,0,191,241],[85,46,172,250],[86,47,167,249],[86,46,169,250],[80,54,177,249],[50,73,146,243],[42,70,154,245]]},"yuki2":{"k":1.575,"y0":7.15,"cx":114.33,"oW":160,"bb":[[48,85,227,243],[70,91,223,230],[53,81,167,231],[52,77,171,236],[63,81,170,242],[74,89,163,251],[38,46,200,237],[54,53,197,235],[23,42,213,246],[23,40,209,230],[42,46,213,226],[64,54,223,221],[45,80,213,226],[38,79,227,237],[1,81,170,246],[1,81,174,247],[62,75,221,252],[64,77,227,247],[43,43,206,246],[41,39,197,243],[89,70,179,248],[88,71,180,244],[60,28,203,252],[54,42,173,250],[60,77,208,254],[48,88,210,251],[44,95,211,252],[1,132,192,249],[60,141,194,245],[1,96,185,247],[1,114,172,254],[29,69,219,251],[37,54,204,253],[42,114,205,248],[20,0,227,246],[22,0,184,253],[46,91,211,251],[79,41,215,249],[45,45,226,251],[62,73,223,243],[2,82,171,245],[54,97,187,250],[32,64,213,254],[1,66,197,217],[33,5,175,251],[48,74,203,246],[73,70,184,249],[8,78,177,252],[60,86,196,252],[63,72,197,251],[54,54,156,251],[65,0,227,253],[2,30,227,242],[65,0,208,246],[13,77,180,254],[47,65,227,234],[58,62,192,249],[43,56,192,254],[49,0,191,217],[45,83,205,247],[35,0,184,235],[49,56,183,235],[38,56,183,235],[60,58,167,246],[30,101,198,240],[29,0,198,242],[59,44,174,247],[60,45,168,247],[59,44,173,248],[78,53,178,247],[53,67,168,243],[59,66,171,247]]}};
const PM4={"fox":{"W":161,"H":199},"koma":{"W":150,"H":189},"wolf":{"W":217,"H":256},"stag":{"W":267,"H":267},"toad":{"W":208,"H":222},"catT":{"W":112,"H":138},"catH":{"W":138,"H":155}};
// [이름, 설명]
const COSN={kaede:[['하이칼라 여학생','화살깃 무늬 기모노에 짧은 망토'],['봉황 예복','깃털처럼 흩날리는 진홍과 금의 예복']],ren:[['순사 외투','금단추가 달린 검은 외투'],['뇌룡 예복','번개 용을 금실로 수놓은 예복']],shizuku:[['세일러 양장','남색 세일러복과 청록 스카프'],['용궁 예복','물결과 비늘을 수놓은 진주빛 예복']],
 akane:[['근위 제복','금줄을 두른 붉은 제복과 군모'],['귀왕 갑주','불꽃 갈기를 단 검은 귀신 갑주']],genzo:[['신문 배달부','빵모자와 갈색 조끼'],['천구 예복','까마귀 깃 망토를 두른 예복']],yuki:[['겨울 외투','흰 털깃을 단 회색 외투'],['설녀 예복','얼음 왕관과 눈꽃 예복']],
 haru:[['카페 여급','프릴 앞치마와 큰 리본'],['구미호 예복','아홉 꼬리를 펼친 신령 예복']],kage:[['암행 신사','중절모와 검은 긴 외투'],['야차 예복','은빛 반가면과 보랏빛 갑주']],tsubaki:[['저녁 나들이','동백꽃 모자와 남색 벨벳 외투'],['피안화 예복','붉은 피안화를 수놓은 저승 예복']]};
const COSP=[1000000,3000000],COSV=[.03,.05];
const cosM=()=>{const c=META.cos=META.cos||{};c.own=c.own||{};c.on=c.on||{};return c};
const cosOf=h=>{const c=META&&META.cos;const n=c&&c.on&&c.on[h];return n&&c.own&&c.own[h+n]?n:0};
const cosN=h=>h+(cosOf(h)||'');
for(const h in I3C)I3C[h].img='i3_'+h;
for(const h of HK){const b=S3[h].i3;Object.defineProperty(S3[h],'i3',{get:()=>cosOf(h)?I3C[cosN(h)]:b,configurable:true});Object.defineProperty(HU[h],'img',{get:()=>'h_'+cosN(h),configurable:true})}
// 능력: 금화·경험치·획득 반경 (첫 벌 +3%, 두 번째 벌 +5%)
{const r0=baseStats;baseStats=function(){const s=r0(),n=G?cosOf(G.hk):0;if(n){const v=COSV[n-1];s.greed+=v;s.growth+=v;s.magnet+=v}return s}}
{const p0=preV9;preV9=function(st,hk){const L=p0(st,hk).map(k=>k==='i3_'+hk?'i3_'+cosN(hk):k);if(META.pet&&META.pet.sel)L.push('p4_'+META.pet.sel);if(hk==='haru')L.push('p4_catH');if(hk==='tsubaki')L.push('p4_catT');return L}}
const nf=n=>n.toLocaleString('ko-KR');
function cosHtml(hk){const c=cosM(),on=cosOf(hk),have=META.hu[hk].have,A=[['기본 의상','처음부터 입고 있던 옷'],...COSN[hk]];return`<div class="card" style="margin-top:12px"><b>${HU[hk].n}의 의상</b> <span class="mute">금화 ${nf(META.gold)}</span><div class="cosg">${A.map(([n,d],i)=>{const own=!i||c.own[hk+i],w=on===i,pr=COSP[i-1];return`<div class="cos ${w?'on':''}" style="--tc:${HU[hk].col}"><div class="cim" style="background-image:url(img/q_${hk}${i||''}.webp)"></div><div class="cin"><b>${n}</b><span>${d}</span>${i?`<em>금화·경험치·획득 반경 +${COSV[i-1]*100}%</em>`:'<em>&nbsp;</em>'}${w?'<button disabled>입는 중</button>':own?`<button class="red" data-cos="${i}">갈아입기</button>`:`<button class="gold" data-cosb="${i}" ${!have||META.gold<pr?'disabled':''}>금화 ${nf(pr)}</button>${have&&META.gold<pr?`<i>${nf(pr-META.gold)} 부족</i>`:have?'':'<i>검사를 먼저 얻어야 한다</i>'}`}</div></div>`}).join('')}</div></div>`}
function cosSet(hk,i){cosM().on[hk]=i;saveM();[HU[hk].img,'i3_'+cosN(hk),'f_'+cosN(hk)].forEach(img);delete HST[hk]}
{const p0=paneHunt;paneHunt=function(){p0();const hk=META.sel.hk,H=$('hpane'),T=H.querySelector('.tree');if(!T)return;T.parentNode.insertAdjacentHTML('beforebegin',cosHtml(hk));
 H.querySelectorAll('[data-cos]').forEach(b=>b.onclick=e=>{e.stopPropagation();const y=H.scrollTop;cosSet(hk,+b.dataset.cos);sfx('evo');paneHunt();H.scrollTop=y});
 H.querySelectorAll('[data-cosb]').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.cosb,pr=COSP[i-1];modal('의상 구매',`<p style="margin:4px 0"><b>${COSN[hk][i-1][0]}</b> · 금화 ${nf(pr)}</p><p class="mute">구매 후 남는 금화 ${nf(META.gold-pr)}</p>`,[['구매하고 입기',()=>{closeM();if(META.gold<pr||cosM().own[hk+i])return;META.gold-=pr;cosM().own[hk+i]=1;cosSet(hk,i);sfx('evo');toast(COSN[hk][i-1][0]+' 획득!');$('hres').innerHTML='金 '+META.gold+' · 玉 '+META.ore+' · 石 '+META.stones;const y=H.scrollTop;paneHunt();H.scrollTop=y},'red'],['취소',closeM]])})}}

// ---------- 고난도 금화: 뒤쪽 막·높은 난이도·끝없는 밤일수록 많이 ----------
// 막이 오를수록 +6%씩 (60막 ×4.5), 끝없는 밤은 오래 버틸수록. 난이도 배율은 DIF.gold
function goldB(si,diff,st,t){return st.endless?1.6+Math.min(3.4,(t||0)/600):1+.06*Math.min(59,Math.max(0,(st.act||1)-1))}
{const e0=endRun;endRun=function(c){if(G&&!G.over&&!G.tut){const B=goldB(G.si,G.diff,G.st,G.t);if(!G._gb){G._gb=1;P.greed*=1+(B-1)*(c||G.st.endless?1:.4)}}e0(c)}}

// ---------- 새 펫·고양이 ----------
function pet4(k,p,s,at){const m=PM4[k],im=img('p4_'+k);if(!im||!im.width)return;const[v,f]=i3View(p.a,p.vs||(p.vs={})),run=p.run>.5,fr=at?5:run?Math.floor(p.ph/.105)%4:4,W=m.W,H=m.H,br=run||at?0:Math.sin(p.ph*2.6),z=.5*s,hop=at?Math.sin(clamp(p.atkT/.5,0,1)*Math.PI)*7:0;
 cx.fillStyle='rgba(0,0,0,.34)';cx.beginPath();cx.ellipse(p.x,p.y,W*z*.26,5*s,0,0,TAU);cx.fill();cx.save();cx.translate(p.x,p.y+3-hop);cx.scale(f?-1:1,1+.018*br);cx.drawImage(im,fr*W,v*H,W,H,-W*z/2,-H*z+2,W*z,H*z);cx.restore()}
petDraw=function(){const p=G.pet;if(p)pet4(p.k,p,1,p.atkT>0)};
catDraw=function(){if(!G||!G.cat||!CATK[G.hk])return;pet4(G.hk==='haru'?'catH':'catT',G.cat,1,0)};
// 출진 화면: 고른 막·난이도의 금화 배율
{const p0=paneGo;paneGo=function(){p0();const b=$('goRun'),s=META.sel,st=ST[s.si];if(!b||!st)return;const d=difOpen(s.diff)?s.diff:0,m=DIF[d].gold*goldB(s.si,d,st,0);b.insertAdjacentHTML('beforebegin',`<div class="mute" id="goGold" style="margin:4px 0">금화 보상 <b style="color:#ffd27a">×${m.toFixed(1)}</b>${st.endless?' · 오래 버틸수록 증가':''}</div>`)}}
/* ================= v10.5: 무구고 새 화면 · 전투 중 무구 획득 · New 표시 · 메인 화면 ================= */
// ---------- 무구 그림 (gi_.webp: 8칸 × 검/하오리/부적) ----------
const GIX=CAT.map(c=>{let b=0,l=0;GBASE[c.slot].forEach((n,i)=>{if(c.name.includes(n)&&n.length>l){b=i;l=n.length}});return[b,SLOTS.indexOf(c.slot)]});
const gMul=g=>1+.08*g.lv+.12*(g.st||0);
const RCOL=['#b8b0a0','#7fd08a','#6fb0ff','#d08aff','#ffb24a'];
const gIc=(c,s)=>`<i class="gi${GIX[c][2]?' gx':''}" style="${s?`width:${s}px;height:${s}px;`:''}background-position:${GIX[c][0]/(GIX[c][2]?8:7)*100}% ${GIX[c][1]/2*100}%"></i>`;
const gAf=g=>{const c=CAT[g.c],m=gMul(g),o={};c.af.concat(g.ex||[]).forEach(([a,v])=>o[a]=(o[a]||0)+v*m);return o};
const gFm=(a,v)=>AFX[a][3]==='%'?Math.round(v*100)+'%':v.toFixed(1);
// 전력: 속성 크기를 한 숫자로. 서로 다른 무구를 비교하기 위한 어림값
const gPw=g=>{if(!g)return 0;const o=gAf(g),c=CAT[g.c];let s=0;for(const a in o)s+=o[a]/AFX[a][2]*10;return Math.round(s+(c.own?24+4*(g.st||0):c.proc?12:0))};
const eqG=(hk,sl)=>{const u=((META.hu[hk]||{}).eq||{})[sl];return u===undefined?null:META.inv.find(x=>x.u===u)||null};
gearLine=function(g,btns=''){const c=CAT[g.c];return`<div class="up gln"><span class="gt" style="--rc:${RCOL[c.rar]}">${gIc(g.c,42)}</span><div><b class="rar${c.rar}">${esc(c.name)}${g.lv?' +'+g.lv:''} ${gStar(g)}${g.up?' <span class="nw">각성</span>':''}</b> <span class="mute">${RAR[c.rar]} ${SLOTN[c.slot]}${c.set?' · '+SETS[c.set][0]+' 세트':''}</span><div class="mute">${gearStats(g)}${c.proc?' · <span style="color:#ffd27a">'+gProc(g)+'</span>':''}</div></div>${btns?`<div class="row">${btns}</div>`:''}</div>`};

// ---------- 전투 중 획득 ----------
function dropGear(x,y){dropPut(rollGear(gBonus()),x,y,46)}
const giImg=new Image();giImg.src='img/gi_.webp';const gxImg=new Image();gxImg.src='img/gx_.webp';
function drawGear(p,cx,T){const r=CAT[p.g.c].rar,col=RCOL[r],[ix,iy,gx]=GIX[p.g.c],im=gx?gxImg:giImg,age=G.t-p.t0,bob=Math.sin(T*3+p.x)*4,s=r>=5?74:58,h=(r>=5?300:r>=3?210:r===2?150:100)*Math.min(1,age*4);
 cx.save();cx.globalCompositeOperation='lighter';const w=r>=3?13:9,gr=cx.createLinearGradient(0,p.y+8,0,p.y+8-h);gr.addColorStop(0,col+'70');gr.addColorStop(.35,col+'38');gr.addColorStop(1,col+'00');cx.fillStyle=gr;for(const k of[1,.62,.3]){cx.beginPath();cx.ellipse(p.x,p.y+8,w*k,w*k*.42,0,0,Math.PI);cx.lineTo(p.x-w*k,p.y+8-h);cx.lineTo(p.x+w*k,p.y+8-h);cx.fill()}
 cx.globalAlpha=.55+.25*Math.sin(T*4);cx.strokeStyle=col;cx.lineWidth=2.5;cx.beginPath();cx.ellipse(p.x,p.y+8,30,13,0,0,7);cx.stroke();cx.restore();
 if(im.complete&&im.naturalWidth){const c=im.naturalWidth/(gx?9:8);cx.drawImage(im,ix*c,iy*c,c,c,p.x-s/2,p.y-s+6+bob-Math.max(0,1-age*3)*30,s,s)}}
function gotGear(p){const c=CAT[p.g.c],e=eqG(G.hk,c.slot),d=gPw(p.g)-gPw(e);sfx(c.rar>=3?'evo':'chest');G.eff.push({k:'ring',x:G.px,y:G.py,r:90,t:.4,T:.4,c:RCOL[c.rar]});
 let w=$('gDrop');if(!w){w=document.createElement('div');w.id='gDrop';$('hKc').parentNode.appendChild(w)}
 const o=document.createElement('div');o.className='gd';o.style.setProperty('--rc',RCOL[c.rar]);o.innerHTML=`<span class="gt">${gIc(p.g.c,40)}</span><div><small>${RAR[c.rar]} ${SLOTN[c.slot]} 획득</small><b class="rar${c.rar}">${esc(c.name)}</b>${c.own&&xOwn(c.own,c.slot)?'<em>★ 별 각성</em>':d>0?`<em>▲ ${e?'지금 것보다 좋음':'빈 자리에 장착 가능'}</em>`:''}</div>`;w.prepend(o);while(w.children.length>3)w.lastChild.remove();setTimeout(()=>o.classList.add('out'),3200);setTimeout(()=>o.remove(),3700)}
{const p0=pickup;pickup=function(p){if(p.k==='gear')return gotGear(p);p0(p)}}
{const h0=hud;hud=function(){h0();if(hudT===3){const n=(G.bag||[]).length;if(n)$('hKc').insertAdjacentHTML('beforeend',`<span>무구 <b>${n}</b></span>`)}}}
{const s0=startRun0;startRun0=function(s,h,o){const w=$('gDrop');if(w)w.innerHTML='';s0(s,h,o)}}
{const p0=pause;pause=function(){p0();if(!G||!G.paused||!$('ovM').classList.contains('on'))return;const b=G.bag||[],r=$('mB').querySelector('.row');if(r)r.insertAdjacentHTML('afterend',`<div class="pbag"><b>이번 판 무구 ${b.length}</b>${b.length?`<div>${b.map(g=>`<span class="gt" style="--rc:${RCOL[CAT[g.c].rar]}" title="${esc(CAT[g.c].name)}">${gIc(g.c,38)}</span>`).join('')}</div>`:'<small>정예와 칠야귀가 떨어뜨린다</small>'}</div>`);
 if(!G.tut&&G.t>3){const x=document.createElement('button');x.textContent='메인 화면으로';x.onclick=()=>{sfx('click');runSave();closeM();G.over=true;vStop();show('title');bgm('title');toast('저장됨 · 이어하기로 계속')};$('mBtn').insertBefore(x,$('mBtn').lastChild)}}}
{const b0=endBtns;endBtns=function(c,st,after){const B=b0(c,st,after);if((G.bag||[]).length||c)B.splice(B.length-1,0,['무구고',()=>{closeM();after(()=>{show('hub');hubTab('arms')})}]);return B}}

// ---------- New 표시 ----------
const NWUP={hunt:['up_cos'],pet:['up_pet'],arms:['up_arms','up_x','up_lk'],go:['up_xd']};// 새 기능을 넣으면 여기에 열쇠 추가
let NWF={};
function nwKeys(t){const M=META;return t==='go'?ST.map((s,i)=>stOpen(i)?'a'+s.id:'').filter(Boolean).concat(M.arcs.map(k=>'r'+k),NWUP.go):t==='hunt'?HK.filter(k=>M.hu[k].have).map(k=>'h'+k).concat(NWUP.hunt):t==='book'?Object.keys(M.ach).map(k=>'x'+k):NWUP[t]||[]}
function nwM(){let n=META.nw;if(!n){n=META.nw={k:{},g:[]};const old=(META.st.runs||0)>0;for(const t of['go','hunt','pet','arms','book'])for(const k of nwKeys(t))if(!(old&&k.startsWith('up_')))n.k[k]=1}return n}
const nwOf=t=>{const n=nwM();return nwKeys(t).filter(k=>!n.k[k])};
const nwOn=t=>nwOf(t).length>0||(t==='arms'&&META.inv.some(g=>nwM().g.includes(g.u)));
const nwAdd=g=>{const n=nwM();n.g.push(g.u);if(n.g.length>200)n.g.splice(0,n.g.length-200)};
const NB='<span class="nw">New</span>';
function nwLobby(){let any=0;document.querySelectorAll('.lmenu [data-h]').forEach(b=>{const x=b.querySelector('.nw'),on=nwOn(b.dataset.h);any|=on;if(on&&!x)b.insertAdjacentHTML('beforeend',NB);else if(!on&&x)x.remove()});const h=$('tHub'),x=h.querySelector('.nw');if(any&&!x)h.insertAdjacentHTML('beforeend',NB);else if(!any&&x)x.remove()}
function nwPane(t){const F=NWF[t];if(!F||!F.length)return;const H=$('hpane'),put=e=>{if(e&&!e.querySelector('.nw'))e.insertAdjacentHTML('beforeend',NB)};
 for(const k of F){const v=k.slice(1);if(k==='up_xd')put(H.querySelector('.scl.sel .xdr'));else if(k==='up_cos')put((H.querySelector('.cosg')||{}).parentNode);else if(k==='up_pet')H.querySelectorAll('[data-pet],[data-petb]').forEach(b=>put(b.closest('.card')));else if(k[0]==='a')put(H.querySelector(`.scl[data-si="${ST.findIndex(s=>s.id===v)}"]`));else if(k[0]==='r')put(H.querySelector(`[data-arc="${v}"]`));else if(k[0]==='h')put(H.querySelector(`[data-hk="${v}"]`));else if(k[0]==='x'){const i=ACH.findIndex(a=>a[0]===v),c=H.querySelector('.card');if(i>=0&&c)put(c.querySelectorAll('.up')[i])}}}
{const w=(t,f)=>function(){f();nwPane(t)};paneGo=w('go',paneGo);paneHunt=w('hunt',paneHunt);panePet=w('pet',panePet);paneBook=w('book',paneBook)}
{const h0=hubTab;hubTab=function(t){const n=nwM(),pv=HT;if(pv!==t){if(pv==='arms'&&t!=='arms'){n.g=[];SYN=[];SYNM=0;GSEL=null}NWF={};if(HTN[t]){NWF[t]=nwOf(t);for(const k of nwKeys(t))n.k[k]=1}}h0(t);nwLobby()}}
{const s0=show;show=function(i,o){s0(i,o);if(i==='title'){HT='lobby';nwLobby()}}}

// ---------- 무구고 ----------
let GSEL=null,SYNM=0,ARMY=0;
const gSort=(a,b)=>gPw(b)-gPw(a)||a.u-b.u;
function armSets(hk){const n={};SLOTS.forEach(s=>{const g=eqG(hk,s);if(g&&CAT[g.c].set)n[CAT[g.c].set]=(n[CAT[g.c].set]||0)+1});return n}
paneArms=function(){const H=$('hpane'),hk=META.sel.hk,nw=nwM().g,old=$('arG');if(old)ARMY=old.scrollTop;else ARMY=0;
 const cnt=s=>s==='all'?META.inv.length:META.inv.filter(g=>CAT[g.c].slot===s).length;
 const list=META.inv.filter(g=>ARMF==='all'||CAT[g.c].slot===ARMF).sort((a,b)=>nw.includes(b.u)-nw.includes(a.u)||gSort(a,b));
 if(!META.inv.some(g=>g.u===GSEL)){const f=list.find(g=>!equippedBy(g.u)&&xCan(g,hk))||list[0];GSEL=f?f.u:null}
 const S=META.inv.find(g=>g.u===GSEL),sets=armSets(hk),sr=SYN.length?CAT[META.inv.find(x=>x.u===SYN[0]).c].rar:-1;
 const tile=g=>{const c=CAT[g.c],by=equippedBy(g.u),e=eqG(hk,c.slot),up=!by&&xCan(g,hk)&&gPw(g)>gPw(e),dim=SYNM&&(by||g.lk||c.rar>=4||(sr>=0&&sr!==c.rar));
  return`<button class="gc ${SYNM?(SYN.includes(g.u)?'on':''):g.u===GSEL?'on':''} ${dim?'dim':''}" ${SYNM?(dim?'':`data-syn="${g.u}"`):`data-gs="${g.u}"`} style="--rc:${RCOL[c.rar]}" title="${esc(c.name)}">${gIc(g.c)}${g.lv?`<b class="lv">+${g.lv}</b>`:''}${g.st?`<b class="ts">★${g.st}</b>`:''}${g.lk?LKI:''}${by?`<span class="by" style="background-image:url(img/f_${cosN(by)}.webp)"></span>`:up?'<em>▲</em>':''}${c.own?`<span class="ow">${HU[c.own].n}</span>`:''}${nw.includes(g.u)?'<span class="nw">New</span>':''}<small class="rar${c.rar}">${esc(c.name.replace('신품 · ',''))}</small></button>`};
 H.innerHTML=`<div class="ar"><div class="card arL"><div class="arH">${HK.filter(k=>META.hu[k].have).map(k=>`<button data-gh="${k}" class="${k===hk?'on':''}" title="${HU[k].n}" style="background-image:url(img/f_${cosN(k)}.webp)"></button>`).join('')}</div>
 <div class="arN"><b>${HU[hk].n}</b><span>전력 ${SLOTS.reduce((a,s)=>a+gPw(eqG(hk,s)),0)}</span></div>
 <div class="arS">${SLOTS.map(s=>{const g=eqG(hk,s),c=g&&CAT[g.c];return`<button data-gq="${s}" class="${g?'':'no'}" style="--rc:${g?RCOL[c.rar]:'#4a3a34'}"><span class="gt">${g?gIc(g.c,46):`<u>${SLOTN[s]}</u>`}</span><span><small>${SLOTN[s]}</small>${g?`<b class="rar${c.rar}">${esc(c.name)}${g.lv?' +'+g.lv:''}</b>`:'<b class="mute">비어 있음</b>'}</span></button>`}).join('')}</div>
 <button class="red" id="arBest">추천 장착</button>
 ${Object.entries(sets).map(([s,n])=>`<div class="arT"><b>${SETS[s][0]} 세트 ${n}/3</b><span class="${n>=2?'y':''}">2개 · ${SETS[s][1]}</span><span class="${n>=3?'y':''}">3개 · ${SETS[s][2]}</span></div>`).join('')}</div>
 <div class="card arM"><div class="arF">${['all',...SLOTS].map(s=>`<button data-af="${s}" class="${ARMF===s?'on':''}">${s==='all'?'전체':SLOTN[s]} <i>${cnt(s)}</i></button>`).join('')}<span></span><button id="arSyn" class="${SYNM?'on':''}">합성</button><button id="arCl">정리</button></div>
 <div class="arG" id="arG">${list.length?list.map(tile).join(''):`<p class="mute" style="grid-column:1/-1;text-align:center;padding:40px 0">${META.inv.length?'이 종류는 아직 없다':'정예와 칠야귀를 베면 무구가 떨어진다'}</p>`}</div>
 <div class="arK"><span>▲ 지금 장착보다 좋음</span><span>도감 ${Object.keys(META.seenG||{}).length}/${CAT.length}</span></div></div>
 <div class="card arR">${SYNM?armSyn(sr):S?armDet(S,hk):''}</div></div>`;
 $('arG').scrollTop=ARMY};
function armSyn(sr){return`<h4>합성</h4><p class="mute">같은 등급 3개를 녹여 한 등급 위 무구 1개를 만든다</p><div class="syT">${[0,1,2].map(i=>{const g=META.inv.find(x=>x.u===SYN[i]);return g?`<button data-syn="${g.u}" class="gt" style="--rc:${RCOL[CAT[g.c].rar]}">${gIc(g.c,52)}</button>`:'<span class="gt e">＋</span>'}).join('')}</div>
 <div class="syR">${sr>=0?`<b class="rar${sr}">${RAR[sr]} ${SYN.length}/3</b> → <b class="rar${sr+1}">${RAR[sr+1]} 1개</b>`:'<span class="mute">재료를 고르세요</span>'}</div><button class="gold" id="synGo" ${SYN.length===3?'':'disabled'}>합성하기</button><button id="synX" ${SYN.length?'':'disabled'}>비우기</button>`}
function armDet(g,hk){const c=CAT[g.c],by=equippedBy(g.u),me=by===hk,e=me?null:eqG(hk,c.slot),A=gAf(g),B=e?gAf(e):{},rf=refC(g),pw=gPw(g),dp=pw-gPw(e),ks=[...new Set([...Object.keys(A),...Object.keys(B)])],lack=META.gold<rf.gold?'금화 부족':META.ore<rf.ore?'옥강 부족':'';
 return`<div class="deH" style="--rc:${RCOL[c.rar]}"><span class="gt">${gIc(g.c,84)}</span><div><small class="rar${c.rar}">${c.own?HU[c.own].n+' ':''}${RAR[c.rar]} ${SLOTN[c.slot]}</small><h4 class="rar${c.rar}">${esc(c.name)}${g.lv?' +'+g.lv:''} ${gStar(g)}</h4><span>전력 <b>${pw}</b>${me?'':dp?` <em class="${dp>0?'u':'d'}">${dp>0?'▲':'▼'}${Math.abs(dp)}</em>`:''}</span></div><button class="lkb ${g.lk?'on':''}" data-lk="${g.u}" title="${g.lk?'잠금 해제':'잠금'}">${LKI}<small>${g.lk?'잠김':'잠금'}</small></button></div>
 <table class="deS">${ks.map(a=>{const v=A[a]||0,d=v-(B[a]||0),z=Math.abs(d)<.004;return`<tr class="${v?'':'x'}"><td>${AFX[a][1]}</td><td>${v?'+'+gFm(a,v):'없음'}</td><td class="${me||z?'':d>0?'u':'d'}">${me||z||!e?'':(d>0?'▲':'▼')+gFm(a,Math.abs(d))}</td></tr>`}).join('')}</table>
 ${me?'':`<p class="mute cmp">${e?`비교: 지금 장착한 「${esc(CAT[e.c].name)}」`:`${HU[hk].n}의 ${SLOTN[c.slot]} 자리가 비어 있다`}</p>`}
 ${c.proc?`<p class="deP">${gProc(g)}</p>`:''}${c.own?`<p class="deP st">별 ${g.st||0}/${XST}<br><small>${(g.st||0)>=XST?'각성을 모두 마쳤다':`같은 무구를 또 얻으면 능력치 +12%, 위 효과가 강해진다`}</small></p>`:''}${c.set?`<p class="deP s">${SETS[c.set][0]} 세트<br><small>2개 · ${SETS[c.set][1]}<br>3개 · ${SETS[c.set][2]}</small></p>`:''}
 <div class="deB">${me?`<button data-gx="${c.slot}">장착 해제</button>`:!xCan(g,hk)?`<button disabled>${HU[c.own].n}만 장착할 수 있다</button>`:`<button class="red" data-eq="${g.u}">${HU[hk].n}에게 장착${by?` <small>(${HU[by].n} 착용 중)</small>`:''}</button>`}
 <button class="gold" data-ref="${g.u}" ${g.lv>=15||lack?'disabled':''}>${g.lv>=15?'재련 완료':`재련 +${g.lv+1}<small>금화 ${rf.gold.toLocaleString()} · 옥강 ${rf.ore} · 성공 ${Math.round(Math.max(.3,1-g.lv*.05)*100)}%${lack?` · ${lack}`:''}</small>`}</button>
 <button data-gd="${g.u}" ${by||g.lk?'disabled':''}>분해<small>옥강 +${gOre(g)}${by?' · 장착 중':g.lk?' · 잠김':''}</small></button></div>`}
const gOre=g=>(CAT[g.c].rar+1)*6+g.lv*3+(g.st||0)*30;
const LKI='<svg class="lki" viewBox="0 0 16 18"><path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="8" width="12" height="9" rx="1.5" fill="currentColor"/></svg>';
function gBreak(L){const o=L.reduce((a,g)=>a+gOre(g),0),s=new Set(L.map(g=>g.u));META.ore+=o;META.inv=META.inv.filter(g=>!s.has(g.u));SYN=SYN.filter(u=>!s.has(u));sfx('coin');toast(`${L.length}개 분해 · 옥강 +${o}`);hubTab('arms')}
$('hpane').addEventListener('click',e=>{if(HT!=='arms')return;const t=e.target.closest('button');if(!t)return;const D=t.dataset,hk=META.sel.hk;
 if(D.gs){GSEL=+D.gs;const n=nwM().g,i=n.indexOf(GSEL);if(i>=0)n.splice(i,1);paneArms();if(innerWidth<760)document.querySelector('.arR').scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if(D.gh){META.sel.hk=D.gh;GSEL=null;hubTab('arms')}
 else if(D.gq){ARMF=D.gq;SYNM=0;SYN=[];const g=eqG(hk,D.gq);GSEL=g?g.u:null;paneArms()}
 else if(D.gx){delete META.hu[hk].eq[D.gx];hubTab('arms')}
 else if(D.gd){const g=META.inv.find(x=>x.u===+D.gd);if(!g||g.lk||equippedBy(g.u))return;if(CAT[g.c].rar>=3||g.lv)modal('무구 분해',gearLine(g)+`<p>옥강 ${gOre(g)}개를 얻는다. 되돌릴 수 없다.</p>`,[['분해',()=>{closeM();gBreak([g])},'red'],['취소',closeM]]);else gBreak([g])}
 else if(t.id==='arSyn'){SYNM=SYNM?0:1;SYN=[];paneArms()}
 else if(t.id==='arBest'){let n=0;SLOTS.forEach(s=>{const b=META.inv.filter(g=>{const y=equippedBy(g.u);return CAT[g.c].slot===s&&xCan(g,hk)&&(!y||y===hk)}).sort(gSort)[0],c=eqG(hk,s);if(b&&b!==c&&gPw(b)>gPw(c)){(META.hu[hk].eq=META.hu[hk].eq||{})[s]=b.u;n++}});sfx(n?'lvl':'click');toast(n?`${n}곳을 바꿔 장착했다`:'이미 가장 좋은 장착이다');hubTab('arms')}
 else if(t.id==='arCl'){const F=r=>META.inv.filter(g=>CAT[g.c].rar<=r&&!g.lv&&!g.lk&&!equippedBy(g.u)),B=[0,1,2].map(r=>[r,F(r)]).filter(([r,L],i,A)=>L.length&&(!r||L.length>F(r-1).length));
  modal('무구 정리',B.length?'<p style="margin:4px 0">고른 등급까지 한 번에 분해한다. 되돌릴 수 없다.</p><p class="mute">장착 중이거나 재련·잠금한 무구는 남는다.</p>':'<p>정리할 무구가 없다</p>',[...B.map(([r,L])=>[`${RAR[r]}${r?'까지':'만'} ${L.length}개 · 옥강 +${L.reduce((a,g)=>a+gOre(g),0)}`,()=>{closeM();gBreak(L)}]),['취소',closeM,'red']])}});
{const b=$('lTitle'),c=$('hMain'),f=()=>$('hExit').onclick();b.onclick=f;c.onclick=f}
setTimeout(nwLobby,0);
/* ================= v10.6: 검사 전용 무구 (막 보스만, 보스마다 정해진 부위) ================= */
// 보스 → 부위. 7종이 60막을 차례로 돌며 나온다
const BSLOT={red:'sword',white:'charm',flower:'haori',armor:'sword',snow:'charm',many:'haori',moon:'sword'};
const bossSlot=st=>st&&!st.endless?BSLOT[String(st.boss).split('_')[0]]||null:null;
const XDROP=[.08,.12,.17,.23,.3];// 난이도별 전용 확률, 하현·삭망 막은 +3%씩
const xRate=(st,d)=>XDROP[clamp(d|0,0,4)]+.03*(st.tier||0);
const XG={kaede:['홍염',['홍련도 카구츠치','불매화 하오리','불씨 구슬'],'홍련 각성이 6초에서 9초로 길어진다'],ren:['뇌광',['뇌명도 나루카미','번개무늬 하오리','천둥 북'],'질주를 세 번까지 이어 쓴다'],shizuku:['청류',['청류도 미나모','물결 하오리','물방울 목걸이'],'방울막이 9초가 아니라 5초마다 생긴다'],
 akane:['귀신뿔',['대태도 오니키리','귀면 갑주','부러진 귀신뿔'],'불굴로 버티는 횟수가 한 번 늘어난다'],genzo:['질풍',['질풍도 하야테','바람깃 망토','매 깃털'],'바람길이 탄을 흩는 확률이 두 배가 된다'],yuki:['빙화',['빙화도 시라유키','눈꽃 무녀복','얼음꽃 비녀'],'얼음 발자국이 1.5배 넓어지고 피해가 두 배가 된다'],
 haru:['벚고양이',['약사 석장','벚꽃 기모노','고양이 방울'],'고양이가 두 배 자주 구슬을 물어 오고 체력 2를 채운다'],kage:['그믐',['그믐 쌍쿠나이','밤그림자 닌자복','여우 가면'],'암살 첫 일격이 2.5배에서 3.5배가 된다'],tsubaki:['혼불',['혼불 등롱대','혼불 무녀복','푸른 혼불 등'],'백귀야행에 필요한 영혼이 25개에서 15개로 준다']};
RAR.push('전용');RCOL.push('#ff7f5c');
Object.assign(PROC,{x_sword:'베기·고유 기술 피해 +25%',x_haori:'받는 피해 -12%',x_charm:'오의 게이지가 20% 빨리 찬다'});
const XID={};
{const A=n=>AFX.findIndex(a=>a[0]===n),V={sword:[['might',.14],['crit',.08],['area',.09]],haori:[['maxhp',.2],['armor',1.6],['speed',.08]],charm:[['cooldown',.09],['duration',.13],['luck',.15]]},E={kaede:'might',ren:'speed',shizuku:'regen',akane:'maxhp',genzo:'speed',yuki:'area',haru:'greed',kage:'crit',tsubaki:'duration'},EV={might:.08,speed:.06,regen:.35,maxhp:.12,area:.08,greed:.14,crit:.06,duration:.1};
 HK.forEach((h,hi)=>{const[s,N,t]=XG[h];SETS['x_'+h]=[s,'오의 피해 +30%',t];SLOTS.forEach((sl,k)=>{const i=CAT.length;XID[h+sl]=i;CAT.push({i,slot:sl,rar:5,own:h,set:'x_'+h,name:N[k],proc:'x_'+sl,af:[...V[sl],[E[h],EV[E[h]]]].map(([n,v])=>[A(n),v])});GIX.push([hi,k,1])})})}
const xCan=(g,hk)=>{const o=CAT[g.c].own;return!o||o===hk};
const xHas=(hk,sl)=>META.inv.some(g=>g.c===XID[hk+sl])||(G&&!G.over&&(G.bag||[]).some(g=>g.c===XID[hk+sl]));
const x3=h=>!!(P&&P['s3_x_'+h]);

// ---------- 떨어뜨리기: 정예는 한 판 3~5개, 보스는 정해진 부위 ----------
const gBonus=()=>G.si*3+(G.diff>3?32:G.diff*10)+(P.luck-1)*20;
rollGear=function(bonus,sl){const x=R()*100-bonus,rar=x<1.5?4:x<7?3:x<22?2:x<50?1:0;let L=CAT.filter(c=>c.rar===rar&&(!sl||c.slot===sl));return{u:META.uid++,c:pick(L).i,lv:0,ex:[]}};
function dropPut(g,x,y,r){(G.bag=G.bag||[]).push(g);const a=R()*6.28;G.pk.push({k:'gear',g,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.7,t0:G.t})}
// 남은 정예 수를 세어 정한 개수를 고르게 나눠 떨어뜨린다
function dropElite(e){if(!G||G.tut)return;if(G.eqN===undefined){G.eqN=3+Math.floor(R()*3)+(G.arc==='hundred'?2:0);G.eqD=0}const rem=G.eqN-G.eqD;if(rem<=0)return;
 const k=(G.arc==='hundred'?2:1)+(G.diff>=2?1:0),left=1+G.en.filter(o=>o!==e&&o.elite&&!o.dead).length+G.eliteT.length*k,q=rem/left;let n=Math.floor(q);if(R()<q-n)n++;n=Math.min(n,rem);for(let i=0;i<n;i++){G.eqD++;dropPut(rollGear(gBonus()),e.x,e.y,46)}}
function dropBoss(b){if(!G||G.tut)return;const sl=bossSlot(G.st);for(let i=0;i<2;i++)dropPut(rollGear(gBonus(),sl),b.x,b.y,75);
 if(sl&&!xHas(G.hk,sl)&&R()<xRate(G.st,G.diff)){dropPut({u:META.uid++,c:XID[G.hk+sl],lv:0,ex:[]},b.x,b.y,20);G.dq.push({t:.4,f:()=>{sfx('evo');msg(`전용 무구 · ${CAT[XID[G.hk+sl]].name}`,3)}})}}
{const h0=hurt;hurt=function(d){h0(P.p_x_haori?d*(1-P.p_x_haori):d)}}
{const r0=runStats;runStats=function(){const S=r0();if(S.p_x_charm){S.ultc+=S.p_x_charm;if(S.base)S.base.ultc+=S.p_x_charm}return S}}

// ---------- 출진 화면: 이 막에서 노릴 부위와 확률 ----------
{const p0=paneGo;paneGo=function(){p0();const hk=META.sel.hk,d=difOpen(META.sel.diff)?META.sel.diff:0;$('hpane').querySelectorAll('.scl[data-si]').forEach(c=>{const st=ST[+c.dataset.si],sl=bossSlot(st),b=c.querySelector('.bossl');if(!sl||!b)return;const i=XID[hk+sl],g=xOwn(hk,sl),own=xDone(hk,sl),ms=xMiss(hk,sl);b.insertAdjacentHTML('afterend',`<div class="xdr ${own?'own':''}"><span class="gt" style="--rc:${RCOL[5]}">${gIc(i,34)}</span><div><small>${HU[hk].n} 전용 ${SLOTN[sl]}</small><b>${CAT[i].name} ${g?gStar(g):''}</b>${own?'':`<small>${ms>=XPN-1?'다음에 반드시 나온다':`늦어도 ${XPN-ms}번 안에`} · ${g?'별 각성':'첫 획득'}</small>`}</div><em>${own?'완성':Math.round(xNow(hk,sl,st,d)*100)+'%'}</em></div>`)});nwPane('go')}}
/* ================= v10.7: 전용 무구 확정 획득 · 별 각성 · 무구 잠금 ================= */
const XPN=10,XST=5;// 같은 부위를 10번 안에 반드시, 별은 다섯 개까지
const xOwn=(hk,sl)=>META.inv.find(g=>g.c===XID[hk+sl])||null;
const xDone=(hk,sl)=>{const g=xOwn(hk,sl);return!!g&&(g.st||0)>=XST};
const xMiss=(hk,sl)=>((META.xms=META.xms||{})[hk+sl])|0;
const xNow=(hk,sl,st,d)=>xMiss(hk,sl)>=XPN-1?1:Math.min(1,xRate(st,d)*(1+.25*xMiss(hk,sl)));
const X_EF={sword:[.25,.04],haori:[.12,.02],charm:[.2,.04]};
const xEf=(sl,s)=>X_EF[sl][0]+X_EF[sl][1]*(s||0);
const xTx=(sl,s)=>{const v=Math.round(xEf(sl,s)*100);return sl==='sword'?`베기·고유 기술 피해 +${v}%`:sl==='haori'?`받는 피해 -${v}%`:`오의 게이지가 ${v}% 빨리 찬다`};
const gProc=g=>{const c=CAT[g.c];return c.own?xTx(c.slot,g.st):PROC[c.proc]};
const gStar=g=>CAT[g.c].own&&g.st?'<i class="gst">'+'★'.repeat(g.st)+'</i>':'';
dropBoss=function(b){if(!G||G.tut)return;const sl=bossSlot(G.st);for(let i=0;i<2;i++)dropPut(rollGear(gBonus(),sl),b.x,b.y,75);if(!sl||xDone(G.hk,sl))return;const k=G.hk+sl,p=xNow(G.hk,sl,G.st,G.diff);META.xms=META.xms||{};
 if(R()<p){META.xms[k]=0;const up=xOwn(G.hk,sl);dropPut({u:META.uid++,c:XID[k],lv:0,ex:[],lk:1},b.x,b.y,20);G.dq.push({t:.4,f:()=>{sfx('evo');msg(up?`${CAT[XID[k]].name} · 별 ${(up.st||0)+1}개로 각성`:`전용 무구 · ${CAT[XID[k]].name}`,3)}})}
 else{META.xms[k]=xMiss(G.hk,sl)+1;const n=XPN-META.xms[k];G.dq.push({t:3,f:()=>msg(`전용 ${SLOTN[sl]} 확정까지 ${n}번`,1.6)})}saveM()};
// 결과 정산: 이미 가진 전용은 별로 합친다
function gearTake(g){const M=META,o=CAT[g.c].own&&M.inv.find(x=>x.c===g.c);if(o){if((o.st||0)<XST)o.st=(o.st||0)+1;else M.ore+=gOre(o);o.lk=1;nwAdd(o);return{...o,up:1}}nwAdd(g);M.inv.push(g);return g}
{const c0=$('hpane');c0.addEventListener('click',e=>{const t=HT==='arms'&&e.target.closest('[data-lk]');if(!t)return;const g=META.inv.find(x=>x.u===+t.dataset.lk);if(!g)return;g.lk=g.lk?0:1;if(g.lk)SYN=SYN.filter(u=>u!==g.u);toast(g.lk?'잠금 · 분해와 합성에서 보호':'잠금 해제');saveM();paneArms()})}
/* ================= v11.0: 작은 적 키우기 · 박쥐 새 그림 ================= */
// 작은 적일수록 더 많이 (이미 큰 혈귀·무사·거구귀는 그대로). 맞는 범위도 그림과 함께 커진다
{const Z={lesser:1.13,wisp:1.02,crawler:1.38,fox:1.52,spider:1.56,caster:1.18,ghost:1.14,snow:1.17,charger:1.26,splitter:1.22};for(const k in Z)if(S3E[k])S3E[k].sc=Math.max(S3E[k].sc,Z[k])}
const BATW=142,BATH=[46,29];// 그림 너비(월드), 맞는 범위 반지름
{const s0=spawnE;spawnE=function(t,x,y,el){const n=G.en.length;s0(t,x,y,el);if(t==='bat')for(let i=n;i<G.en.length;i++){const e=G.en[i];if(e.type!=='bat')continue;const k=e.elite?1.7:1;e.bz=k;e.hw=BATH[0]*k;e.hh=BATH[1]*k}}}
{const p0=preV9;preV9=function(st,hk){return[...p0(st,hk),'bt_']}}
// 날갯짓 6장. 그림은 오른쪽을 보고 있다
function batDraw(e,T){const im=img('bt_'),k=e.bz||1,C=im.naturalWidth/6,W=BATW*k,fz=e.s.frz||G.frozenT>0,u=fz?2:Math.floor((T*2.6+e.ph*.9)*6)%6,f=G.px<e.x-6?-1:G.px>e.x+6?1:(e.bf||1);e.bf=f;let ox=0,oy=fz?0:Math.sin((T*2.6+e.ph*.9)*TAU)*-5*k-8*k,rot=f*.07;
 if(e.rc>0){const q=e.rc/.16;ox+=Math.cos(e.ra||0)*9*q;oy+=Math.sin(e.ra||0)*4*q;rot+=(Math.cos(e.ra||0)>0?1:-1)*.25*q}
 if(e.elite&&!META.opt.lowfx){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.32;cx.drawImage(glowSpr('rgba(255,120,30,.8)',96),e.x-W*.6,e.y-W*.6,W*1.2,W*1.2);cx.restore()}
 const D=(fr)=>{const s=fz?batFz(im):im;cx.drawImage(s,fr*C,0,C,C,-W/2,-W/2,W,W)};
 cx.save();cx.translate(e.x+ox,e.y+oy);cx.rotate(rot);cx.scale(f,1);D(u);if(e.fl>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.6;D(u)}cx.restore();
 const s=e.s;if(s.burn&&R()<.35)addP('ember',e.x+rr(-e.r,e.r),e.y,rr(-10,10),-40,.6,3,'#ff7a2a');if(s.shock&&R()<.25)addP('spark',e.x+rr(-16,16),e.y+rr(-16,16),rr(-80,80),rr(-80,80),.15,3,'#fff27a');if(s.bleed&&R()<.1)addP('drop',e.x,e.y,rr(-20,20),-20,.5,2,'#c8102a');
 if(s.mark){cx.save();cx.translate(e.x,e.y-30*k);cx.rotate(T*2);cx.strokeStyle='#ff3a3a';cx.lineWidth=1.5;cx.strokeRect(-6,-6,12,12);cx.restore()}
 if(e.elite){cx.fillStyle='#000a';cx.fillRect(e.x-26,e.y-44*k,52,5);cx.fillStyle='#ffcc33';cx.fillRect(e.x-26,e.y-44*k,52*e.hp/e.mhp,5)}}
let BTF=null;function batFz(im){if(BTF)return BTF;const c=mk(im.naturalWidth,im.naturalHeight),x=c.getContext('2d');x.filter='saturate(.2) brightness(1.6)';x.drawImage(im,0,0);return BTF=c}

/* ================= 저장 ================= */
let META;
function freshM(){const hu={};HK.forEach(k=>hu[k]={have:k==='kaede',lv:1,xp:0,awk:0,eq:{}});
 return{v:1,gold:0,ore:0,stones:0,trn:{},hu,inv:[],uid:1,clr:{},clrD:{},st:{kills:0,gold:0,best:0,endless:0,evo:0,maxlv:0,leg:0,nm:0,ult:0,boss:0,heal:0,runs:0,time:0},ach:{},arcs:['fire','water','lamp'],evos:{},fus:{},seenG:{},
  opt:{manual:false,voice:true,nums:true,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,flash:!matchMedia('(prefers-reduced-motion:reduce)').matches,lowfx:false,autoaim:true},snd:{bv:.5,sv:.7,vv:.8,on:true},sel:{si:0,hk:'kaede',diff:0,arc:null,chal:null}}}
function loadM(){try{const s=localStorage.getItem(saveKey());if(s){const m=JSON.parse(s);if(m.v===1)return Object.assign(freshM(),m)}}catch(e){}return freshM()}
function saveM(){META.ts=Date.now();try{localStorage.setItem(saveKey(),JSON.stringify(META))}catch(e){}cldPush()}
function metaInit(){window.__zoom=(META.opt&&META.opt.zoom)||.9;window.__tilt=(META.opt&&META.opt.tilt)||45;resize();META.keys=Object.assign({...KB},META.keys||{});if((META.kbv||0)<3){META.keys={...KB};META.kbv=3;saveM()}if(META.keys.mode==='q'||META.keys.mode==='e')META.keys.mode='r';for(const a of['uq','ue'])for(const o in META.keys)if(o!==a&&META.keys[o]===KB[a]&&o!=='mode')META.keys[o]='';Object.assign(AU,{on:META.snd.on,bv:META.snd.bv,sv:META.snd.sv,vv:META.snd.vv});}
META=loadM();metaInit();setTimeout(cldInit,400);setTimeout(accUi,0);
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
function checkAch(){ACH.forEach(([id,n,,f,g,un])=>{if(!META.ach[id]&&f(META)){META.ach[id]=1;META.gold+=g||0;if(un&&META.hu[un])META.hu[un].have=true;toast(`업적: ${n}${g?` (금화 +${g})`:''}`)}});HK.forEach(k=>{if(k==='kaede')META.hu[k].have=true})}

/* ================= 무구 ================= */
function gearStats(g){const c=CAT[g.c],m=gMul(g);return c.af.concat(g.ex||[]).map(([ai,v])=>{const A=AFX[ai];return`${A[1]} +${A[3]==='%'?Math.round(v*m*100)+'%':(v*m).toFixed(1)}`}).join(' · ')}
function gearLine(g,btns=''){const c=CAT[g.c];return`<div class="up" style="grid-template-columns:40px minmax(0,1fr) auto"><span class="ico rar${c.rar}" style="width:36px;height:36px;font-size:18px;border-color:currentColor">${c.slot==='sword'?'刀':c.slot==='haori'?'衣':'符'}</span><div><b class="rar${c.rar}">${esc(c.name)}${g.lv?' +'+g.lv:''}</b> <span class="mute">${RAR[c.rar]} ${SLOTN[c.slot]}${c.set?' · '+SETS[c.set][0]+' 세트':''}</span><div class="mute">${gearStats(g)}${c.proc?' · <span style="color:#ffd27a">'+PROC[c.proc]+'</span>':''}</div></div><div class="row" style="flex-direction:column;gap:4px">${btns}</div></div>`}
const refC=g=>({gold:Math.round(80*(g.lv+1)*(CAT[g.c].rar+1)),ore:Math.round(4*(g.lv+1)*(CAT[g.c].rar+1))});
function refine(g){const c=refC(g);if(META.gold<c.gold||META.ore<c.ore)return toast('금화나 옥강이 모자라요.');META.gold-=c.gold;META.ore-=c.ore;const ok=R()<Math.max(.3,1-g.lv*.05);if(!ok){sfx('hurt');toast('재련 실패… 재료만 사라졌다.');return}g.lv++;sfx('lvl');
 if(g.lv%5===0){const ai=Math.floor(R()*AFX.length);g.ex=g.ex||[];g.ex.push([ai,+(AFX[ai][2]*(1+CAT[g.c].rar*.3)).toFixed(3)]);toast(`각성! 새 속성 「${AFX[ai][1]}」`);sfx('evo')}else toast(`재련 성공 +${g.lv}`)}
function equippedBy(u){return HK.find(k=>Object.values(META.hu[k].eq||{}).includes(u))}

/* ================= 본부 ================= */
let HT='go',ARMF='all',SYN=[];
const HTN={go:'출진',hunt:'검사',pet:'펫',train:'수련',arms:'무구고',book:'기록',opt:'설정'};
function lobbyHero(){const hk=META.hu[META.sel.hk].have?META.sel.hk:'kaede',h=HU[hk];$('lHero').style.backgroundImage='none';$('lHero').innerHTML=`<div class="hi" style="background-image:url(img/${h.img.replace('h_','q_')}.webp)"></div><div class="nm"><small>${h.t}</small>${h.n}</div>`}
function hubTab(t){HT=t;$('hres').innerHTML=`<span>금화 <b>${META.gold.toLocaleString()}</b></span><span>옥강 <b>${META.ore}</b></span><span>각성석 <b>${META.stones}</b></span>`;
 const bgs={go:'b_sakura',hunt:'b_village2',train:'b_temple',arms:'b_lake',book:'b_snowman',opt:'b_bamboo2'};$('hubBg').style.backgroundImage=`url(img/${bgs[t]||'b_sakura'}.webp)`;bgm('hub');
 if(t==='lobby'||!HTN[t]){$('hpanel').classList.remove('on');lobbyHero();saveM();return}
 $('hpanel').classList.add('on');$('hTitle').textContent=HTN[t];
 ({go:paneGo,pet:panePet,hunt:paneHunt,train:paneTrain,arms:paneArms,book:paneBook,opt:paneOpt}[t])();const h3=$('hpane').querySelector('h3');if(h3&&h3===$('hpane').firstElementChild)h3.remove();$('hpane').scrollTop=0;saveM()}
const stOpen=i=>actOpen(i);
const difOpen=d=>d>=0&&d<DIF.length;
function paneGoOld(){const S=META.sel,hk=META.hu[S.hk].have?S.hk:'kaede';S.hk=hk;
 $('hpane').innerHTML=`<h3>출진</h3>
 <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${ST.map((s,i)=>{const op=stOpen(i);return`<div class="stg ${op?'':'lock'} ${S.si===i?'sel':''}" data-si="${i}" style="background-image:url(img/${s.bg}.webp)"><div class="t"><h4>${s.n}</h4><div class="mute" style="max-width:260px">${op?esc(s.d):'🔒'}</div>
  <div class="row" style="margin-top:6px">${META.clr[s.id]?`<span class="seal">淨</span><span class="mute">최고 ${DIF[(META.clrD[s.id]||1)-1].n}</span>`:''}<span class="mute">칠야귀: ${BOSS[s.boss].n}</span></div></div></div>`}).join('')}</div>
 <div class="card" style="margin-top:14px"><div class="row sb"><b>검사</b><button data-goh="1" style="min-height:32px">변경</button></div><div class="row" style="margin-top:6px;flex-wrap:nowrap"><div class="ico" style="width:56px;height:56px;background:url(img/f_${cosN(hk)}.webp) center/cover"></div><div><b class="serif" style="font-size:22px">${HU[hk].n}</b> <span class="mute">${HU[hk].t} · 숙련 ${META.hu[hk].lv} · 각성 ${META.hu[hk].awk}/3</span><div class="mute">시작 기술 「${WP[HU[hk].w].n}」 · ${HU[hk].bd}</div></div></div></div>
 <div class="card" style="margin-top:10px"><b>난이도</b><div class="difs">${DIF.map((d,i)=>`<button data-df="${i}" class="${S.diff===i?'on':''}" style="--dc:${d.col}"><b>${d.n}${(META.clrD[ST[S.si].id]||0)>i?' ✓':''}</b><i>금화 ×${d.gold}</i></button>`).join('')}</div><p class="difd" style="--dc:${DIF[S.diff].col}">${DIF[S.diff].d}<span>적 체력 ×${DIF[S.diff].hp} · 받는 피해 ×${DIF[S.diff].dmg}</span></p></div>
 <div class="card" style="margin-top:10px"><b>비전 두루마리</b> <span class="mute">${META.arcs.length}/${AK.length}</span><div class="row" style="margin-top:6px"><button data-arc="" style="${!S.arc?'border-color:#d9a441':''}">없음</button>${AK.map(k=>META.arcs.includes(k)?`<button data-arc="${k}" title="${esc(ARC[k][1])}" style="${S.arc===k?'border-color:#d9a441;box-shadow:0 0 0 2px #d9a441':''}">${ARC[k][0]}</button>`:'').join('')}</div>${S.arc?`<p class="mute" style="margin:6px 0 0">${ARC[S.arc][1]}</p>`:''}</div>
 <div class="card" style="margin-top:10px"><b>도전 의뢰</b> <span class="mute">${META.clr.s2?'':'🔒 2막'}</span>${META.clr.s2?`<div class="row" style="margin-top:6px"><button data-ch="" style="${!S.chal?'border-color:#d9a441':''}">없음</button>${CHAL.map(c=>`<button data-ch="${c[0]}" title="${esc(c[2])}" style="${S.chal===c[0]?'border-color:#d9a441;box-shadow:0 0 0 2px #d9a441':''}">${(META.chal||{})[c[0]]?'✔ ':''}${c[1]}</button>`).join('')}</div>${S.chal?`<p class="mute" style="margin:6px 0 0">${CHAL.find(c=>c[0]===S.chal)[2]} · 보상 금화 ${CHAL.find(c=>c[0]===S.chal)[4]}</p>`:''}`:''}</div>
 <div class="row" style="margin-top:16px"><button class="red" id="goRun" style="font-size:20px;min-width:220px;min-height:56px">출진 — ${esc(ST[S.si].n)}</button></div>`}
function treeHtml(hk){return`<div class="tree">${HTR[hk].map((B,b)=>`<div class="tb" style="--tc:${HU[hk].col}"><h4>${B[0]}</h4><p>${B[1]}</p>${['a','b'].map((j,i)=>{const k=hk+b+j,W=WP[k],ev=(META.evos||{})[k];return`<div class="tn">${wIco(k,48)}<div><b>${W.n}</b>${i?'<small>앞 기술 Lv 3</small>':''}<span>${W.d}</span><em class="${ev?'on':''}">최종기 「${W.ev}」 · ${PS[W.p].n}</em></div></div>`}).join('<i class="ta"></i>')}</div>`).join('')}</div>`}
function paneHunt(){const S=META.sel,hk=S.hk,h=HU[hk],m=META.hu[hk],awC=[[3,800],[6,2500],[12,6000]][m.awk]||null;
 $('hpane').innerHTML=`<h3>검사</h3><div class="grid hcards">${HK.map(k=>{const mm=META.hu[k];return`<div class="hc ${mm.have?'':'lock'} ${k===hk?'sel':''}" data-hk="${k}" style="background-image:url(img/${HU[k].img}.webp)"><div class="n"><b>${HU[k].n}</b><span class="mute">${mm.have?`숙련 ${mm.lv} · 각성 ${mm.awk}`:'잠김: '+HU[k].un}</span></div></div>`}).join('')}</div>
 <div class="card" style="margin-top:14px;display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);gap:16px"><div style="aspect-ratio:3/4;border-radius:8px;background:url(img/${h.img}.webp) top/cover"></div><div>
 <h3>${h.n} <span class="mute" style="font-size:14px">${h.t}</span></h3><p style="margin:4px 0">${esc(h.bio)}</p>
 <div class="abil"><b>특수 능력 「${ABIL[hk][0]}」</b><span>${ABIL[hk][1]}</span></div><div class="mute">타고난 힘: ${h.bd} · 고유 기술 「${UQ[hk].q.n}」「${UQ[hk].e.n}」</div><div class="mute">오의 「${h.ult[0]} · ${h.ult[1]}」</div>
 <div style="margin-top:8px">숙련 Lv ${m.lv} <span class="mute">(레벨당 공격 +1.5%, 체력 +1%)</span><div class="bar"><i style="width:${(m.xp/(m.lv*400)*100)}%"></i></div></div>
 <div style="margin-top:10px"><b>각성</b> ${AWK.map((a,i)=>`<div class="mute" style="${m.awk>i?'color:#ffd27a':''}">${m.awk>i?'◆':'◇'} ${i+1}단계 「${a[0]}」 ${i===2?a[1].replace('짝 무기',WP[AWK2[hk]].n):a[1]}</div>`).join('')}
 ${m.have&&awC?`<button class="gold" id="awk" style="margin-top:6px" ${META.stones>=awC[0]&&META.gold>=awC[1]?'':'disabled'}>${m.awk+1}단계 각성 (각성석 ${awC[0]}, 금화 ${awC[1]})</button>`:''}</div>
 <div style="margin-top:10px"><b>장비</b>${SLOTS.map(sl=>{const g=META.inv.find(x=>x.u===(m.eq||{})[sl]);return g?gearLine(g,`<button data-uneq="${sl}" style="min-height:32px">해제</button>`):`<div class="up"><span class="ico" style="opacity:.4">${sl==='sword'?'刀':sl==='haori'?'衣':'符'}</span><span class="mute">${SLOTN[sl]} 비어 있음 · 무구고에서 장착</span><span></span></div>`}).join('')}
 ${(()=>{const sc={};SLOTS.forEach(sl=>{const g=META.inv.find(x=>x.u===(m.eq||{})[sl]);if(g&&CAT[g.c].set)sc[CAT[g.c].set]=(sc[CAT[g.c].set]||0)+1});return Object.entries(sc).map(([s,n])=>`<div class="mute" style="color:#ffd27a">${SETS[s][0]} 세트 ${n}/3 · 2세트: ${SETS[s][1]}${n>=3?' · 3세트: '+SETS[s][2]:''}</div>`).join('')})()}</div>
 ${m.have?`<button class="red" id="pickH" style="margin-top:10px">이 검사로 출진</button>`:''}</div></div><div class="card" style="margin-top:12px"><b>${h.n}의 기술 트리</b> <span class="mute">한 판에 기술 4개까지 · 같은 갈래 둘을 모으면 통달, 둘 다 최종기면 극의</span>${treeHtml(hk)}</div>`}
function paneTrain(){const cost=(k,base)=>Math.round(base*((META.trn[k]||0)+1)*(1+.08*Object.values(META.trn).reduce((a,b)=>a+b,0)));
 $('hpane').innerHTML=`<h3>수련</h3><div class="card">${TRN.map(([k,n,d,mx,b])=>{const lv=META.trn[k]||0,c=cost(k,b);return`<div class="up"><span class="ico">${n[0]}</span><div><b>${n}</b> <span class="pips">${'◆'.repeat(lv)}${'◇'.repeat(mx-lv)}</span><div class="mute">${d}</div></div><button data-trn="${k}" ${lv>=mx||META.gold<c?'disabled':''}>${lv>=mx?'완성':'금화 '+c}</button></div>`}).join('')}
 <div class="row" style="margin-top:10px"><button id="trnR">초기화</button></div></div>`}
function paneArms(){const list=META.inv.filter(g=>ARMF==='all'||CAT[g.c].slot===ARMF).sort((a,b)=>CAT[b.c].rar-CAT[a.c].rar||b.lv-a.lv),hk=META.sel.hk,col=Object.keys(META.seenG||{}).length;
 $('hpane').innerHTML=`<h3>무구고</h3><p class="mute">도감 ${col}/${CAT.length}</p>
 <div class="row" style="margin:8px 0"><button data-af="all">전체 ${META.inv.length}</button><button data-af="sword">검</button><button data-af="haori">하오리</button><button data-af="charm">부적</button><span class="mute">장착 대상: ${HU[hk].n}</span>${SYN.length?`<button class="gold" id="synGo" ${SYN.length===3?'':'disabled'}>합성 (${SYN.length}/3)</button><button id="synX">합성 취소</button>`:''}</div>
 <div class="card">${list.length?list.map(g=>{const by=equippedBy(g.u),c=refC(g);return gearLine(g,`<button data-eq="${g.u}" style="min-height:30px">${by?HU[by].n+' 착용':'장착'}</button><button data-ref="${g.u}" style="min-height:30px" ${g.lv>=15?'disabled':''}>재련 ${g.lv>=15?'완료':`${c.gold}금·${c.ore}옥`}</button><button data-syn="${g.u}" style="min-height:30px;${SYN.includes(g.u)?'border-color:#d9a441':''}" ${by?'disabled':''}>합성 선택</button><button data-dis="${g.u}" style="min-height:30px" ${by?'disabled':''}>분해</button>`)}).join(''):'<p class="mute">무구 없음</p>'}</div>
 <div class="card" style="margin-top:12px"><b>세트 효과</b>${SK.map(s=>`<div class="mute"><span style="color:#ffd27a">${SETS[s][0]}</span> · 2세트: ${SETS[s][1]} · 3세트: ${SETS[s][2]}</div>`).join('')}</div>
 <div class="card" style="margin-top:12px"><b>무구 도감</b><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;margin-top:6px;font-size:12px">${CAT.map(c=>(META.seenG||{})[c.i]?`<span class="rar${c.rar}">${esc(c.name)}</span>`:'<span class="mute">？？？</span>').join('')}</div></div>`}
function paneBook(){const got=ACH.filter(a=>META.ach[a[0]]).length;
 $('hpane').innerHTML=`<h3>기록</h3>
 <div class="card"><b>업적 ${got}/${ACH.length}</b>${ACH.map(([id,n,d,,g])=>`<div class="up" style="grid-template-columns:30px 1fr auto;${META.ach[id]?'':'opacity:.5'}"><span class="seal" style="font-size:12px">${META.ach[id]?'達':'未'}</span><div><b>${n}</b><div class="mute">${d}</div></div><span class="mute">${g?'금화 '+g:''}</span></div>`).join('')}</div>
 <div class="card" style="margin-top:10px"><b>기술 도감</b> <span class="mute">전용 기술 54 · 최종기 54 · 비급 12 · 연계 9 · 비전 20 · 오의 9</span>
  <div class="mute" style="margin-top:6px">${HK.map(h=>`<b style="color:${HU[h].col}">${HU[h].n}</b> ${HWK[h].map(k=>(META.evos||{})[k]?`<span style="color:#ffd27a">${WP[k].n}→${WP[k].ev}</span>`:WP[k].n).join(' · ')}`).join('<br>')}</div>
  <div style="margin-top:8px"><b>연계 반응</b><div class="mute">${REACT.map(r=>`${r[0]} · ${r[1]} → ${r[2]}`).join('<br>')}</div></div></div>
 <div class="card" style="margin-top:10px"><b>통계</b><div class="mute">출진 ${META.st.runs||0}회 · 누적 처치 ${META.st.kills} · 칠야귀 처치 ${META.st.boss||0} · 최장 생존 ${fmt(META.st.best)} · 끝없는 밤 ${fmt(META.st.endless||0)} · 오의 ${META.st.ult||0}회 · 누적 금화 ${META.st.gold} · 누적 플레이 ${Math.floor((META.st.time||0)/60)}분</div></div>
 <div class="card" style="margin-top:10px"><b>이야기 다시 보기</b><div class="row" style="margin-top:6px">${ST.map(s=>META.clr[s.id]&&STORY[s.id]?`<button data-story="${s.id}">${s.n}</button>`:'').join('')||'<span class="mute">막을 정화하면 열립니다.</span>'}</div></div>`}
function optHtml(){const o=META.opt;return`<div class="card" style="margin-top:10px"><div class="row"><label style="width:70px">음악</label><input type="range" id="oB" min="0" max="1" step=".05" value="${AU.bv}" style="flex:1"></div><div class="row"><label style="width:70px">효과음</label><input type="range" id="oS" min="0" max="1" step=".05" value="${AU.sv}" style="flex:1"></div><div class="row"><label style="width:70px">음성</label><input type="range" id="oV" min="0" max="1" step=".05" value="${AU.vv}" style="flex:1"></div>
 <div class="row"><label style="width:70px">시야</label><input type="range" id="oZoom" min=".6" max="1.2" step=".05" value="${o.zoom||.9}" style="flex:1;direction:rtl"></div>
 <div class="row"><label style="width:70px">기울기</label><input type="range" id="oTilt" min="35" max="90" step="1" value="${o.tilt||45}" style="flex:1" aria-label="시점 기울기"><b id="oTiltV" style="width:38px;text-align:right">${o.tilt||45}°</b></div>
 <div class="row" style="justify-content:flex-end"><span class="mute" style="flex:1">낮을수록 비스듬히</span>${[[38,'낮게'],[45,'기본'],[65,'높게'],[90,'바로 위']].map(([d,n])=>`<button data-tilt="${d}">${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:6px"><span class="mute" style="flex:1">자동 공격 대상</span>${[['near','가까운 적'],['strong','강한 적']].map(([k,n])=>`<button data-tg="${k}" style="${TGT()===k?'border-color:#d9a441':''}">${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:6px">${[['manual',`수동 조작 (${kl(META.keys.mode||'t')}로 전환)`],['voice','대사 낭독'],['nums','피해 숫자'],['shake','화면 흔들림'],['flash','번쩍임 효과'],['fixq','화질 자동 조절 끄기'],['lowfx','저사양 모드'],['fps','프레임 표시'],['vox','공격 기합'],['autoaim','근접 기술 자동 조준'],['hitbox','판정 표시']].map(([k,n])=>`<button data-opt="${k}" style="${o[k]?'border-color:#d9a441':''}">${n} ${o[k]?'켬':'끔'}</button>`).join('')}<button id="oMute">${AU.on?'소리 끄기':'소리 켜기'}</button></div></div>`}
function bindOpt(){const sv=()=>{META.snd={on:AU.on,bv:AU.bv,sv:AU.sv,vv:AU.vv};auVol();saveM()};$('oB').oninput=e=>{AU.bv=+e.target.value;sv()};$('oS').oninput=e=>{AU.sv=+e.target.value;sv()};$('oV').oninput=e=>{AU.vv=+e.target.value;sv();kiai(300,'a',.25,.5)};
 {const z=$('oZoom');if(z)z.oninput=()=>{peek();setZoom(+z.value)};const t=$('oTilt');if(t){t.oninput=()=>setTilt(+t.value);document.querySelectorAll('[data-tilt]').forEach(b=>b.onclick=()=>{t.value=b.dataset.tilt;setTilt(+t.value);sfx('click')})}}
 document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const k=b.dataset.opt;META.opt[k]=!META.opt[k];saveM();b.textContent=b.textContent.replace(/켬|끔$/,META.opt[k]?'켬':'끔');b.style.borderColor=META.opt[k]?'#d9a441':''});$('oMute').onclick=e=>{auInit();AU.on=!AU.on;sv();e.target.textContent=AU.on?'소리 끄기':'소리 켜기'};bindKeys()}
function paneOpt(){const code=enc(META),d=new Date(),fn=`yahwa_save_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.txt`;
 $('hpane').innerHTML=`<h3>설정 · 저장</h3>${accHtml()}${optHtml()}<div class="card" style="margin-top:10px"><b>단축키</b>${keysHtml()}</div><div class="card" style="margin-top:10px"><b>저장</b><textarea id="oCode" readonly>${code}</textarea>
 <div class="row" style="margin-top:8px"><button class="red" id="oCopy">코드 복사</button><button id="oDl">파일로 저장</button></div>
 <b style="display:block;margin:10px 0 4px">불러오기</b><textarea id="oIn"></textarea><div class="row" style="margin-top:6px"><input type="file" id="oFile" accept=".txt"><button id="oLoad">불러오기</button><button id="oReset">기록 삭제</button></div></div>
 <div class="card" style="margin-top:10px"><b>정보</b><div class="mute">그림: Google Flow(AI 생성) · 배경 일부 Pixabay<br>음악 악기: FluidR3 GM (Frank Wen, CC BY 3.0) · 효과음: @fastmotion/sfx (CC0)<br>대사 음성: Supertonic 3 음성 합성</div></div>`;
 accBind();bindOpt();$('oCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('복사 완료')}catch(e){$('oCode').select();try{document.execCommand('copy');toast('복사 완료')}catch(_){toast('복사 실패')}}};
 $('oDl').onclick=async()=>{if(!DLS){const u=URL.createObjectURL(new Blob([code],{type:'text/plain'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('저장 완료');return}try{await DLS.save({filename:fn,data:code});toast('저장 완료')}catch(e){toast('취소')}};
 $('oFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>$('oIn').value=r.result;r.readAsText(f)};
 $('oLoad').onclick=()=>{try{const m=dec($('oIn').value);if(m.v!==1)throw 0;META=Object.assign(freshM(),m);saveM();toast('불러오기 완료');hubTab('opt')}catch(e){toast('잘못된 코드')}};
 $('oReset').onclick=()=>modal('저장 지우기','모든 진행이 사라집니다. 되돌릴 수 없어요.',[['지우기',()=>{META=freshM();runClr();saveM();closeM();hubTab('go')},'red'],['취소',closeM]])}
document.querySelectorAll('#hub [data-h]').forEach(b=>b.onclick=()=>{sfx('click');hubTab(b.dataset.h)});
$('hBack').onclick=()=>{sfx('click');hubTab('lobby')};$('hExit').onclick=()=>{sfx('click');show('title');bgm('title')};
$('bQuit').onclick=()=>{if(!G||G.over)return;if(!G.paused){G.paused=true}modal('나가기','<p style="font-size:18px;margin:4px 0">전투를 끝내고 본부로?</p>',[['나가기',()=>{closeM();endRun(false)},'red'],['계속',()=>{closeM();G.paused=false;G.last=performance.now()}]])};
$('tQuit').onclick=()=>{sfx('click');try{AU.ctx&&AU.ctx.suspend()}catch(e){}show('bye')};$('byeBack').onclick=()=>{try{AU.ctx&&AU.ctx.resume()}catch(e){}show('title');bgm('title')};
addEventListener('contextmenu',e=>{if(!e.target.closest('textarea,input'))e.preventDefault()});addEventListener('dblclick',e=>e.preventDefault());addEventListener('gesturestart',e=>e.preventDefault());addEventListener('selectstart',e=>{if(!e.target.closest||!e.target.closest('textarea,input'))e.preventDefault()});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
$('hpane').addEventListener('click',e=>{const t=e.target.closest('[data-si],[data-df],[data-arc],[data-ch],[data-hk],[data-trn],[data-af],[data-eq],[data-ref],[data-syn],[data-dis],[data-uneq],[data-story],button');if(!t)return;const D=t.dataset,S=META.sel;sfx('click');
 if(D.si!==undefined){if(stOpen(+D.si)){S.si=+D.si;paneGo()}return}
 if(D.df!==undefined){S.diff=+D.df;return paneGo()}if(D.arc!==undefined){S.arc=D.arc||null;return paneGo()}if(D.ch!==undefined){S.chal=D.ch||null;return paneGo()}
 if(t.id==='goRun'){if(!META.tut&&!META.clr.s1){tutStart();return}const st=ST[S.si];const go=()=>startRun(S.si,S.hk,{diff:difOpen(S.diff)?S.diff:0,arc:S.arc,chal:META.clr.s2?S.chal:null});const go2=()=>{if(STORY[st.id]&&!(META.seen||{})[st.id]){META.seen=META.seen||{};META.seen[st.id]=1;saveM();playScene(STORY[st.id].pre,st.bg,go,st.boss)}else go()};const hv=heroEvent(S.hk,st);if(hv!==null)playHeroEvent(S.hk,hv,st,go2);else go2();return}
 if(D.goh){return hubTab('hunt')}if(D.hk){S.hk=D.hk;return paneHunt()}if(t.id==='pickH'){return hubTab('go')}
 if(t.id==='awk'){const m=META.hu[S.hk],c=[[3,800],[6,2500],[12,6000]][m.awk];META.stones-=c[0];META.gold-=c[1];m.awk++;sfx('evo');vox(S.hk,'big');toast(`${HU[S.hk].n} ${m.awk}단계 각성!`);return hubTab('hunt')}
 if(D.uneq){delete META.hu[S.hk].eq[D.uneq];return hubTab('hunt')}
 if(D.trn){const row=TRN.find(r=>r[0]===D.trn),c=Math.round(row[4]*((META.trn[D.trn]||0)+1)*(1+.08*Object.values(META.trn).reduce((a,b)=>a+b,0)));META.gold-=c;META.trn[D.trn]=(META.trn[D.trn]||0)+1;META.spent=(META.spent||0)+c;sfx('lvl');return hubTab('train')}
 if(t.id==='trnR'){META.gold+=META.spent||0;META.spent=0;META.trn={};toast('수련 초기화');return hubTab('train')}
 if(D.af){ARMF=D.af;return paneArms()}
 if(D.eq){const g=META.inv.find(x=>x.u===+D.eq),sl=CAT[g.c].slot;if(!xCan(g,S.hk))return;HK.forEach(k=>{const e=META.hu[k].eq||{};if(e[sl]===g.u)delete e[sl]});(META.hu[S.hk].eq=META.hu[S.hk].eq||{})[sl]=g.u;sfx('lvl');toast(`${HU[S.hk].n}에게 장착`);return hubTab('arms')}
 if(D.ref){refine(META.inv.find(x=>x.u===+D.ref));return hubTab('arms')}
 if(D.dis){if((META.inv.find(x=>x.u===+D.dis)||{}).lk)return;const g=META.inv.find(x=>x.u===+D.dis);const o=(CAT[g.c].rar+1)*6+g.lv*3;META.ore+=o;META.inv=META.inv.filter(x=>x!==g);SYN=SYN.filter(u=>u!==g.u);toast(`옥강 +${o}`);return hubTab('arms')}
 if(D.syn){const u=+D.syn,g=META.inv.find(x=>x.u===u);if(!g||g.lk)return;if(SYN.includes(u))SYN=SYN.filter(x=>x!==u);else{if(SYN.length&&CAT[META.inv.find(x=>x.u===SYN[0]).c].rar!==CAT[g.c].rar)return toast('같은 등급끼리만 합성할 수 있어요.');if(CAT[g.c].rar>=4)return toast('신품은 합성할 수 없어요.');if(SYN.length<3)SYN.push(u)}return paneArms()}
 if(t.id==='synX'){SYN=[];return paneArms()}
 if(t.id==='synGo'){const rar=CAT[META.inv.find(x=>x.u===SYN[0]).c].rar;META.inv=META.inv.filter(x=>!SYN.includes(x.u));SYN=[];const c=pick(CAT.filter(x=>x.rar===rar+1)),g={u:META.uid++,c:c.i,lv:0,ex:[]};META.inv.push(g);nwAdd(g);GSEL=g.u;META.seenG[c.i]=1;if(c.rar===4)META.st.leg++;sfx('evo');checkAch();modal('합성 완료',gearLine(g),[['확인',()=>{closeM();hubTab('arms')},'red']]);return}
 if(D.story){const s=STORY[D.story],st=ST.find(x=>x.id===D.story);playScene(s.pre.concat(s.post),st.bg,()=>{show('hub');hubTab('book')},st.boss)}});

/* ================= 입력 ================= */
const JOY={on:false,dx:0,dy:0,ox:0,oy:0,id:null};
const kOf=e=>{const k=(e.key||'').toLowerCase(),c=e.code||'';return /^[\x21-\x7e]$/.test(k)||(k.length>1&&k!=='process'&&k!=='unidentified'&&k!=='dead')||k===' '?k:/^Key[A-Z]$/.test(c)?c[3].toLowerCase():/^(Digit|Numpad)\d$/.test(c)?c.slice(-1):k};
addEventListener('keydown',e=>{const k=kOf(e);if(KCAP){e.preventDefault();const a=KCAP;KCAP=null;if(k!=='escape'||a==='pause'){for(const o in META.keys)if(META.keys[o]===k&&o!==a)META.keys[o]=META.keys[a];META.keys[a]=k;saveM()}document.querySelectorAll('[data-kb]').forEach(b=>{b.classList.remove('cap');b.firstChild.textContent=kl(META.keys[b.dataset.kb])});if(G)hudSlots();sfx('click');return}KEY[k]=1;if($('game').classList.contains('on')){const K=META.keys,act=Object.keys(K).find(a=>K[a]===k);if(k===' '||k==='tab')e.preventDefault();if(e.repeat&&act!=='atk')return;
 if(act==='ult')useUlt();else if(act==='dash')dash();else if(act==='pause')pause();else if(act==='atk')basicAtk();else if(act==='mode')toggleMode();else if(act==='tgt')toggleTgt();else if(act==='spd')cycleSpd();else if(act==='uq')castU('q');else if(act==='ue')castU('e');else if(act&&act[0]==='s'){trigSkill(+act[1]-1);const b=document.querySelector(`[data-sk="${+act[1]-1}"]`);if(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}}
 else if(k==='k'&&!act)basicAtk();else if(k==='tab'&&!act)toggleMode()}if($('scene').classList.contains('on')&&(k===' '||k==='enter')){e.preventDefault();nextLine()}});
addEventListener('keyup',e=>{KEY[kOf(e)]=0;KEY[(e.key||'').toLowerCase()]=0});addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;if(G&&!G.over&&!G.paused&&$('game').classList.contains('on'))pause()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tg]');if(!b)return;META.opt.tgt=b.dataset.tg;saveM();document.querySelectorAll('[data-tg]').forEach(x=>x.style.borderColor=x.dataset.tg===META.opt.tgt?'#d9a441':'');tgtHud()});
function toggleMode(){META.opt.manual=!META.opt.manual;META.opt.ak={};saveM();if(G)hudSlots();toast(META.opt.manual?'수동 조작':'자동 공격');sfx('click')}
$('bMode').onclick=toggleMode;$('bAtk').onclick=()=>basicAtk();$('skb').addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(b)trigSkill(+b.dataset.sk)});
cv.addEventListener('mousemove',e=>{if(!G)return;G.mouse=1;G.msx=e.clientX-innerWidth/2;G.msy=e.clientY-innerHeight/2;G.aimX=G.px+(G.cox||0)+G.msx/ZOOM;G.aimY=G.py+(G.coy||0)+G.msy/ZOOM/TL});cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(e.button===0)basicAtk();else if(e.button===2)dash();return}if(e.clientX>innerWidth*.55){basicAtk();return}JOY.on=true;JOY.id=e.pointerId;JOY.ox=e.clientX;JOY.oy=e.clientY;JOY.dx=JOY.dy=0;const j=$('joy');j.style.display='block';j.style.left=(e.clientX-60)+'px';j.style.top=(e.clientY-60)+'px';j.firstChild.style.transform='';cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!JOY.on||e.pointerId!==JOY.id)return;let dx=e.clientX-JOY.ox,dy=e.clientY-JOY.oy;const d=hyp(dx,dy);if(d>50){dx=dx/d*50;dy=dy/d*50}JOY.dx=dx/50;JOY.dy=dy/50;$('joy').firstChild.style.transform=`translate(${dx}px,${dy}px)`});
const joyEnd=e=>{if(e.pointerId!==JOY.id)return;JOY.on=false;JOY.dx=JOY.dy=0;$('joy').style.display='none'};cv.addEventListener('pointerup',joyEnd);cv.addEventListener('pointercancel',joyEnd);
$('bUlt').onclick=useUlt;$('bQ').onclick=()=>castU('q');$('bE').onclick=()=>castU('e');$('bDash').onclick=dash;$('bPause').onclick=pause;
$('tStart').onclick=()=>{sfx('click');if(!META.tut&&!META.clr.s1){tutStart();return}show('hub');hubTab('go')};$('tHub').onclick=()=>{sfx('click');show('hub');hubTab('lobby')};$('tOpt').onclick=()=>{sfx('click');show('hub');hubTab('opt')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&!G.paused&&$('game').classList.contains('on'))pause()});
// 이미지 미리 불러오기
bootLoad();
checkAch();saveM();bgm('title');
window.YW={xNow:(...a)=>xNow(...a),gTake:g=>gearTake(g),XID:()=>XID,xH:(h,s)=>xHas(h,s),bossDown:b=>bossDown(b),xRate:(...a)=>xRate(...a),bSlot:s=>bossSlot(s),P:()=>P,hurt:d=>hurt(d),dropG:(...a)=>dropGear(...a),kill:e=>kill(e),pause:()=>pause(),goldB:(...a)=>goldB(...a),DIFS:()=>DIF,STS:()=>ST,end:c=>endRun(c),UQ:()=>UQ,cU:s=>castU(s),dash:()=>dash(),saveM:()=>saveM(),BSG:()=>BSG,BN:(k,b)=>BNEW[k](b,0,1),HTR:()=>HTR,WP:()=>WP,HWK:()=>HWK,addW:(k,l,e)=>{addWeapon(k);const w=G.wpn[G.wpn.length-1];w.lv=l||1;w.evo=e?1:0;return w},FXD:()=>FXD,PX:()=>PX,snd:()=>({VIX,STORY,HSTORY,BARK,BOSSJ,HU,BOSS,playScene,bark,MU,VO,MB,TR,SKY,sit}),sayV:(...a)=>sayV(...a),bgm:n=>bgm(n),atk:()=>basicAtk(),pfx:(...a)=>pfx(...a),draw:()=>draw(),s3:(...a)=>s3Draw(...a),po:(...a)=>pushOut(...a),oc:(...a)=>obsChunk(...a),dh:(...a)=>drawHunter(...a),HK:()=>HK,rigTest:()=>{const c=document.createElement('canvas');c.width=1500;c.height=1000;const x=c.getContext('2d');x.fillStyle='#2a2420';x.fillRect(0,0,1500,1000);const acts=['idle','run','slash','overhead','spin','kneel','stab','cast','throw','ult'];HK.forEach((k,i)=>acts.forEach((a,j)=>{x.save();x.translate(70+j*145,100+i*104);x.scale(1.1,1.1);drawHunter(x,k,{t:1.3+j,run:a==='run'?1:0,ph:j*1.3,act:a==='run'?'idle':a,p:.55,face:1});x.restore()}));const y=document.createElement('canvas');y.width=1260;y.height=200;const z=y.getContext('2d');z.fillStyle='#2a2420';z.fillRect(0,0,1260,200);Object.keys(EN).forEach((t,i)=>{const f=enemyFrame(t,0,i%8,0);if(f)z.drawImage(f,10+i*120,10,f.width*1.3,f.height*1.3)});return[c,y]},sprTest:T=>[...T.map(t=>enemyImgSpr(t,0,0)),enemyImgSpr('oni',1,0),...HK.map(k=>heroSpr(k)),...[0,1,2,3].map(gemSpr),...['food','coin','chest','bell','ofuda','clock','lantern','kunai','tal'].map(itemSpr)].filter(Boolean),sim:(n,bot)=>{let GG=0;for(let i=0;i<n;i++){if(!G||G.over)break;if(G.paused){if($('ovL').classList.contains('on')){const b=document.querySelector('#lC .ch');if(b&&b.tagName==='BUTTON')b.click();else{const ok=$('lOk');if(ok)ok.click()}}else if($('ovM').classList.contains('on'))break;if(++GG>3000){console.error('simstall',$('ovL').classList.contains('on'),G.pendLv);break}continue}let vx=Math.cos(G.t*.3)*.3,vy=Math.sin(G.t*.3)*.3;for(const e of G.en){if(e.dead)continue;const dx=G.px-e.x,dy=G.py-e.y,d2=dx*dx+dy*dy;if(d2<90000){vx+=dx/d2*60;vy+=dy/d2*60}}for(const g of G.gm){const dx=g.x-G.px,dy=g.y-G.py,d2=dx*dx+dy*dy;if(d2<40000){vx+=dx/d2*8;vy+=dy/d2*8}}KEY.arrowright=vx>.15?1:0;KEY.arrowleft=vx<-.15?1:0;KEY.arrowdown=vy>.15?1:0;KEY.arrowup=vy<-.15?1:0;update(1/30,1/30);if(G.ult>=ultNeed())useUlt()}for(const k of['arrowright','arrowleft','arrowup','arrowdown'])KEY[k]=0},get G(){return G},get META(){return META},set META(v){META=v},startRun,endRun,useUlt,openChest,hubTab,show,CAT,levelUp,options,choose,P:()=>P,ST,tutStart,TH,s3R:k=>[!!S3[k],S3[k]&&s3Ready(k)],near:(...a)=>near(...a),rebuildHash:()=>rebuildHash(),actLook,heroEvent,playHeroEvent,paneGo,spawnBoss,missions,saveM};
YW.pickMix=n=>pickMix(n);YW.spawnE=(...a)=>spawnE(...a);YW.sfx=(...a)=>sfx(...a);YW.AU=AU;YW.SMB=SMB;YW.castPt=(...a)=>castPt(...a);
})();
