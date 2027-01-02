// 경기 진행: 차례, 조준, 게이지, 샷 재생, 카메라
'use strict';
const cam={p:new T.Vector3(0,5,10),l:new T.Vector3(),mode:'menu',snap:true};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const isMe=p=>p&&p.kind=='me',human=p=>p&&(p.kind=='me'||p.kind=='local');
const cur=()=>M&&M.pl[M.cur];
const distPin=p=>Math.hypot(p.x-W.H.pin.x,p.z-W.H.pin.z);
const LEVELS={easy:{n:'쉬움',a:.14,p:.24,pa:.11,pp:.55,win:50},normal:{n:'보통',a:.07,p:.13,pa:.045,pp:.3,win:100},hard:{n:'어려움',a:.02,p:.045,pa:.013,pp:.1,win:200}};
const NAMES=d=>d<=-3?'알바트로스':d==-2?'이글':d==-1?'버디':d==0?'파':d==1?'보기':d==2?'더블 보기':d==3?'트리플 보기':'+'+d;

const SPEEDS={slow:['느림',.27],normal:['보통',.4],fast:['빠름',.68]};
function statOf(eq,fair,pow=1){if(fair)return{far:1,zone:1,spin:1,skill:'',lie:0,wind:0,cup:0};const c=CHARS[eq.char],k=CLUBSETS[eq.club],d=PETS[eq.caddy],v=s=>d.skill==s?d.v*pow:0;return{far:Math.min(1.18,c.far*k.far*(1+v('far'))),zone:c.zone*k.zone*(1+v('zone')),spin:c.spin*(1+v('spin')),skill:d.skill,lie:1-(1-v('lie'))*(1-(c.lie||0)),wind:1-(1-v('wind'))*(1-(c.wind||0)),cup:v('cup')+(c.cup||0)}}
function player(name,kind,eq,fair){return{name,kind,eq,st:statOf(eq,fair,kind=='me'?petPow(eq.caddy):1),pos:{x:0,z:0},n:0,tot:[],done:false}}
const wkOf=p=>(M.use.calm?.1:1)*(1-p.st.wind),lieP=p=>M.use.rescue?1:1-(1-SURF[p.lie].pw)*(1-p.st.lie);
// cfg:{mode,course,holes:[..],seed,fair,pl,level,gid}
function startMatch(cfg){M={...cfg,h:(cfg.h0||0)-1,cur:0,n:0,state:'load',netQ:{},earned:0,g:{s:'',u:0},spin:[0,0],use:{}};if(W.actor)W.actor.g.visible=false;if(W.cad)W.cad.g.visible=false;W.balls.forEach(b=>b.visible=false);bgmPlay();show('');$('#hud').hidden=false;document.body.classList.add('playing');menuStage(false);shiftView();$('#itemsBox').hidden=!!M.fair;for(const p of M.pl)loadVoice(p.eq.char);nextHole()}
function nextHole(){M.h++;$('#sheet').hidden=true;if(M.h>=M.holes.length)return finish();
  const i=M.holes[M.h];buildHole(M.course,i);M.wr=rng(M.seed+M.h*977+13);M.pl.forEach(p=>{p.pos={x:0,z:0};p.n=0;p.done=false;p.fresh=true;p.saved=false});M.pl.forEach((p,i)=>{let k=p.eq.ball||'white';if(i&&k==(M.pl[0].eq.ball||'white'))k=k=='yellow'?'white':'yellow';W.balls[i].material=ballMat(k)});M.windBase=[M.wr()*PI*2,lerp(...COURSES[M.course].wind,M.wr())];
  bgmPlay();drawMap();M.keep=-1;M.state='intro';M.it=-1.1;splash(i);cam.mode='intro';cam.snap=true;hidePlay();cards();warm()}
// 차례가 바뀔 때 멈칫하지 않게 이번 홀에 나올 사람과 재질을 미리 준비
function warm(){try{for(const p of M.pl){for(const a of[actorOf(p.eq),petActor(p.eq)]){a.g.visible=false;a.g.traverse(o=>{for(const m of o.material?[].concat(o.material):[])if(m.map&&m.map.image&&!m.map.userData.up){m.map.userData.up=1;W.r.initTexture(m.map)}})}}const r=W.r;r.setRenderTarget(GFX.on&&GFX.q>0&&GFX.rt?GFX.rt[0]:null);r.compile(W.scene,W.cam);r.setRenderTarget(null)}catch(e){W.r.setRenderTarget(null)}}
// 그린에서는 퍼팅 곡, 그 밖에는 코스 테마 곡
const bgmPlay=()=>BGM.play(M.putt?'putt':'play',{theme:COURSES[M.course].theme,course:M.course});
function windFor(n){const r=rng(M.seed*7+M.h*131+n*17),a=M.windBase[0]+(r()-.5)*.9,s=clamp(M.windBase[1]+(r()-.5)*1.6,.4,10.5);return{x:Math.sin(a)*s,z:-Math.cos(a)*s,a,s}}
function nextTurn(){if(!M)return;document.body.classList.remove('cine');cam.low=0;const act=M.pl.map((p,i)=>i).filter(i=>!M.pl[i].done);if(!act.length)return holeEnd();
  const o=M.pl.map((p,i)=>(i+M.h)%M.pl.length),f=o.find(i=>M.pl[i].fresh&&!M.pl[i].done);
  const go=M.cont&&M.pl.length>1&&M.keep!=null&&M.keep>=0&&!M.pl[M.keep].done;
  M.cur=go?M.keep:f!=null?f:act.sort((a,b)=>distPin(M.pl[b].pos)-distPin(M.pl[a].pos)||a-b)[0];M.keep=-1;const p=cur();
  M.free=null;M.cin=null;M.wind=windFor(M.n);W.windS=M.wind.s;W.windA=PI/2-M.wind.a;p.lie=lieOf(W.H,p.pos);M.use={};M.spin=[0,0];M.g={s:'',u:0};M.rec=null;M.recP=null;
  const y=W.H.H(p.pos.x,p.pos.z);M.pan=[0,0];M.zoom=1;M.yaw=0;M.pitch=TOPP0;M.greenLie=p.lie=='green'||p.lie=='fringe'&&distPin(p.pos)<18;M.balls=M.pl.map(q=>q.done||q.fresh&&q!==p?null:{x:q.pos.x,y:W.H.H(q.pos.x,q.pos.z),z:q.pos.z});
  M.putt=M.greenLie;bgmPlay();const g=goal(W.H,p.pos,p.st.far*lieP(p));M.aim=aimTo(p.pos,M.putt?W.H.pin:g);M.goal=g;
  const d=Math.hypot(g.x-p.pos.x,g.z-p.pos.z),e=p.st.far*lieP(p);let ci=CLUBS.slice(0,7).map(c=>c.r*e>=d*.985).lastIndexOf(true);if(ci<0)ci=0;if((p.lie=='bunker'||p.lie=='sand')&&ci<2)ci=2;M.iron=ci;M.club=M.putt?7:ci;if(M.putt)fitPutt();
  dress(p);sunAt(p.pos.x,y,p.pos.z);M.state='aim';M.cc=null;M.st=0;cam.mode='aim';cam.snap=true;M.top=false;cards();
  if(human(p)){sfx('turn');if(M.pl.length>1)banner(go?'이어서 퍼팅':(isMe(p)?'내':esc(p.name))+' 차례',M.putt?'퍼팅 준비':SURF[p.lie].n+' · 핀까지 '+Math.round(distPin(p.pos))+'야드',1300);
    askCaddy()}
  else{banner(p.name+' 차례',p.kind=='net'?'친구가 조준하고 있어요':'컴퓨터가 생각 중이에요',1300);M.think=1.5}
  deck();sendAim(true)}
