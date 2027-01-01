// 온라인 대전: 같은 페이지를 연 두 사람이 방 번호로 만남(Claude 안에서는 네 자리, 공개 주소에서는 여섯 자리)
'use strict';
const NET={room:null,r:null,code:'',host:false,other:null,shots:[],start:null,started:'',ready:false};
(async()=>{try{NET.room=window.claude&&await window.claude.use('room')||null}catch(e){}if(!NET.room&&window.RTCPeerConnection){NET.room=P2P;NET.p2p=true}NET.ready=true;if(!$('#netP').hidden)netUI()})();
const num=(v,a,b)=>typeof v=='number'&&isFinite(v)?clamp(v,a,b):0;
const cleanEq=e=>{const o={};for(const c in EQD)o[c]=e&&typeof e[c]=='string'&&okEq(c,e[c])?e[c]:EQD[c];return o};
const cleanNick=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,10);
const myNick=()=>cleanNick(SAVE.nick)||'나';
const netMsg=t=>{$('#netMsg').textContent=t};
const me=()=>({v:2,host:NET.host,nick:cleanNick(SAVE.nick)||(NET.host?'방장':'친구'),eq:{...SAVE.eq},start:NET.start,shots:NET.shots,em:NET.em||null,aim:null,card:myCard()});
const pub=p=>{if(NET.r)NET.r.presence(p).catch(()=>{})};
async function netJoin(host){
  if(!NET.room)return netUI();const nd=NET.p2p?6:4,code=host?String(10**(nd-1)+Math.random()*9*10**(nd-1)|0):$('#code').value.trim();if(!/^\d+$/.test(code)||code.length!=nd)return netMsg('방 번호 '+(nd==6?'여섯':'네')+' 자리를 입력해 주세요.');if(NET.busy)return;NET.busy=true;
  await netLeave();netMsg('연결하는 중이에요…');try{const r=await NET.room.join('golf-'+code,host);NET.r=r;NET.code=code;NET.host=host;NET.start=null;NET.started='';NET.shots=[];NET.other=null;NET.em=null;
    r.onPeers(c=>netPeers(c.peers),()=>{NET.r=null;netMsg('연결이 끊겼어요. 다시 들어와 주세요.');netUI()});await r.presence(me());netMsg('')}
  catch(e){NET.r=null;const P={none:'그 번호의 방이 없어요. 친구가 방을 만들었는지, 번호가 맞는지 확인해 주세요.',full:'이미 두 사람이 있는 방이에요.',taken:'방 번호가 겹쳤어요. 방 만들기를 다시 눌러 주세요.',timeout:'연결이 너무 오래 걸려요. 와이파이나 데이터 연결을 바꿔서 다시 해 주세요.'}[e&&e.code];netMsg(P||(e&&e.code=='not_permitted'||e&&e.code=='not_granted'?'이 계정으로는 온라인 대전을 할 수 없어요. 초대받은 계정으로 로그인했는지 확인해 주세요.':'연결하지 못했어요. 잠시 뒤 다시 해 주세요.'))}NET.busy=false;netUI()}
