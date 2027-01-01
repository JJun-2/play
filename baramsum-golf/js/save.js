// 저장, 재화, 미션, 소리
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='baramsum-golf-v1';
const SHELL='<svg class="shell" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-2 0-3-1-3.5-2C5 17 2 14 2 10a10 8 0 0 1 20 0c0 4-3 7-6.5 9-.5 1-1.5 2-3.5 2z" fill="#ffd23f" stroke="#b9791a" stroke-width="1.5"/><path d="M12 19V4M9 18 6 5M15 18l3-13" stroke="#b9791a" stroke-width="1.3" fill="none"/></svg>';
const PRICE={char:{haneul:0,musoe:0,chorong:0,bori:0,taeo:0,solmi:0,gangto:0,yuna:0,raon:1500,sera:1800,kai:2200,mir:2600,noeul:4000},outfit:{basic:0,school:450,hanbok:700,winter:600,summer:500,sailor:550,rain:400,farm:450,chef:500,party:900,wizard:950,explorer:650},
 acc:{cap:150,straw:200,beanie:200,beret:220,crown:900,witch:500,flowers:300,shades:250,round:200,goggle:300,monocle:350,bag:450,pack:350,wings:1000,cape:600,kite:300,scarf:250,medal:700,bow:180,lei:220},
 club:{wood:0,bolt:1000,needle:1000,bat:1300,bamboo:500,ice:1200,flame:1600,candy:800,fish:1100,carrot:900,brolly:900,gold:3500},ball:{white:0,yellow:80,coral:80,mint:80,melon:200,star:250,berry:200,moon:250,lava:350,gold:800},
 caddy:{chick:0,robot:700,ghost:800,turtle:750,cat:900,otter:1100,fox:950,penguin:1000,rabbit:750,dragon:1500},pethat:{none:0,ribbon:120,pcrown:500,pstraw:150,party:150,pflower:100,pbeanie:180,phones:300,pcap:180},
 trail:{none:0,rainbow:400,fire:500,petal:350,star:450,bubble:350,leaf:250,snowy:300,confet:350,gold:600},celeb:{paper:0,flower:300,meteor:450,fireworks:600,coins:500,bubbles:350},emote:{hi:0,nice:0,oops:0,spin:200,wave:200,heart:150,duel:150,bow:120,cool:180,pray:150,clap:0,wow:0,laugh:150,sad:0,grr:150,fight:0,sleepy:120,think:120,sorry:120,gg:0}};