function fitPutt(){const p=cur();M.need=puttNeed(W.H,p.pos);M.pr=PUTR.find(r=>r>=M.need*1.12)||PUTR[PUTR.length-1]}
// 캐디에게 묻기: 퍼팅 읽기는 모든 캐디가, 긴 샷 추천은 삐약만
function askCaddy(){const p=cur(),pt=M.putt;M.rec=null;if(!pt&&p.st.skill!='aim')return;const m=M,ps=p.pos,ok=()=>M==m&&M.state=='aim'&&cur()==p&&M.putt==pt&&p.pos==ps;setTimeout(()=>{if(!ok())return;const f=1-p.st.wind;solveLater(W.H,ps,{x:M.wind.x*f,z:M.wind.z*f},{mul:p.st.far*lieP(p)/SURF[p.lie].pw,putt:pt},r=>{M.rec=r;paintRec();deck()},ok)},60)}
function togglePutter(){const p=cur();if(!M||M.state!='aim'||!human(p)||M.g.s||M.greenLie||!nearPin(p))return;M.putt=!M.putt;M.top=false;M.spin=[0,0];if(M.putt){M.club=7;M.aim=aimTo(p.pos,W.H.pin);fitPutt()}else M.club=M.iron;bgmPlay();sfx('click');place();askCaddy();deck();sendAim(true)}
function dress(p){if(W.actor)W.actor.g.visible=false;if(W.cad)W.cad.g.visible=false;const a=W.actor=actorOf(p.eq);a.g.visible=true;a.pose='address';a.swing=0;a.g.scale.setScalar(1);const c=W.cad=petActor(p.eq);c.g.scale.setScalar(.85);c.g.visible=true;place()}
function place(){const p=cur(),H=W.H;if(!p||!W.actor)return;const A=M.aim,rx=Math.cos(A),rz=Math.sin(A),fx=Math.sin(A),fz=-Math.cos(A),x=p.pos.x-rx*1.1-fx*.15,z=p.pos.z-rz*1.1-fz*.15;
  W.actor.g.position.set(x,H.H(x,z),z);W.actor.g.rotation.y=PI/2-A;W.actor.club(CLUBS[M.club].k);W.actor.ball(.15,H.H(p.pos.x,p.pos.z)-H.H(x,z)+.045,1.1);
  const cx=p.pos.x+rx*(M.putt?1.9:2.7)+fx*2.2,cz=p.pos.z+rz*(M.putt?1.9:2.7)+fz*2.2;W.cad.g.position.set(cx,Math.max(H.H(cx,cz),0),cz);W.cad.g.rotation.y=PI-A+.5;const v=[p.pos.x,p.pos.z,A,M.h];if(!M.cv||v[0]!=M.cv[0]||v[1]!=M.cv[1]||v[3]!=M.cv[3]||Math.abs(A-M.cv[2])>.12){M.cv=v;clearView(...v)}}
// 백스윙 크기(세기에 비례)와 올리는 데 걸리는 시간
const topOf=p=>M.club==7?.5*clamp(p,.3,1):2.3*lerp(.55,1,clamp(p,0,1)),BACKT=.5;
const nearPin=p=>!['bunker','sand','tee'].includes(p.lie)&&distPin(p.pos)<=45;
const range=()=>{const p=cur();return M.putt||M.club==7?M.pr:CLUBS[M.club].r*p.st.far*lieP(p)*(M.use.power?1.05:1)};
// 임팩트 구간의 절반 폭. 능력과 아이템이 겹쳐도 실수 구간(.115)을 침범하지 않게 막음
const PFW=2; // 드라이버와 3번 우드
const ZONE=.017,ZMAX=.039;
// 휴대폰은 막대가 짧아 같은 비율이면 너무 좁게 보여서 조금 넓힘 (PC와 태블릿은 그대로)
const PHONE=matchMedia('(pointer:coarse) and (max-width:760px),(pointer:coarse) and (max-height:520px)'),zoneK=()=>PHONE.matches?1.25:1;
function half(){const p=cur();return zoneK()*Math.min(ZMAX,ZONE*p.st.zone*(M.use.wide?1.7:1)*({rough:.85,bunker:.75,sand:.8}[p.lie]||1)*(M.club==7?1.2:1))}
const goodHalf=h=>Math.min(.108,h*1.75);
// 임팩트 구간 한가운데의 퍼펙트 구간 절반 폭
const perfHalf=h=>Math.max(.0065,h*.4);

function mkShot(pw,err){const p=cur(),h=half(),er=Math.abs(err),ok=er<=h,x=ok?0:er<=goodHalf(h)?.16*(er-h)/(goodHalf(h)-h):.16+.84*clamp((er-goodHalf(h))/(.13-goodHalf(h)),0,1),sg=err>0?1:-1,miss=err<=-.115;
  const a=M.aim+(ok?0:sg*(M.club==7?.002+.049*x:.003+.05*x)),side=M.spin[0]*p.st.spin+(ok?0:sg*x*.9),top=M.spin[1]*p.st.spin,m=miss?.6:1-.13*x;
  const s=M.club==7?{a,side:0,top:0,th:0,sp:0,putt:1,v:puttV(pw*M.pr*m)}:{...lofted(M.club,range()*pw*m,a,{side,top,lie:p.lie}),putt:0};
  // 퍼펙트: 드라이버·우드는 더 멀리, 아이언·웨지는 바람을 덜 타서 더 정확하게, 퍼팅은 홀이 조금 넓어짐
  const pf=ok&&er<=perfHalf(h)?1:0,wood=M.club<PFW;if(pf&&wood)s.v=lofted(M.club,range()*pw*1.04,a,{side,top,lie:p.lie}).v;
  Object.assign(s,{wk:wkOf(p)*(pf?wood?.75:.35:1),cap:(M.use.magnet?2.4:1)*(1+p.st.cup)*(pf?1.25:1),c:M.club,im:ok?2:miss?0:1,pf});if(M.use.tube)s.tb=1;return s}
function tap(){if(!M)return;if(M.state=='swing'&&M.cin){M.cin.skip=true;return}if(M.state=='intro'){M.it=9;return}if(M.state=='fly'){M.fast=true;return}if(M.state!='aim'||!human(cur()))return;const g=M.g;
  if(!g.s){g.s='up';g.u=0;g.d=1;g.p=0;M.free=null;M.top=false;closePops();sfx('click');deck();return}
  if(g.s=='up'){if(g.u<.02)return;g.p=g.u;g.s='down';g.d=-1;M.bt=0;sfx('click');return}
  if(g.s=='down'){if(g.u>.24)return;strike(mkShot(g.p,g.u))}} // 임팩트 구간에서 먼 곳은 잘못 누른 것으로 보고 무시