async function netLeave(){const r=NET.r;NET.r=null;NET.other=null;NET.start=null;if(r)try{await r.leave()}catch(e){}}
function netPeers(ps){const mine=ps.find(p=>p.sameTab),oth=ps.filter(p=>!p.sameTab&&p.presence&&p.presence.v===2);NET.me=mine&&mine.peer;
  let o=NET.other&&oth.find(p=>p.peer==NET.other.peer);if(!o)o=oth.find(p=>!!p.presence.host!=NET.host);
  const inGame=M&&M.mode=='net'&&!M.over;
  if(!o){if(NET.other){NET.other=null;if(inGame){M.gone=setTimeout(()=>{if(M&&M.mode=='net'&&!NET.other){toast('친구가 나갔어요. 로비로 돌아갑니다');lobby()}},12000);toast('친구의 연결이 끊겼어요. 12초 기다릴게요')}netUI()}return}
  const fresh=!NET.other;if(M&&M.gone){clearTimeout(M.gone);M.gone=0}const q=o.presence;NET.other={peer:o.peer,nick:cleanNick(q.nick)||'친구',eq:cleanEq(q.eq),card:cleanCard(q.card)};if(fresh)netUI();
  const s=q.start;if(!NET.host&&s&&typeof s=='object'&&String(s.id)!==NET.started){if(s.guest!==NET.me)netMsg('이미 다른 사람과 경기 중인 방이에요.');else{NET.started=String(s.id);NET.shots=[];pub({shots:[]});netStart(s)}}
  if(M&&M.mode=='net'&&Array.isArray(q.shots))for(const e of q.shots.slice(0,6)){if(!e||e.g!==M.gid||!(e.i>=M.n)||M.netQ[e.i]||!e.s)continue;const s=e.s;
    M.netQ[e.i]={x:num(e.x,W.H.x0,W.H.x0+W.H.w),z:num(e.z,W.H.z0,W.H.z0+W.H.l),res:['ok','in','water'].includes(e.res)?e.res:'ok',s:{a:num(s.a,-9,9),v:num(s.v,0,110),sp:num(s.sp,0,13000),th:num(s.th,0,1.2),side:num(s.side,-3,3),top:num(s.top,-2,2),wk:num(s.wk,0,1),cap:num(s.cap,0,4),putt:s.putt?1:0,c:num(s.c,0,7)|0,im:num(s.im,0,2)|0,pf:s.pf?1:0,tb:s.tb?1:0}}}
  if(M&&M.mode=='net'&&q.em&&q.em.n!==NET.emN){NET.emN=q.em.n;emote(q.em.k,M.pl.findIndex(p=>p.kind=='net'))}
  if(M&&M.mode=='net'&&M.state=='aim'&&cur().kind=='net'&&q.aim&&q.aim.i===M.n&&!M.netQ[M.n]){M.aim=num(q.aim.a,-9,9);M.club=num(q.aim.c,0,7)|0;M.putt=M.club==7;place()}}
function sendShot(e){NET.shots=[...NET.shots.slice(-3),{...e,s:Object.fromEntries(Object.entries(e.s).map(([k,v])=>[k,+(+v).toFixed(5)]))}];pub({shots:NET.shots})}
let aimT=0;function sendAim(f){if(!M||M.mode!='net'||!isMe(cur()))return;const t=performance.now();if(!f&&t-aimT<120)return;aimT=t;pub({aim:{i:M.n,a:+M.aim.toFixed(4),c:M.club}})}
function hostStart(){if(!NET.other||!NET.host)return;const s={id:Date.now(),guest:NET.other.peer,course:PLAY.course,holes:PLAY.holes(),seed:Math.random()*1e6|0,fair:$('#fair2').checked,cont:$('#cont2').checked};NET.start=s;NET.shots=[];pub({start:s,shots:[]});netStart(s)}
function netStart(s){const course=has(COURSES,s.course)?s.course:'c1',holes=(Array.isArray(s.holes)?s.holes:[0]).slice(0,18).map(h=>num(h,0,17)|0),fair=s.fair!==false,o=NET.other;
  const a=player(myNick(),'me',{...SAVE.eq},fair),b=player(o.nick,'net',o.eq,fair);a.card=myCard();b.card=o.card;startMatch({mode:'net',course,holes:holes.length?holes:[0],seed:num(s.seed,0,1e7)|0,fair,cont:s.cont!==false,gid:s.id,pl:NET.host?[a,b]:[b,a]})}
function netAgain(){if(NET.host)hostStart();else toast('방장이 다시 시작하면 바로 이어져요')}
function netUI(){const on=!!NET.r;$('#netIn').hidden=on;$('#netOn').hidden=!on;$('#netX').hidden=!(NET.ready&&!NET.room);$('#netN').hidden=!NET.p2p;if(NET.p2p){$('#code').maxLength=6;$('#code').placeholder='방 번호 6자리'}$('#netIn').inert=!NET.room;$('#netIn').style.opacity=NET.room?1:.45;
  if(on){$('#rc').textContent=NET.code;$('#who').textContent=NET.other?NET.other.nick+' 님이 들어왔어요':'친구를 기다리는 중이에요';$('#pfs').innerHTML=profile(myNick(),SAVE.eq.char,myCard(),'나')+(NET.other?profile(NET.other.nick,NET.other.eq.char,NET.other.card,'친구'):'');$('#hostBox').hidden=!NET.host;$('#hs').disabled=!NET.other;$('#guestBox').hidden=NET.host}}