for(const c in SHOPX.price)Object.assign(PRICE[c],SHOPX.price[c]);
const CATS={char:['캐릭터',CHARS],outfit:['의상',OUTFITS],acc:['액세서리',ACC],club:['클럽',CLUBSETS],ball:['공',BALLS],caddy:['펫',PETS],pethat:['펫 모자',PETHATS],food:['펫 먹이',FOODS],item:['소모품',ITEMS],trail:['공 궤적',TRAILS],celeb:['축하 연출',CELEBS],emote:['감정표현',EMOTES]};
const SLOTS={hat:1,glass:1,back:1,neck:1};
const okEq=(c,k)=>SLOTS[c]?k=='none'||has(ACC,k)&&ACC[k].slot==c:has(CATS[c][1],k);
const EQD={char:'haneul',outfit:'basic',club:'wood',caddy:'chick',trail:'none',celeb:'paper',ball:'white',pethat:'none',hat:'none',glass:'none',back:'none',neck:'none'};
const SAVE={coin:600,own:{},eq:{...EQD},items:{calm:2,power:2,wide:2,magnet:1,rescue:1,tube:1,clover:1},food:{cookie:3,grill:1,cake:0},pet:{},trip:null,trips:{},day:'',prog:{},got:{},nick:'',mute:false,cont:true,speed:'normal',bgm:'normal',best:{},round:null,seen:false,keys:{},stat:{},ach:{},rew:{},mil:{},vis:{},dayN:''};
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.ach&&!d.rew)d.rew=Object.fromEntries(Object.keys(d.ach).map(k=>[k,1]));if(d)for(const k in SAVE)if(d[k]!=null&&(typeof d[k]==typeof SAVE[k]))SAVE[k]=k!='trip'&&k!='round'&&typeof SAVE[k]=='object'&&SAVE[k]?{...SAVE[k],...d[k]}:d[k]}catch(e){}
for(const c in EQD)if(!okEq(c,SAVE.eq[c]))SAVE.eq[c]=EQD[c];for(const c in SAVE.eq)if(!(c in EQD))delete SAVE.eq[c];
// 단축키: 바꾼 것만 저장
const ACTS={shot:['샷','Space'],left:['왼쪽으로 겨누기','ArrowLeft'],right:['오른쪽으로 겨누기','ArrowRight'],up:['더 긴 클럽','Comma'],down:['더 짧은 클럽','Period'],putt:['퍼터로 바꾸기','KeyP'],top:['멀리 보기','KeyM'],emo:['감정표현','KeyE'],mute:['소리 끄기, 켜기','KeyN'],quit:['나가기','KeyQ'],calm:['바람 잠재우기','KeyZ'],power:['파워 드링크','KeyX'],wide:['넓은 임팩트','KeyC'],magnet:['자석 홀컵','KeyV'],rescue:['탈출 스프레이','KeyB'],tube:['구명 튜브','KeyG'],clover:['네잎클로버','KeyF']};
const KEYNAME={Space:'스페이스',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Backquote:'`'};
const keyName=c=>KEYNAME[c]||(/^(Key[A-Z]|Digit[0-9])$/.test(c)?c.slice(-1):'');
const codeOf=e=>/^Numpad[0-9]$/.test(e.code)?'Digit'+e.code.slice(-1):e.code;
const keyOf=a=>SAVE.keys[a]||ACTS[a][1];
const actOf=c=>Object.keys(ACTS).find(a=>keyOf(a)==c);
// 위/아래 방향키는 , . 기본키와 함께 예전처럼 클럽을 바꿈
const ALTK={ArrowUp:'up',ArrowDown:'down'},actK=c=>actOf(c)||ALTK[c];
for(const a in SAVE.keys)if(!ACTS[a]||!keyName(SAVE.keys[a]))delete SAVE.keys[a];
for(const a of['rescue','tube','clover'])if(!SAVE.keys[a]&&Object.keys(SAVE.keys).some(b=>b!=a&&SAVE.keys[b]==ACTS[a][1])){const u=Object.keys(ACTS).map(b=>SAVE.keys[b]||ACTS[b][1]);SAVE.keys[a]=['KeyH','KeyJ','KeyK','KeyL','KeyT','KeyY','KeyU'].find(c=>!u.includes(c))}
if(new Set(Object.keys(ACTS).map(keyOf)).size<Object.keys(ACTS).length)SAVE.keys={};
// 이미 쓰는 키를 고르면 두 기능의 키를 맞바꿈. 맞바꾼 기능의 이름을 돌려줌
function setKey(a,c){const o=actOf(c),old=keyOf(a);if(o==a)return'';SAVE.keys[a]=c;if(o)SAVE.keys[o]=old;for(const k in SAVE.keys)if(SAVE.keys[k]==ACTS[k][1])delete SAVE.keys[k];save();return o?ACTS[o][0]:''}
// 예전에 산 코스와 캐릭터 가운데 이제 무료인 것은 조개로 돌려줌
for(const[k,v]of[['course:forest',800],['course:snow',1200],['char:musoe',900],['char:chorong',900]])if(SAVE.own[k]){SAVE.coin+=v;delete SAVE.own[k]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}};
const owned=(c,k)=>PRICE[c][k]===0||!!SAVE.own[c+':'+k];
// 펫: 경험치, 친밀도, 특기 세기
const petOf=k=>SAVE.pet[k]||(SAVE.pet[k]={xp:0,love:20,pat:'',n:0});
const petLv=x=>{let l=1;while(l<10&&x>=l*40){x-=l*40;l++}return{l,x,need:l<10?l*40:0}};
const petPow=k=>{const p=petOf(k);return(1+(petLv(p.xp).l-1)*.1)*(p.love>=100?1.2:p.love>=60?1.1:1)};
function petXp(k,n,love=0){const p=petOf(k),a=petLv(p.xp).l;p.xp+=n;p.love=clamp(p.love+love,0,100);const b=petLv(p.xp).l;tally('petlv',b,true);if(b>a){toast(PETS[k].name+' 레벨 '+b+'!','coin');sfx('win')}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const MISSIONS={birdie:['버디 이상 2번 하기',2,100],feed:['펫에게 먹이 2번 주기',2,60],trip:['펫 탐험 1번 다녀오기',1,75],perfect:['정확한 임팩트 6번 맞히기',6,75],putt:['5야드 넘는 퍼팅 2번 넣기',2,100],win:['대전에서 1번 이기기',1,100],holes:['홀 5개 끝내기',5,75],drive:['드라이버로 210야드 넘게 3번 치기',3,75],par:['파 이하로 3홀 끝내기',3,90],green:['50야드 밖에서 그린에 4번 올리기',4,90]};
function missions(){const d=today();if(SAVE.day!=d){SAVE.day=d;SAVE.prog={};SAVE.got={};save()}let h=7;for(const c of d)h=h*31+c.charCodeAt(0)|0;const r=rng(h),k=Object.keys(MISSIONS),o=[];while(o.length<3)o.push(k.splice(r()*k.length|0,1)[0]);return o}
function mission(k,n=1){if(!missions().includes(k))return;const b=SAVE.prog[k]||0,m=MISSIONS[k];if(b>=m[1])return;SAVE.prog[k]=b+n;save();if(b+n>=m[1])toast('미션 완료: '+m[0]+'. 로비에서 보상을 받으세요')}
function earn(n,why){if(M&&!M.fair)n=Math.round(n*(1+(PETS[SAVE.eq.caddy].skill=='coin'?PETS[SAVE.eq.caddy].v*petPow(SAVE.eq.caddy):0)+(CHARS[SAVE.eq.char].coin||0))*(M.luck==M.h+1?2:1));SAVE.coin+=n;tally('coins',n);coins();toast('+'+n+' 조개'+(why?' · '+why:''),'coin');if(M)M.earned=(M.earned||0)+n}
function coins(){$$('.coin b').forEach(e=>e.textContent=SAVE.coin.toLocaleString('ko-KR'))}
let toastN=0;function toast(t,c=''){const e=document.createElement('div');e.className='toast '+c;e.textContent=t;$('#toasts').append(e);setTimeout(()=>e.remove(),3200);while($('#toasts').children.length>4)$('#toasts').firstChild.remove()}
// 소리: 파일 없이 바로 합성
let AC;function sfx(k){if(SAVE.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();const t=AC.currentTime;
  const tone=(f,s,d,v=.12,ty='sine',f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+s+d);g.gain.setValueAtTime(v,t+s);g.gain.exponentialRampToValueAtTime(.0001,t+s+d);o.connect(g).connect(AC.destination);o.start(t+s);o.stop(t+s+d)};
  const nz=(d,v,f,q=1)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(AC.destination);s.start(t)};
  const nz2=(d,v)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.sin(i/a.length*Math.PI);const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter(),n=AC.currentTime;s.buffer=b;l.type='bandpass';l.frequency.setValueAtTime(2600,n);l.frequency.exponentialRampToValueAtTime(350,n+d);g.gain.value=v;s.connect(l).connect(g).connect(AC.destination);s.start()};
  ({hit(){nz(.09,.7,2400);tone(900,0,.07,.2,'triangle',240)},putt(){tone(1100,0,.05,.14,'triangle',500)},perfect(){nz(.12,.8,3000);[880,1175,1568].forEach((f,i)=>tone(f,i*.06,.35,.1,'triangle'))},drive(){nz(.16,1,3600,.6);tone(150,0,.5,.45,'sine',38);tone(1500,0,.06,.22,'triangle',300);setTimeout(()=>nz2(.9,.35),420);[880,1175,1568,2093].forEach((f,i)=>tone(f,.45+i*.06,.45,.09,'triangle'))},bounce(){tone(190,0,.09,.12,'sine',90)},sand(){nz(.25,.4,1300,.5)},water(){nz(.6,.5,700,.6);tone(500,.02,.3,.1,'sine',120)},tree(){nz(.3,.45,3200,.5)},pole(){tone(1900,0,.4,.12,'square',1700)},cup(){[700,560,640].forEach((f,i)=>tone(f,i*.07,.09,.16,'triangle'));[784,988,1319].forEach((f,i)=>tone(f,.28+i*.09,.4,.1,'triangle'))},click(){tone(620,0,.05,.06,'triangle')},buy(){[1047,1319,1760].forEach((f,i)=>tone(f,i*.07,.25,.09,'triangle'))},pop(){nz(.35,.35,900,.5);tone(300,0,.25,.1,'sine',60)},win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.35,.1,'triangle'))},turn(){tone(660,0,.12,.07,'triangle');tone(990,.1,.2,.07,'triangle')}}[k]||(()=>{}))()}catch(e){}}