// 방향키를 톡 누를 때 (도)
function nudge(deg){if(!M||M.state!='aim'||!human(cur())||M.g.s)return;M.aim+=deg*PI/180;place();deck(1);sendAim()}
function cancelGauge(){if(M&&M.state=='aim'&&M.g.s){M.g={s:'',u:0};deck()}}
function strike(shot,end){const p=cur();if(isMe(p)||p.kind=='local')M.g.s='done';
  for(const k in M.use)if(M.use[k]&&isMe(p)){SAVE.items[k]--;if(k=='clover')M.luck=M.h+1;save()}
  const from={x:p.pos.x,z:p.pos.z},r=simulate(W.H,from,shot,M.wind);
  if(end){r.res=end.res;r.x=end.x;r.z=end.z}
  M.shot=shot;M.path=r;M.from=from;M.state='swing';M.st=0;M.sw0=W.actor.swing;M.fast=false;M.evi=0;W.actor.pose='swing';hidePlay();M.cin=shot.pf?cineOf(shot,r,from):null;if(M.cin){sfx('turn');BGM.duck(1.6);document.body.classList.add('cine')}
  if(isMe(p)&&M.mode=='net')sendShot({i:M.n,g:M.gid,s:shot,x:r.x,z:r.z,res:r.res})}
// 첫 샷을 분홍 구간에 맞혔을 때만: 파4 이상은 드라이버, 파3은 아이언
const bigShot=s=>{const p=cur();return p.n==0&&s.im==2&&!s.putt&&p.kind!='cpu'&&(W.H.par>3?s.c==0:s.c>=2&&s.c<=6)};
const RUN={pf:0,bd:0};
function impact(){const s=M.shot,b=M.from;M.big=bigShot(s);const y=W.H.H(b.x,b.z);sfx(s.putt?'putt':s.im==2?(M.big?'drive':'perfect'):'hit');M.ft=0;M.state='fly';cam.mode='fly';cam.t=0;const big=M.big;if(big)BGM.duck(1.4);M.fx=big?0:null;M.fxc='';M.hs=!big&&!s.putt&&s.im==2?.05:0;if(big)driveFx(s);
  splHit(s,b,cur().lie);M.hold=s.putt||big?0:['sand','bunker'].includes(cur().lie)||W.H.C.white&&cur().lie=='rough'?.62:.3;
  fxHit(cur().eq.club,b.x,y,b.z,s.im==2&&!s.putt);for(const k in M.use)if(M.use[k])fxItem(k,{x:b.x,y,z:b.z});
  if(s.pf){for(let i=0;i<48;i++){const a=i/48*6.28,k=i%3;puff(b.x,y+.12,b.z,{vx:Math.cos(a)*(4+k),vz:Math.sin(a)*(4+k),vy:1+k,l:.9,s:.2,shape:1,c:k?'#ffe14d':'#ffffff'})}M.hs=big?0:.09}
  if(s.im==2){for(let i=0;i<36;i++){const a=i/36*6.28;puff(b.x,y+.15,b.z,{vx:Math.cos(a)*3,vz:Math.sin(a)*3,vy:1.5,l:.7,s:.22,shape:1,c:i%2?'#fff27a':'#8ffcff'})}if(!big)say(s.pf?'퍼펙트 바람샷!':'바람샷!','p');if(isMe(cur())){mission('perfect');if(!s.putt)earn(5,'정확한 임팩트')}}
  else if(s.im==0)say('뒤땅…','m');if(s.pf){voice(cur().eq.char,'perfect');if(isMe(cur()))tally('pf')}if(isMe(cur())){RUN.pf=s.pf?RUN.pf+1:0;if(RUN.pf>1)tally('pfrow',RUN.pf,true)}}