// 캐릭터 목소리: 퍼펙트 샷 외침과 감정표현. 캐릭터마다 js/voice/이름.js 한 개, 필요할 때만 불러옴
const vLoad={},vBuf={};let vNow=null;
function loadVoice(c){if(!has(CHARS,c))return Promise.resolve();return vLoad[c]||(vLoad[c]=new Promise(r=>{const e=document.createElement('script');e.src='js/voice/'+c+'.js?v=4';e.onload=r;e.onerror=()=>{delete vLoad[c];r()};document.head.append(e)}))}
const lineOf=(c,k)=>window.LINES&&LINES[c]&&LINES[c][k]||'';
async function voice(c,k){if(SAVE.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!='running')await Promise.race([AC.resume(),new Promise(r=>setTimeout(r,400))]);if(AC.state!='running')return;await loadVoice(c);const v=window.VOICE&&VOICE[c]&&VOICE[c][k];if(!v)return;
  const id=c+k,b=vBuf[id]||(vBuf[id]=await AC.decodeAudioData(Uint8Array.from(atob(v),x=>x.charCodeAt(0)).buffer));if(SAVE.mute)return;if(vNow)try{vNow.stop()}catch(e){}
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.95;s.connect(g).connect(AC.destination);s.start(AC.currentTime+.05);vNow=s;window.LASTV=id;if(window.BGM&&BGM.duck)BGM.duck(b.duration+.2)}catch(e){}}
// 통산 기록과 업적
const STATS={hio:'홀인원',alb:'알바트로스',eagle:'이글',birdie:'버디',par:'파',pf:'퍼펙트 샷',win:'대전 승리',lput:'롱퍼팅',holes:'끝낸 홀',far:'최장 드라이브'};
const statN=k=>Math.max(0,Math.floor(+SAVE.stat[k]||0));
// 달성하면 표시만 해 두고, 보상은 업적 화면에서 직접 받음
function achCheck(k,quiet){let n=0;for(const a in ACHS)if((!k||ACHS[a][1]==k)&&!SAVE.ach[a]&&statN(ACHS[a][1])>=ACHS[a][2]){SAVE.ach[a]=today();n++;if(!quiet)toast('업적 달성! '+ACHS[a][0]+' · 보상 '+ACHS[a][3].toLocaleString('ko-KR')+' 조개','coin')}if(n&&!quiet)sfx('buy');return n}
function tally(k,n=1,max){SAVE.stat[k]=max?Math.max(statN(k),Math.round(n)):statN(k)+n;achCheck(k);save()}
const achN=()=>Object.keys(SAVE.ach).filter(k=>ACHS[k]).length;
const achWait=()=>Object.keys(SAVE.ach).filter(k=>ACHS[k]&&!SAVE.rew[k]),mileWait=()=>MILES.filter((m,i)=>achN()>=m[0]&&!SAVE.mil[i]);
const ownN=()=>Object.keys(SAVE.own).filter(k=>{const[c,i]=k.split(':');return CATS[c]&&has(CATS[c][1],i)}).length;
// 가진 물건과 날짜처럼 다시 셀 수 있는 기록은 시작할 때 맞춤
function achSync(){const m=(k,v)=>{if(v>statN(k))SAVE.stat[k]=v};m('own',ownN());m('vis',Object.keys(SAVE.vis).length);m('coins',SAVE.coin>600?SAVE.coin-600:0);m('petlv',Math.max(1,...Object.values(SAVE.pet).map(p=>petLv(p.xp||0).l)));if(SAVE.dayN!=today()){SAVE.dayN=today();SAVE.stat.days=statN('days')+1}achCheck('',true);save()}
// 기록 코드: 글자를 옮기다 빠진 것을 알아채도록 짧은 확인 값을 붙임
const b64u=s=>{let o='';for(const b of new TextEncoder().encode(s))o+=String.fromCharCode(b);return btoa(o).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64u=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const chk=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const packCode=(tag,o)=>{const b=b64u(JSON.stringify(o));return tag+'.'+b+'.'+chk(b)};
function openCode(tag,t){const m=String(t).replace(/\s/g,'').split('.');if(m.length!=3||m[0]!=tag||chk(m[1])!=m[2])return null;try{return JSON.parse(unb64u(m[1]))}catch(e){return null}}
// 밖에서 들어온 값은 숫자, 참거짓, 기호를 뺀 짧은 글자만 받음
const cleanVal=(v,d=0)=>typeof v=='number'?(isFinite(v)?v:0):typeof v=='boolean'||v===null?v:typeof v=='string'?v.replace(/[<>&"'`\u0000-\u001f]/g,'').slice(0,60):Array.isArray(v)?(d>5?[]:v.slice(0,60).map(x=>cleanVal(x,d+1))):v&&typeof v=='object'&&d<6?Object.fromEntries(Object.entries(v).slice(0,400).filter(([k])=>/^[\w:\-]{1,40}$/.test(k)&&k!='__proto__').map(([k,x])=>[k,cleanVal(x,d+1)])):null;
// 온라인 상대에게 보내는 내 업적 요약과, 받은 요약을 믿을 수 있는 숫자로만 바꾸기
const myCard=()=>({s:Object.fromEntries(Object.keys(STATS).map(k=>[k,statN(k)])),a:Object.keys(SAVE.ach).filter(k=>ACHS[k]).length});
const cleanCard=c=>{if(!c||typeof c!='object')return null;const s={};for(const k in STATS)s[k]=clamp(Math.floor(+(c.s&&c.s[k])||0),0,999999);return{s,a:clamp(Math.floor(+c.a||0),0,Object.keys(ACHS).length)}};
// 다른 컴퓨터로 옮길 전체 기록
const saveCode=()=>packCode('BSGSAVE',SAVE);
function loadCode(t){const d=openCode('BSGSAVE',t);if(!d||typeof d!='object'||typeof d.coin!='number'||typeof d.eq!='object')return false;const c=cleanVal(d);c.coin=clamp(Math.floor(c.coin),0,99999999);try{localStorage.setItem(KEY+'-bak',JSON.stringify(SAVE));localStorage.setItem(KEY,JSON.stringify(c))}catch(e){return false}return true}
let M=null;