// 첫 샷 연출: 멈춤 → 느린 화면 → 원래 속도
const fxRate=t=>t<.42?0:t<1.25?.2:lerp(.2,1,clamp((t-1.25)/.6,0,1));
function driveFx(s){const e=$('#fx'),r=M.path;$('#fxd').innerHTML=[['볼 스피드',(s.v*.9144).toFixed(1),'m/s'],['발사각',(s.th*180/PI).toFixed(1),'도'],['백스핀',Math.round(s.sp).toLocaleString('ko-KR'),'rpm'],['캐리',Math.round(r.carry),'야드']].map(([a,b,c])=>`<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('');
  e.querySelector('b').textContent=s.pf?'퍼펙트 바람샷!':'바람샷!';e.hidden=true;e.classList.remove('out');void e.offsetWidth;e.hidden=false;clearTimeout(fxT);fxT=setTimeout(()=>e.hidden=true,3600)}
let fxT;function fxStop(){clearTimeout(fxT);$('#fx').hidden=true;cam.low=0;if(M)M.fx=null}
// 공 굴리기: 땅에서는 간 거리만큼, 공중에서는 역회전으로 돌리고 바로 밑에 그림자를 붙임
const _ax=new T.Vector3(),_bq=new T.Quaternion();function ballRoll(m,b,s,dx,dz){const L=Math.hypot(dx,dz),g=Math.max(0,W.H.H(b.x,b.z)),up=b.y-g,air=up>.06;if(L>1e-5&&L<8){_ax.set(dz/L,0,-dx/L);m.quaternion.premultiply(_bq.setFromAxisAngle(_ax,air?-.42:Math.min(.7,L/(.045*s))))}
  m.sh.visible=up<1.2&&W.H.H(b.x,b.z)>0;const k=1-clamp(up/1.2,0,1);m.sh.material.opacity=k;m.sh.position.set(b.x-.012*s,g+.012,b.z-.010*s);m.sh.scale.setScalar(.045*s*lerp(5.5,4.1,k))}
function trailFx(p,o){
  // 땅에 닿아 구를 때는 빛줄기 대신 풀잎만 튐
  if(!M.shot.putt&&o.y-Math.max(0,W.H.H(o.x,o.z))<.07){return}
  if(M.big)for(let i=0;i<20;i++){const u=i/20,ds=clamp(W.cam.position.distanceTo(W.balls[0].position)/16,.5,2.2);puff(lerp(o.x0,o.x,u),lerp(o.y0,o.y,u)+.05,lerp(o.z0,o.z,u),{c:'#fff3b0',s:.17*ds,l:.55})}
  const k=has(TRAILS,p.eq.trail)?p.eq.trail:'none';if(M.shot.putt&&k=='none')return;const ds=clamp(W.cam.position.distanceTo(W.balls[0].visible?W.balls[M.cur].position:o)/15,.6,2.6);
  fxTrail(k,o.x0,o.y0+.05,o.z0,o.x,o.y+.05,o.z,ds,M.shot.putt);if(k!='none')fxHead(k,o.x,o.y+.05,o.z,ds*(M.shot.putt?.25:1));
  // 켜 둔 소모품이 날아가는 공에도 보임
  if(M.use.power&&Math.random()<.5)fx(o.x,o.y+.05,o.z,pickOf(['bolt','flame']),{c:pickOf(['#fff27a','#ff8a2a']),s:.55*ds,e:.1,l:.4,j:.7*ds,add:.5,r:rnd(-.6,.6)});if(M.use.calm&&Math.random()<.35)fx(o.x,o.y+.05,o.z,'ring',{c:'#a8ecff',s:.5*ds,e:1.5*ds,l:.5,a:.7,add:.3})}
// 퍼펙트 연출 계획: 날아가는 동안 옆 → 떨어질 곳(홀 가까이면 홀 뒤)에서 공이 다가오는 모습
function cineOf(s,r,f){const p=W.H.pin,n=r.pts.length,ex=r.pts[n-3],ez=r.pts[n-1],D=Math.hypot(ex-f.x,ez-f.z)||1,dx=(ex-f.x)/D,dz=(ez-f.z)/D,pin=Math.hypot(ex-p.x,ez-p.z)<(s.putt?6:16),b=r.ev.find(e=>e[1]=='bounce'||e[1]=='water'),tb=b?b[0]:r.time;
  // 카메라 앞을 나무가 막지 않는 쪽을 고름
  const free=(x,z,R)=>!W.H.trees.some(t=>Math.hypot(t.x-x,t.z-z)<R),sg=[1,-1].find(q=>free((f.x+ex)/2-dz*9*q,(f.z+ez)/2+dx*9*q,7))||1;
  const cx=pin?p.x:ex,cz=pin?p.z:ez,back=s.putt?1.7:pin?3.6:5.5,side=s.putt?.45:pin?1.1:1.8;let P=null;for(const q of[1,-1])for(const k of[1,.7,1.5]){const x=cx+dx*back*k-dz*side*q,z=cz+dz*back*k+dx*side*q;if(!P&&free(x,z,3))P=[x,z]}
  if(!P)P=[cx+dx*back-dz*side,cz+dz*back+dx*side];return{T:s.putt?1.15:1.75,t:0,putt:!!s.putt,sg,dx,dz,pin,P,tb,go:D>(s.putt?2.5:25),t1:s.putt?r.time*.3:tb*.24,t2:s.putt?r.time*.3:tb*.62,cut:''}}
// 지금 보여 줄 화면. 돌려주는 값: [위치, 보는 곳, 따라가는 빠르기] 또는 null(평소 카메라)
function cineCam(){const C=M.cin,f=M.from,H=W.H;if(!C||M.fast)return null;const s=Math.sin(M.shot.a),o=-Math.cos(M.shot.a),rx=-o,rz=s,y=H.H(f.x,f.z),at=(r,d,h)=>V(f.x+rx*r+s*d,y+h,f.z+rz*r+o*d),cut=n=>{if(C.cut!=n){C.cut=n;cam.snap=true}};
  if(M.state=='swing'){if(C.sk!=null||M.st<(human(cur())?0:.7))return null;cam.low=.2;const u=C.t/C.T,d=u*.35;
    if(C.putt){if(u<.45){cut('a');return[at(.75-d*.4,.75,1.15),at(-1.0,-.1,1.12),9]}cut('b');return[at(.55,.85-d,.24),at(-.25,-.1,.16),9]}
    if(u<.36){cut('a');return[at(.72-d,.80,1.62),at(-1.1,-.2,1.50),9]}if(u<.72){cut('b');return[at(.95,-2.3+d*1.4,.42),at(-.75,.1,1.05),9]}cut('c');return[at(.80,1.05-d*.6,.24),at(-.45,-.15,.34),9]}
  if(M.state!='fly'&&M.state!='rest'||!C.go)return null;if(M.fx!=null&&M.fx<1.5)return null;const b=M.balls[M.cur]||{x:H.pin.x,y:H.pin.y,z:H.pin.z};
  if(M.ft<C.t1)return null;if(M.ft<C.t2){cam.low=.9;cut('d');return[V(b.x-C.dz*C.sg*8.5+C.dx*2.5,b.y+.6,b.z+C.dx*C.sg*8.5+C.dz*2.5),V(b.x+C.dx,b.y,b.z+C.dz),30]}
  cam.low=.3;cut('e');const py=Math.max(0,H.H(...C.P)),q=C.putt?.5:clamp((M.ft-C.t2)/Math.max(.1,C.tb-C.t2),0,1);
  // 땅에 닿으면 낮게 다가가 굴러오는 공을 가까이 보여 줌
  if(!C.putt){const w=smooth(clamp((M.state=='rest'?1:(M.ft-C.tb+.15)/Math.max(.6,(M.path.time-C.tb)*.62)),0,1));if(C.near==null&&w>0)C.near=0;C.near=Math.max(C.near||0,w);const w2=C.near;let ax=C.P[0]-b.x,az=C.P[1]-b.z;const al=Math.hypot(ax,az)||1,D=2.5,X=lerp(C.P[0],b.x+ax/al*D,w2),Z=lerp(C.P[1],b.z+az/al*D,w2),gy=Math.max(0,H.H(X,Z));return[V(X,gy+lerp(C.pin?1.05:1.9,.62,w2),Z),V(b.x,b.y+lerp((C.pin?.2:.3)*q,.40,w2),b.z),14]}
  return[V(C.P[0],py+(C.putt?.42:C.pin?1.05:1.9),C.P[1]),C.putt?V(lerp(H.pin.x,b.x,.6),lerp(H.pin.y,b.y,.6),lerp(H.pin.z,b.z,.6)):V(b.x,b.y+(C.pin?.2:.3)*q,b.z),14]}
// 컴퓨터 상대: 코스마다 다른 인물·옷·펫. 내 캐릭터와 겹치지 않고, 50개 코스의 차림이 모두 다름
const RIVAL={club:{easy:['wood','bamboo','candy','carrot'],normal:['needle','brolly','ice','fish'],hard:['flame','bolt','gold','bat']},out:['basic','sailor','farm','summer','explorer','party','school','hanbok','rain','wizard','chef','winter'],hat:['none','none','cap','none','straw','none','beret']};
function rivalOf(ck,level,mine){const i=COURSES[ck].no-1,L=Object.keys(CHARS).filter(k=>k!=mine),P=Object.keys(PETS),T=['none','petal','leaf','bubble','snowy','confet','star','gold','rainbow','fire'],C=Object.keys(CELEBS),n=L.length,c=RIVAL.club[level];return{...EQD,char:L[i*5%n],outfit:RIVAL.out[(i+Math.floor(i/n))%RIVAL.out.length],caddy:P[(i*3+1)%P.length],club:c[i%c.length],hat:RIVAL.hat[i%RIVAL.hat.length],ball:'coral',trail:level=='easy'?'none':T[1+i%(T.length-1)],celeb:C[i%C.length]}}
// 축하 장면 카메라: 홀 너머에서 선수를 마주 보고 하늘까지 담음. 언덕과 나무가 막지 않는 쪽을 고름
function cheerCam(){const H=W.H,p=H.pin,a=W.actor.g.position,r=Math.hypot(a.x-p.x,a.z-p.z),near=r<6.5,c=near?{x:(p.x+a.x)/2,z:(p.z+a.z)/2}:p,b0=near&&r>.4?Math.atan2(p.x-a.x,p.z-a.z):Math.atan2(W.cam.position.x-p.x,W.cam.position.z-p.z),D=W.cam.aspect<1?7.4:5.2+(near?r*.2:0),g=(x,z)=>Math.max(0,H.H(x,z));let best=null;
  for(const q of[.5,-.5,.85,-.85,.15,1.3,-1.3,1.9,-1.9,2.6,-2.6]){const x=c.x+Math.sin(b0+q)*D,z=c.z+Math.cos(b0+q)*D,y=Math.max(g(x,z)+1.15,g(c.x,c.z)+.7);let bad=Math.abs(q)*1.2+Math.max(0,y-g(c.x,c.z)-2)*1.5;for(let k=1;k<7;k++){const u=k/7;bad+=Math.max(0,g(lerp(x,c.x,u),lerp(z,c.z,u))+.5-lerp(y,g(c.x,c.z)+1,u))*5}for(const t of H.trees){const ux=(c.x-x)/D,uz=(c.z-z)/D,s=clamp((t.x-x)*ux+(t.z-z)*uz,0,D);if(Math.hypot(x+ux*s-t.x,z+uz*s-t.z)<2.2)bad+=5}if(!best||bad<best[0])best=[bad,x,y,z]}
  return{P:V(best[1],best[2],best[3]),L:V(c.x,g(c.x,c.z)+2.15,c.z),c}}
// 업적에 쓰는 샷 기록
function shotStats(p,r,s,d0){const E=k=>r.ev.some(e=>e[1]==k);if(r.res=='water')tally('wet');if(E('tree'))tally('wood');if(E('pole'))tally('pole');const l=r.res=='ok'?lieOf(W.H,r):'';if(p.lie=='bunker'&&r.res!='water'&&l!='bunker')tally('sand');
  if(r.res=='in'){if(s.putt){tally('lputm',Math.floor(d0),true);if(p.pt==1)tally('onep')}else if(d0>2)tally('chip');const q=W.H.th;if(q=='snow')tally('snowh');if(q=='volcano')tally('lavah');if(COURSES[M.course].star==5)tally('s5');if(!SAVE.vis[M.course])SAVE.vis[M.course]=1;tally('vis',Object.keys(SAVE.vis).length,true);RUN.bd=p.n<W.H.par?RUN.bd+1:0;if(RUN.bd>1)tally('bdrow',RUN.bd,true)}
  if((l=='green'||r.res=='in')&&!p.gr&&p.n<=W.H.par-2){p.gr=1;tally('gir')}}
function landed(){const p=cur(),r=M.path,s=M.shot,d0=distPin(M.from),me=isMe(p),far=Math.hypot(r.x-M.from.x,r.z-M.from.z);p.n++;p.fresh=false;M.keep=s.putt?M.cur:-1;M.n++;M.state='rest';M.st=0;if(p.n==1)p.pt=p.gr=0;if(s.putt)p.pt++;if(me)shotStats(p,r,s,d0);
  if(r.res=='in'){W.cad.react('happy');p.done=true;p.tot[M.h]=p.n;const df=p.n-W.H.par,nm=p.n==1?'홀인원!':NAMES(df);M.cc=cheerCam();cam.snap=true;celebrate(p.eq.celeb,W.H.pin.x,W.H.pin.y,W.H.pin.z,1,M.cc.P);banner(nm,p.n+'타로 마쳤어요',2600);W.actor.pose=df<=0?'cheer':'idle';M.wait=df<0?3.9:3.2;
    if(me){tally('holes');const sk=p.n==1?'hio':df<=-3?'alb':df==-2?'eagle':df==-1?'birdie':df==0?'par':'';if(sk)tally(sk);if(!M.fair)petXp(p.eq.caddy,12,1);mission('holes');if(df<=0)mission('par');if(df<0)mission('birdie');earn(Math.round((p.n==1?500:df<=-2?150:df==-1?75:df==0?35:15)*[1,1.15,1.3,1.5,1.7][COURSES[M.course].star-1]),nm);if(s.putt&&d0>5){mission('putt');tally('lput');earn(25,'롱퍼팅')}}}
  else{if(r.res=='water'){const tb=s.tb,sv=tb||p.st.skill=='save'&&!p.saved;if(!sv)p.n++;else if(!tb)p.saved=true;const m0=M;setTimeout(()=>{if(M!=m0)return;banner(tb?'구명 튜브가 떠올랐어요!':sv?PETS[p.eq.caddy].name+' 덕분에 건졌어요!':W.H.C.lava?'용암에 빠졌어요':W.H.C.cloud?'구름 아래로 떨어졌어요':'물에 빠졌어요',sv?'벌타 없이 제자리에서 다시 쳐요':'벌타 1개 · 제자리에서 다시 쳐요',1500)},M.fast?0:650);W.actor.pose='oops';W.cad.react(sv?'happy':'sad');p.pos=M.from}
    else{p.pos={x:r.x,z:r.z};const l=lieOf(W.H,p.pos);W.cad.react(l=='green'&&!s.putt||s.im==2&&l=='fair'?'happy':l=='bunker'||s.putt&&r.left>1.2?'sad':'');if(me){if(s.c==0&&far>210)mission('drive');if(s.c==0&&far>statN('far'))tally('far',far,true);if(l=='green'&&d0>50)mission('green')}
      if(!s.putt)say(l=='green'?'그린에 올랐어요':SURF[l].n+' · '+Math.round(far)+'야드'+(r.carry>30?' (날아서 '+Math.round(r.carry)+')':''),'n');else if(r.left<.9)say('아까워요!','m')}
    M.wait=r.res=='water'?1.9:1.15;
    if(p.n>=W.H.par+6){p.done=true;p.tot[M.h]=W.H.par+6;banner('여기까지!',`${W.H.par+6}타로 기록하고 다음으로 가요`,2000);M.wait=2.2}}
  cards()}
function holeEnd(){BGM.play('result');saveRound();M.state='sheet';hidePlay();const last=M.h==M.holes.length-1;scoreSheet(last);if(last)finish()}
function scoreSheet(last){const s=$('#sheet');const sum=p=>p.tot.reduce((a,b)=>a+b,0),pars=M.holes.map(i=>COURSES[M.course].holes[i].par);
  const part=(f,t,tot)=>`<table><thead><tr><th>이름</th>${M.holes.slice(f,t).map((h,i)=>`<th>${h+1}<small>파${pars[f+i]}</small></th>`).join('')}${tot?'<th>합계</th>':''}</tr></thead><tbody>${M.pl.map(p=>`<tr><td>${esc(p.name)}</td>${M.holes.slice(f,t).map((h,j)=>{const i=f+j;return`<td class="${p.tot[i]?(p.tot[i]<pars[i]?'u':p.tot[i]>pars[i]?'o':''):''}">${p.tot[i]??'–'}</td>`}).join('')}${tot?`<td><b>${sum(p)}</b></td>`:''}</tr>`).join('')}</tbody></table>`,N=M.holes.length;
  s.classList.toggle('wide',N>3);s.innerHTML=`<h2 id="shT">${M.holes[M.h]+1}번 홀 결과</h2>${N>9?part(0,9)+part(9,N,1):part(0,N,1)}<p id="shE"></p><div class="row">${last?'<button class="big" id="again">다시 하기</button><button id="home2">로비로 <kbd>Enter</kbd></button>':`<button class="big" id="nx">다음 홀 (${M.h+2}/${N}) <kbd>Enter</kbd></button>`}</div>`;s.hidden=false;
  if(!last)$('#nx').onclick=()=>{sfx('click');nextHole()};else{$('#home2').onclick=lobby;$('#again').onclick=()=>M.mode=='net'?netAgain():M.replay()}}
function finish(){if(M.over)return;M.over=true;M.state='over';const sum=p=>p.tot.reduce((a,b)=>a+b,0),me=M.pl[0].kind=='me'?M.pl[0]:M.pl.find(isMe),ot=M.pl.find(p=>p!==me);let t='수고했어요!';
  if(ot){const a=sum(me),b=sum(ot);if(a<b){t=M.mode=='local'?me.name+' 승리!':'이겼어요!';sfx('win');BGM.play('win');celebrate(me.eq.celeb,W.H.pin.x,W.H.pin.y,W.H.pin.z);if(M.mode!='local'){mission('win');tally('win');if(M.mode=='cpu'&&M.level=='hard')tally('winh');if(M.mode=='net')tally('winn');earn(M.mode=='cpu'?Math.round(LEVELS[M.level].win*(M.holes.length>1?1:.5)):100,'승리')}}else if(a>b){t=M.mode=='local'?ot.name+' 승리!':'아쉽게 졌어요';BGM.play(M.mode=='local'?'win':'lose')}else t='비겼어요'}
  if(M.holes.length>=9&&me){const d=sum(me)-M.holes.reduce((a,i)=>a+COURSES[M.course].holes[i].par,0);tally('rnd9');if(M.holes.length==18)tally('rnd18');if(d<0){tally('under');tally('low',-d,true)}}
  if(M.holes.length==18&&M.mode!='local'){const d=sum(me)-parOf(COURSES[M.course]),b=SAVE.best[M.course];if(b==null||d<b){SAVE.best[M.course]=d;save();toast('이 코스 최고 기록! '+(d>0?'+'+d:d||'이븐'),'coin')}}$('#shT').textContent=t;$('#shE').textContent=M.earned?`이번 경기에서 조개 ${M.earned}개를 모았어요`:''}

function update(dt){
  if(M){const p=cur();M.st+=dt;
    if(M.state=='intro'){M.it+=dt;if(M.it>3.4)nextTurn()}
    else if(M.state=='aim'){const g=M.g;
      if(human(p)){if(M.top&&!g.s)topKeys(dt);const kt=keys.ArrowLeft||keys.ArrowRight;if(kt&&!g.s){const h=(performance.now()-kt)/1000-.35;if(h>0){const v=keys.Shift?.5:Math.min(M.putt?5:11,.6+h*h*3);M.aim+=(keys.ArrowRight?1:-1)*dt*v*PI/180;place();deck(1);sendAim()}}
        const sp=SPEEDS[SAVE.speed]?SPEEDS[SAVE.speed][1]:.4;if(g.s=='up'){g.u+=g.d*dt*sp;if(g.u>=1){g.u=1;g.d=-1}else if(g.u<=0){g.u=0;g.d=1}}else if(g.s=='down'){g.u+=g.d*dt*sp*.95;if(g.u<=-.12){g.u=-.12;g.d=1}else if(g.u>=.34&&g.d>0)g.d=-1}
        if(g.s=='down'){M.bt=(M.bt||0)+dt;W.actor.swing=-topOf(g.p)*smooth(clamp(M.bt/BACKT,0,1))}else if(!g.s&&W.actor.swing<0)W.actor.swing=Math.min(0,W.actor.swing+dt*6);else if(g.s=='up')W.actor.swing=0;if(g.s)gauge()}
      else if(p.kind=='cpu'){M.think-=dt;if(M.think<1.1&&!M.plan&&M.planP!=p.pos){const m=M,ps=M.planP=p.pos;solveLater(W.H,ps,M.wind,{mul:p.st.far},r=>{M.plan=r;M.think=Math.max(M.think,.45);M.aim=r.shot.a;M.club=r.putt?7:CLUBS.indexOf(r.club);place();cam.snap=false},()=>M==m&&M.state=='aim'&&cur()==p&&p.pos==ps)}
        if(M.think<0&&M.plan){const L=LEVELS[M.level],s={...M.plan.shot},g2=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;s.a+=g2()*(s.putt?L.pa:L.a)*1.5;s.v*=1+g2()*(s.putt?L.pp:L.p);s.c=M.club;s.im=Math.random()<(M.level=='hard'?.7:M.level=='normal'?.4:.15)?2:1;M.plan=M.planP=null;strike(s)}}
      else if(p.kind=='net'){const q=M.netQ[M.n];if(q&&M.st>.7){M.club=q.s.c;M.putt=!!q.s.putt;M.aim=q.s.a;place();strike(q.s,q)}}}
    else if(M.state=='swing'){const pt=M.club==7,own=human(p),back=pt?-.5:-2.3,t=M.st,A=W.actor;
      const dn=pt?.2:.23,C=M.cin,ac=q=>Math.pow(clamp(q,0,1),1.45); // 내려올수록 빨라지는 다운스윙
      if(C){ // 퍼펙트: 근접 화면 세 곳을 돌며 천천히 내려침
        if(C.skip&&!C.sk){C.sk=t;C.from=A.swing}const t0=own?0:.7,top=own?M.sw0:back;
        if(C.sk!=null){A.swing=lerp(C.from,0,ac((t-C.sk)/dn));if(t-C.sk>dn)impact()}
        else if(t<t0)A.swing=back*smooth(t/t0);
        else{C.t=t-t0;const hold=C.T*.34,q=clamp((C.t-hold)/(C.T-hold),0,1);A.swing=C.t<hold?top*(1+.02*Math.sin(C.t/hold*PI)):lerp(top,0,Math.pow(q,1.9));if(q>=1)impact()}}
      else if(own){A.swing=lerp(M.sw0,0,ac(t/dn));if(t>dn)impact()}else{A.swing=t<.7?back*smooth(t/.7):lerp(back,0,ac((t-.76)/dn));if(t>.76+dn)impact()}M.fo=0}
    let ts=1;if(M.state=='fly'&&M.fx!=null){M.fx+=dt;ts=M.fast?1:fxRate(M.fx);if(M.fast||M.fx>2){M.fx=null;cam.low=0;$('#fx').classList.add('out')}}
    if(M.hs>0){M.hs-=dt;ts=0} // 완벽하게 맞히면 아주 잠깐 멈춤
    if(M.state=='fly'||M.state=='rest'){M.fo+=dt*(ts<1&&ts>0?Math.max(ts,.5):ts);if(W.actor.pose=='swing')W.actor.swing=(M.club==7?.45:2.15)*(M.club==7?smooth(M.fo/.45):1-Math.pow(1-clamp(M.fo/.62,0,1),2.4))}
    if(M.state=='fly'){const r=M.path,b=M.balls[M.cur],k=M.shot.putt?1:1.45;const o={x0:b.x,y0:b.y,z0:b.z};M.ft+=dt*k*ts*(M.fast?4:1);const f=Math.min(M.ft/(2*DT),r.pts.length/3-1),i=Math.floor(f),j=Math.min(i+1,r.pts.length/3-1),u=f-i;b.x=lerp(r.pts[i*3],r.pts[j*3],u);b.y=lerp(r.pts[i*3+1],r.pts[j*3+1],u);b.z=lerp(r.pts[i*3+2],r.pts[j*3+2],u);
      if(b.y-Math.max(0,W.H.H(b.x,b.z))<.05)splRoll({...o,x:b.x,z:b.z},M.shot.putt);if(Math.hypot(b.x-o.x0,b.y-o.y0,b.z-o.z0)>.02)trailFx(p,{...o,...b});
      while(M.evi<r.ev.length&&r.ev[M.evi][0]<=M.ft){const[t,e,x,y,z,sf,vn]=r.ev[M.evi++];if(e=='bounce'){if(vn>1.2)sfx(sf=='bunker'||sf=='sand'?'sand':'bounce');const Q=Math.hypot(b.x-o.x0,b.z-o.z0)||1,ux=(b.x-o.x0)/Q,uz=(b.z-o.z0)/Q;splLand(x,y,z,ux,uz,vn,sf)}else{sfx(e);if(e=='water')splWater(x,z,(b.x-o.x0)/(Math.hypot(b.x-o.x0,b.z-o.z0)||1),(b.z-o.z0)/(Math.hypot(b.x-o.x0,b.z-o.z0)||1),.8);if(e=='tree')burst(e,x,y,z)}}
      $('#flyD').textContent=M.shot.putt?'':Math.round(Math.hypot(b.x-M.from.x,b.z-M.from.z))+'야드';
      if(i>=r.pts.length/3-1){if(r.res=='water'||r.res=='in')b.hide=true;landed()}}
    else if(M.state=='rest'&&M.st>M.wait){$('#flyD').textContent='';M.balls[M.cur]=p.done?null:{x:p.pos.x,y:W.H.H(p.pos.x,p.pos.z),z:p.pos.z};nextTurn()}
    W.balls.forEach((m,i)=>{const b=M&&M.balls&&M.balls[i];m.visible=!!b&&!b.hide;if(m.visible){const d=W.cam.position.distanceTo(m.position),near=M.cin&&M.cin.cut=='e'&&!M.cin.putt,s=near?clamp(d/2.4,1,7):clamp(d/(M.state=='fly'&&M.shot&&!M.shot.putt?9.5:13),1,M.top?7:5),ox=m.position.x,oz=m.position.z;m.scale.setScalar(s);m.position.set(b.x,b.y+.048*s,b.z);ballRoll(m,b,s,b.x-ox,b.z-oz)}else m.sh.visible=false});
    const b=M&&M.balls&&M.balls[M.cur];if(b&&!b.hide&&M.state=='fly'){const g=W.H.H(b.x,b.z);W.blob.visible=g>0;W.blob.position.set(b.x,g+.06,b.z);W.blob.scale.setScalar(clamp(.4+(b.y-g)*.05,.4,2)*clamp(W.cam.position.distanceTo(b)/11,1,4))}else W.blob.visible=false;
    if(M&&M.state=='aim'&&!M.top)for(const k in M.use)if(M.use[k])fxAura(k,{x:p.pos.x,y:W.H.H(p.pos.x,p.pos.z),z:p.pos.z},W.actor.g.position,W.H.pin,dt);
    if(M&&M.use.magnet&&M.state=='fly'&&b&&Math.hypot(b.x-W.H.pin.x,b.z-W.H.pin.z)<9)fxAura('magnet',b,W.H.pin,W.H.pin,dt*2);
    if(M)marks()}
  if(W.actor&&W.actor.g.visible){if(W.em&&(W.em.t-=dt)<0){if(W.actor.pose==W.em.pose)W.actor.pose=W.em.back;W.em=null}W.actor.update(dt)}if(W.cad&&W.cad.g.visible)W.cad.update(dt);
  camera(dt);tickWorld(dt)}
function marks(){const p=cur(),on=M.state=='aim'&&human(p),H=W.H;W.grid.visible=(M.state=='aim'||M.state=='swing'||M.state=='fly')&&(M.putt);
  W.aim.visible=on&&!M.putt;W.aimLine.visible=on;W.pinB.visible=on;W.rec.visible=on&&!!M.rec&&!M.putt;W.putt.visible=on&&!!M.rec&&M.putt&&p.st.skill=='putt';
  if(on){const d=range(),x=p.pos.x+Math.sin(M.aim)*d,z=p.pos.z-Math.cos(M.aim)*d,y=Math.max(0,H.H(x,z));const k=clamp(d/75,.6,3)*(M.top?1.6:1);W.aim.position.set(x,y,z);W.aim.scale.set(k,k*9,k);
    const pd=distPin(p.pos),pk=M.putt?.2:clamp(pd/85,.3,3);W.pinB.position.set(H.pin.x,H.pin.y,H.pin.z);W.pinB.scale.set(pk,M.putt?3:pk*22,pk);
    if(M.rec&&!M.putt){const s=M.rec.shot,rd=M.rec.p*M.rec.club.r*p.st.far*SURF[p.lie].pw,rx=p.pos.x+Math.sin(s.a)*rd,rz=p.pos.z-Math.cos(s.a)*rd;W.rec.position.set(rx,Math.max(0,H.H(rx,rz)),rz);const q=clamp(rd/110,.4,2);W.rec.scale.set(q,q*13,q)}
    const a=W.aimLine.geometry.attributes.position;for(let i=0;i<=40;i++){const e=i/40*d,lx=p.pos.x+Math.sin(M.aim)*e,lz=p.pos.z-Math.cos(M.aim)*e;a.setXYZ(i,lx,Math.max(0,H.H(lx,lz))+.06,lz)}a.needsUpdate=true}}
function paintRec(){if(!M.rec||!M.putt)return;const r=M.rec.r.pts,o=[];for(let i=0;i<r.length;i+=24)o.push(r[i],r[i+1]+.08,r[i+2]);W.putt.geometry.dispose();W.putt.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(o,3))}
// 멀리 보기 카메라: 보는 중심을 두고 좌우로 돌리고(yaw), 내려다보는 각도(pitch)를 조절. 기본값은 예전 화면과 같음
const TOPP0=Math.atan2(1,.35),TOPP_MIN=.2,TOPP_MAX=1.45,TOPR=Math.hypot(1,.35);
// 보는 방향(XZ). yaw가 0이면 조준 방향과 같음
function topDir(){const a=M.aim,y=M.yaw||0,s=Math.sin(a),o=-Math.cos(a);return[s*Math.cos(y)-o*Math.sin(y),s*Math.sin(y)+o*Math.cos(y)]}
// k: left/right/up/down. n: 도(회전) 또는 지도 이동 거리(sh=Shift). 좌우는 화면 왼쪽/오른쪽 쪽으로 움직임
function topStep(k,n,sh){
  if(sh){const H=W.H,q=cur().pos,[fs,fo]=topDir(),hz=k=='left'||k=='right',sg=k=='right'||k=='up'?1:-1,dx=hz?-fo*sg:fs*sg,dz=hz?fs*sg:fo*sg;M.pan[0]=clamp(M.pan[0]+dx*n,H.x0-q.x,H.x0+H.w-q.x);M.pan[1]=clamp(M.pan[1]+dz*n,H.z0-q.z,H.z0+H.l-q.z)}
  else if(k=='left'||k=='right')M.yaw=(M.yaw||0)+(k=='right'?1:-1)*n*PI/180;
  else M.pitch=clamp((M.pitch??TOPP0)+(k=='up'?1:-1)*n*PI/180,TOPP_MIN,TOPP_MAX)}
// 멀리 보기에서 누르고 있는 키: W A S D는 지도 이동, Shift+위아래는 내려다보는 각도. 좌우 방향키는 평소처럼 치는 방향이라 여기서 다루지 않음
function topKeys(dt){const wk=walkIn(dt);if(wk){const q=M.zoom*(M.putt?14:70);if(wk[0])topStep(wk[0]>0?'right':'left',Math.abs(wk[0])*q,true);if(wk[1])topStep(wk[1]>0?'up':'down',Math.abs(wk[1])*q,true)}
  if(!keys.Shift)return;const now=performance.now();for(const[k,n]of[['up','ArrowUp'],['down','ArrowDown']]){const t=keys[n]?(now-keys[n])/1000-.35:0;if(t>0)topStep(k,40*Math.min(1,.2+3*t*t)*dt)}}
// W A S D: 보는 방향은 그대로 두고 카메라만 앞뒤·좌우로 옮김. Shift를 누르면 빠르게. 샷을 시작하면 제자리로 돌아옴
function walkIn(dt){const now=performance.now(),k=c=>keys[c]?1:0,x=k('KeyD')-k('KeyA'),z=k('KeyW')-k('KeyS');if(!x&&!z)return null;const t0=Math.min(...['KeyW','KeyA','KeyS','KeyD'].filter(c=>keys[c]).map(c=>keys[c])),v=Math.min(1,.25+(now-t0)/1400)*(keys.Shift?2.2:1);return[x*v*dt,z*v*dt]}
function walk(dt){if(M.g.s)return;const w=walkIn(dt);if(!w)return;const F=M.free||(M.free=[0,0]),sp=M.putt?9:34;F[0]=clamp(F[0]+w[0]*sp,-70,70);F[1]=clamp(F[1]+w[1]*sp,-30,distPin(cur().pos)+30)}
function camera(dt){const c=W.cam,H=W.H;let P,L,k=7;
  // 친 직후에는 잠깐 그 자리에 머물러 모래·풀·눈이 튀는 모습을 보여 줌
  if(M&&M.state=='fly'&&M.hold>0&&!M.fast&&cam.mode=='fly'&&!M.cin){M.hold-=dt;return}
  if(!M||cam.mode=='menu'){const a=.0+Math.sin(W.t*.12)*.1;P=V(Math.sin(a)*5.4+.0,H.tee.y+1.75,Math.cos(a)*5.4);if(lob.z)P.multiplyScalar(1).lerp(V(0,H.tee.y+1.2,0),.18);L=V(0,H.tee.y+.92,0);P.x+=.2}
  else if(cam.mode=='intro'){const u=smooth(clamp((M.it-.4)/2.7,0,1)),h=H.pin,a=aimTo(H.tee,h);const x=lerp(h.x,0,u),z=lerp(h.z,0,u);P=V(x-Math.sin(a)*lerp(26,9,u),Math.max(H.H(x,z),0)+lerp(10,3.4,u)+Math.sin(u*PI)*26,z+Math.cos(a)*lerp(26,9,u));L=V(x+Math.sin(a)*lerp(0,30,u),Math.max(0,H.H(x,z))+lerp(0,1,u),z-Math.cos(a)*lerp(0,30,u));k=5}
  else{const p=cur(),s=Math.sin(M.aim),o=-Math.cos(M.aim),bx=p.pos.x,bz=p.pos.z,by=H.H(bx,bz),cc=M.state=='rest'&&M.cc,w=cc?Math.sin(M.st*.35)*.5:0,ci=cc?[V(cc.P.x+(cc.P.z-cc.c.z)*w*.12,cc.P.y+w*.35,cc.P.z-(cc.P.x-cc.c.x)*w*.12),cc.L,6]:M.state!='aim'&&M.cin?cineCam():null;
    if(ci)return cam.apply(ci[0],ci[1],dt,ci[2]);if(M.cin&&M.state!='aim'&&M.cin.cut){M.cin.cut='';cam.low=0;cam.snap=true}
    if(M.state=='aim'&&!M.top&&human(p))walk(dt);
    if(M.top&&M.state=='aim'){const d=M.putt?distPin(p.pos)*.5:range()*.62,h=(M.putt?Math.max(9,d*2.6):Math.max(50,range()*.62))*M.zoom,X=bx+M.pan[0],Z=bz+M.pan[1],[fs,fo]=topDir(),el=M.pitch??TOPP0,R=h*TOPR,hd=R*Math.cos(el),hv=R*Math.sin(el);P=V(X+fs*(d-hd),by+hv,Z+fo*(d-hd));L=V(X+fs*d,by,Z+fo*d);k=18}
    else if(cam.mode=='aim'||M.state=='swing'||(M.shot&&M.shot.putt&&cam.mode=='fly')){let q=0;const e=M.putt?4.6:6.1,n=W.cam.aspect<1?1.15:1;if(cam.mode=='fly'){const b=M.balls[M.cur];if(b)q=Math.max(0,((b.x-M.from.x)*s+(b.z-M.from.z)*o)*.6)}const ex=M.from&&M.state!='aim'?M.from.x:bx,ez=M.from&&M.state!='aim'?M.from.z:bz,ey=H.H(ex,ez);P=V(ex-s*(e*n-q)-o*-.35,ey+(M.putt?2.5:2.5),ez-o*(e*n-q)+s*-.35*-1);const f=M.putt?Math.min(16,Math.max(3,distPin({x:ex,z:ez})*.62)):14;L=V(ex+s*f,ey+(M.putt?-.25:.75),ez+o*f);if(!M.putt)L.y-=clamp(H.H(P.x,P.z)+.9-P.y,0,5);if(M.free&&M.state=='aim'){const[a,b]=M.free,X=-o*a+s*b,Z=s*a+o*b,g=Math.max(0,H.H(P.x+X,P.z+Z))-Math.max(0,H.H(P.x,P.z));P.add(V(X,g,Z));L.add(V(X,g,Z));k=14}}
    else if(M.state=='fly'&&M.fx!=null&&M.fx<1.5){const f=M.from,y=H.H(f.x,f.z),b=M.balls[M.cur],one=M.fx<.42,rx=-o,rz=s;cam.low=.3;const kick=matchMedia('(prefers-reduced-motion:reduce)').matches?0:Math.max(0,1-M.fx/.35)*.09;
      if(one){P=V(f.x+rx*2.9+s*1.1,y+.75,f.z+rz*2.9+o*1.1);L=V(f.x-rx*.5,y+.85,f.z-rz*.5)}else{P=V(f.x-s*3.4+rx*.8,y+.55,f.z-o*3.4+rz*.8);L=V(b.x,Math.max(b.y,y+.5),b.z)}
      if(M.fxc!=one){M.fxc=one;cam.snap=true}cam.apply(P,L,dt,8);W.cam.position.x+=(Math.random()-.5)*kick;W.cam.position.y+=(Math.random()-.5)*kick;
      W.cam.updateMatrixWorld();const q=V(b.x,b.y+.05,b.z).project(W.cam),e=$('#fx').style;e.setProperty('--x',(q.x+1)*50+'%');e.setProperty('--y',(1-q.y)*50+'%');cam.t=1;return}
    else{cam.low=0;cam.t+=dt;const b=M.balls[M.cur]||V(H.pin.x,H.pin.y,H.pin.z),r=M.path;if(cam.t<.35&&!M.fast)return cam.apply(P=cam.p.clone(),V(b.x,b.y,b.z),dt,4);let dx=b.x-M.from.x,dz=b.z-M.from.z,D=Math.hypot(dx,dz)||1;dx/=D;dz/=D;const near=M.ft>r.time*.62||M.state=='rest',back=near?8:13,up=near?3.6:4.5;P=V(b.x-dx*back,Math.max(b.y,0)+up,b.z-dz*back);L=V(b.x+dx*2,b.y,b.z+dz*2);k=near?3.2:4.5}}
  cam.apply(P,L,dt,k)}
cam.apply=(P,L,dt,k)=>{const g=W.H.H(P.x,P.z);P.y=Math.max(P.y,Math.max(0,g)+(cam.low||.9));if(cam.snap){cam.p.copy(P);cam.l.copy(L);cam.snap=false}else{const e=1-Math.exp(-dt*k);cam.p.lerp(P,e);cam.l.lerp(L,Math.min(1,e*1.6))}W.cam.position.copy(cam.p);W.cam.lookAt(cam.l)};
function emote(k,from){if(!M||!has(EMOTES,k))return;const e=EMOTES[k],i=from??M.pl.findIndex(isMe),ch=M.pl[i]&&M.pl[i].eq.char;if(ch)voice(ch,k);if(from==null)tally('emo');const c=$$('#cards .card')[i];if(c){const b=document.createElement('span');b.className='bub';b.textContent=lineOf(ch,k)||e.say;c.append(b);setTimeout(()=>b.remove(),2400)}
  if(M.cur==i&&W.actor&&W.actor.pose!='swing'&&!M.g.s){W.em={t:2.2,pose:e.pose,back:M.state=='aim'?'address':'idle'};W.actor.pose=e.pose;W.actor.t=0;fxEmote(k,W.actor.g.position)}}
