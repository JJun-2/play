// 로비, 코스 고르기, 상점, 펫
'use strict';
const lob={try:{},z:0},keys={};
const PLAY={course:'c1',tier:'easy',len:'1',hole:0,level:'easy',mode:'cpu',p2:'chorong',holes(){const r=(a,n)=>Array.from({length:n},(_,i)=>a+i);return{1:[this.hole],3:r(Math.min(15,this.hole),3),f:r(0,9),b:r(9,9),18:r(0,18)}[this.len]}};
const hasArt=k=>!!(ART[k+'Face']&&ART[k+'Full']);
const icon=(cat,k)=>{if(cat=='char'&&hasArt(k))return`<img class="face" src="${ART[k+'Face']}" alt="">`;const id=thumbId(cat,k);return thumbs[id]?`<img src="${thumbs[id]}" alt="">`:`<img data-th="${cat}|${k}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="">`};
{const st=document.createElement('style');st.textContent=Object.keys(COURSES).map(k=>`.art-${k}{background-image:url(img/${k}.webp?v=21)!important}`).join('');document.head.append(st)}
function setArt(k){$('#art').className='art-'+k}
function splash(i){const e=$('#splash'),o=W.H.o;e.className='art-'+M.course;e.innerHTML=`<b>${COURSES[M.course].name} <span class="st">${'★'.repeat(COURSES[M.course].star)}</span></b><strong>${i+1}번 홀</strong><span>파 ${W.H.par} · ${W.H.len}야드 · ${o.nm}</span>`;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(splash.t);splash.t=setTimeout(()=>e.hidden=true,1900)}
function show(id){$('#poster').hidden=true;$$('.panel').forEach(p=>p.hidden=p.id!=id);$('#menu').hidden=!id;closePops()}
function lobby(){document.body.classList.remove('cine');sfx('click');BGM.play('opening');const wasNet=M&&M.mode=='net';if(M&&M.gone)clearTimeout(M.gone);M=null;if(wasNet&&NET.host)NET.start=null,pub({start:null});$('#hud').hidden=$('#sheet').hidden=true;document.body.classList.remove('playing');if(!W.H)buildHole(PLAY.course,0);menuStage(true);setArt(PLAY.course);$('#splash').hidden=true;
  W.balls.forEach(b=>b.visible=false);['aim','rec','pinB','aimLine','putt','blob'].forEach(k=>W[k].visible=false);W.windS=2.5;W.windA=.4;cam.mode='menu';cam.snap=true;lob.try={};shiftView();dressLobby();home()}
function home(){$('#home .mis').textContent='오늘의 미션 '+missions().filter(k=>SAVE.got[k]).length+'/3';const r=SAVE.round,b=$('#resume');b.hidden=!(r&&COURSES[r.course]&&r.holes&&r.h<r.holes.length);if(!b.hidden)b.innerHTML=`하던 경기 이어하기<small>${COURSES[r.course].name} · ${r.holes[r.h]+1}번 홀부터 (${r.h}/${r.holes.length}홀 완료)</small>`;{const n=achWait().length+mileWait().length;$('#achB').innerHTML='업적'+(n?`<i>${n}</i>`:'')}show('home')}
function shiftView(){const w=innerWidth,h=innerHeight;if(M){if(w>760)W.cam.clearViewOffset();else W.cam.setViewOffset(w,h,0,h*.13,w,h);return}if(w>760)W.cam.setViewOffset(w,h,-w*.25,-h*.17,w,h);else W.cam.setViewOffset(w,h,0,h*.19,w,h)}
const lookKey=e=>['char','outfit','club','hat','glass','back','neck'].map(k=>e[k]).join();
function actorOf(e){const key=lookKey(e);if(!W.actors)W.actors={};let a=W.actors[key];if(!a){const ks=Object.keys(W.actors).filter(k=>k[0]!='#');if(ks.length>14){const o=W.actors[ks[0]];if(o!==W.actor){W.scene.remove(o.g);o.g.traverse(m=>m.geometry&&m.geometry!==_star&&m.geometry.dispose());delete W.actors[ks[0]]}}a=W.actors[key]=makeChar(e);W.scene.add(a.g)}return a}
function petActor(e){if(!W.actors)W.actors={};const key='#'+e.caddy+e.pethat;let c=W.actors[key];if(!c){c=W.actors[key]=makeCaddy(e.caddy,e.pethat);W.scene.add(c.g)}return c}
function showPoster(k){const e=$('#poster'),on=!M&&!$('#shop').hidden&&shopCat=='char'&&k&&hasArt(k);e.hidden=!on;if(on){e.querySelector('img').src=ART[k+'Full'];e.querySelector('b').textContent=CHARS[k].name;e.querySelector('span').textContent=CHARS[k].type}}
function dressLobby(){const e={...SAVE.eq,...lob.try},H=W.H;showPoster(e.char);for(const a of Object.values(W.actors||{}))a.g.visible=false;W.em=null;
  const a=actorOf(e);W.actor=a;a.g.visible=true;a.pose='idle';a.club('w');a.swing=0;a.g.position.set(0,H.tee.y,0);a.g.rotation.y=-.2;
  const c=petActor(e),big=!$('#petP').hidden;c.g.scale.setScalar(big?1.25:.9);W.cad=c;c.g.visible=true;c.g.position.set(big?.9:.85,H.tee.y,big?.5:.15);c.g.rotation.y=-.35;sunAt(0,H.tee.y,0)}
const seg=(id,opts,val,fn)=>{const e=$(id);e.innerHTML=opts.map(([k,n,x])=>`<button data-k="${k}" aria-pressed="${k==val}">${x||''}<span>${n}</span></button>`).join('');e.onclick=v=>{const b=v.target.closest('button');if(!b)return;sfx('click');fn(b.dataset.k)}};
const parOf=c=>c.holes.reduce((a,h)=>a+h.par,0);
// 고른 코스가 목록에서 보이게 (휴대폰은 옆으로 넘기는 목록)
function showCourse(sf){const el=$('#crs'+sf),b=el.querySelector('[aria-pressed=true]');if(!b||!el.clientWidth)return;const e=el.getBoundingClientRect(),q=b.getBoundingClientRect();el.scrollLeft+=q.left-e.left-(e.width-q.width)/2;el.scrollTop+=q.top-e.top-(e.height-q.height)/2}
// 코스 고르기: 난이도, 코스, 홀 수
function picker(sf,draw){const C=COURSES[PLAY.course],starOf=s=>`<span class="st" aria-label="별 ${s}개">${'★'.repeat(s)}<em>${'★'.repeat(5-s)}</em></span>`;seg('#tier'+sf,Object.entries(STARS).map(([k,t])=>[k,`${t.w}<small>${COURSE_LIST.filter(c=>c.s==k).length}개 코스</small>`,starOf(+k)]),PLAY.star,k=>{PLAY.star=+k;if(COURSES[PLAY.course].star!=k)PLAY.course=Object.keys(COURSES).find(c=>COURSES[c].star==k);setArt(PLAY.course);draw();$('#crs'+sf).scrollTop=0;showCourse(sf)});
  const el=$('#crs'+sf),top=el.scrollTop,left=el.scrollLeft;$$('.pickN').forEach(e=>e.textContent=C.no+'. '+C.name);el.innerHTML=Object.entries(COURSES).filter(([,c])=>c.star==PLAY.star).map(([k,c])=>{const b=SAVE.best[k];return`<button data-k="${k}" aria-pressed="${k==PLAY.course}"><i class="art-${k}"></i><b>${c.no}. ${c.name}</b><small>${starOf(c.star)}</small><small>${c.land} · 파 ${parOf(c)}${b!=null?` · 최고 ${b>0?'+'+b:b||'이븐'}`:''}</small></button>`}).join('');el.scrollTop=top;el.scrollLeft=left;el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,now=performance.now(),twice=picker.k==k&&now-picker.t<450;picker.k=k;picker.t=now;sfx('click');PLAY.course=k;setArt(k);
    // 같은 코스를 빠르게 두 번 누르면 바로 시작
    if(twice){picker.k='';if(sf=='2'){if(NET.other)hostStart();else toast('친구가 들어오면 시작할 수 있어요')}else begin();return}draw()};
  seg('#len'+sf,[['1','1홀'],['3','3홀'],['f','전반 9홀'],['b','후반 9홀'],['18','18홀']],PLAY.len,k=>{PLAY.len=k;draw()});
  const hb=$('#hb'+sf),s=$('#hole'+sf);hb.hidden=!['1','3'].includes(PLAY.len);s.innerHTML=C.holes.map((h,i)=>`<option value="${i}" ${i==PLAY.hole?'selected':''}>${i+1}번 홀 · 파 ${h.par} · ${h.L}야드 · ${h.nm}</option>`).join('');s.onchange=()=>{PLAY.hole=+s.value}}
function setup(mode){PLAY.mode=mode;$('#setT').textContent={cpu:'컴퓨터와 대전',local:'한 컴퓨터로 둘이',solo:'혼자 연습',net:''}[mode];
  const draw=()=>{picker(mode=='net'?'2':'',draw);$('#lvBox').hidden=mode!='cpu';$('#contL').hidden=mode=='solo';$('#p2Box').hidden=mode!='local';seg('#lv',Object.entries(LEVELS).map(([k,l])=>[k,l.n]),PLAY.level,k=>{PLAY.level=k;draw()});if(mode=='cpu'){const e=rivalOf(PLAY.course,PLAY.level,SAVE.eq.char);$('#rival').textContent='이 코스의 상대 · '+CHARS[e.char].name+' ('+OUTFITS[e.outfit].name+', '+CHARS[e.char].type+')'}
    seg('#p2',Object.entries(CHARS).filter(([k])=>owned('char',k)).map(([k,c])=>[k,c.name,icon('char',k)]),PLAY.p2,k=>{PLAY.p2=k;draw()})};PLAY.star=COURSES[PLAY.course].star;draw();if(mode!='net'){show('setup');showCourse('')}}
function begin(){const m=PLAY.mode,fair=m=='local'?$('#fair1').checked:false,go=()=>{const pl=[player(myNick(),'me',{...SAVE.eq},fair)];
    if(m=='cpu'){const e=rivalOf(PLAY.course,PLAY.level,SAVE.eq.char);pl.push(player('컴퓨터 '+CHARS[e.char].name,'cpu',e,true))}
    if(m=='local')pl.push(player('친구','local',{...EQD,char:PLAY.p2,caddy:'robot',ball:'coral'},fair));
    startMatch({mode:m,course:PLAY.course,holes:PLAY.holes(),seed:Math.random()*1e6|0,fair,cont:$('#cont1').checked,level:PLAY.level,pl,replay:go})};go()}
function saveRound(){if(!M||M.mode=='net')return;SAVE.round=M.h+1<M.holes.length?{mode:M.mode,course:M.course,holes:M.holes,seed:M.seed,fair:M.fair,cont:M.cont,level:M.level,h:M.h+1,pl:M.pl.map(p=>({name:p.name,kind:p.kind,eq:p.eq,tot:p.tot}))}:null;save()}
function resumeRound(){const r=SAVE.round;if(!r)return;Object.assign(PLAY,{mode:r.mode,course:r.course,level:r.level||'easy'});const pl=r.pl.map(q=>{const p=player(q.name,q.kind,q.kind=='me'?{...SAVE.eq}:cleanEq(q.eq),r.fair||q.kind=='cpu');p.tot=q.tot.slice(0,r.h);return p});startMatch({...r,h0:r.h,pl,replay:begin})}

// 상점. 날마다 다른 물건 여섯 개를 30% 싸게
let saleD='',saleL={};function sales(){const d=today();if(saleD==d)return saleL;saleD=d;saleL={};let h=23;for(const c of d)h=h*37+c.charCodeAt(0)|0;const r=rng(h);for(const c of['outfit','acc','club','ball','trail','celeb']){const L=Object.keys(CATS[c][1]).filter(k=>PRICE[c][k]>0);saleL[c+':'+L[r()*L.length|0]]=1}return saleL}
const costOf=(c,k)=>c=='item'||c=='food'?CATS[c][1][k].price:sales()[c+':'+k]?Math.round(PRICE[c][k]*.07)*10:PRICE[c][k];
let shopCat='outfit',armed='';
const eqKey=(cat,k)=>cat=='acc'?ACC[k].slot:cat;
function shop(cat){shopCat=typeof cat=='string'?cat:shopCat;armed='';lob.try={};show('shop');dressLobby();$('#tabs').innerHTML=Object.entries(CATS).map(([k,v])=>`<button role="tab" data-k="${k}" aria-selected="${k==shopCat}">${v[0]}</button>`).join('');$('#goods').scrollTop=0;drawShop();$('#tabs [aria-selected=true]').scrollIntoView({block:'nearest',inline:'center'})}
function drawShop(){const sN=Object.keys(sales()).filter(k=>!SAVE.own[k]).map(k=>{const[c,i]=k.split(':');return CATS[c][0]+' '+CATS[c][1][i].name});$('#shopN').textContent=sN.length?'오늘의 할인: '+sN.join(', '):'오늘의 할인 물건을 모두 샀어요';const L=CATS[shopCat][1],S={hat:'모자',glass:'안경',back:'등',neck:'목'};$('#goods').innerHTML=Object.entries(L).map(([k,o])=>{const id=shopCat+':'+k,it=shopCat=='item'?SAVE.items:shopCat=='food'?SAVE.food:null,own=!it&&owned(shopCat,k),q=eqKey(shopCat,k),on=SAVE.eq[q]==k,pr=costOf(shopCat,k),sl=!it&&!own&&sales()[id],onl=SHOPX.only[id]&&!own,eqp=q in SAVE.eq;
    const b=onl?`<button class="only" data-go="ach">업적 보상</button>`:it||!own?`<button class="buy" data-buy="${k}">${armed==id?'한 번 더 누르면 구매':(sl?`<s>${PRICE[shopCat][k].toLocaleString('ko-KR')}</s>`:'')+SHELL+pr.toLocaleString('ko-KR')}</button>`:eqp?`<button class="${on?'on':'use'}" data-use="${k}" ${on&&shopCat!='acc'?'disabled':''}>${on?(shopCat=='acc'?'벗기':'사용 중'):'사용하기'}</button>`:`<button class="on" disabled>보유 중</button>`;
    const tag=it?(it[k]||0)+'개':shopCat=='acc'?S[o.slot]:shopCat=='caddy'?o.kind+(own?' · 레벨 '+petLv(petOf(k).xp).l:''):o.type||'';
    return`<article data-k="${k}" class="${on?'sel':''} ${lob.try[q]==k?'try':''}"><button class="pic" data-try="${k}" aria-label="${o.name} 미리 보기">${icon(shopCat,k)}</button><h3>${o.name}${tag?` <small>${tag}</small>`:''}${sl?' <span class="sale">30% 할인</span>':''}</h3><p>${o.desc||'“'+esc(o.say)+'”'}</p>${shopCat=='char'?statBars(o):''}${b}</article>`}).join('')}
const statBars=o=>`<dl class="st">${[['비거리',(o.far-.95)/.13],['정확도',(o.zone-.7)/.85],['회전',(o.spin-.8)/.85],['바람 대응',.25+(o.wind||0)*4.5],['퍼팅',.3+(o.cup||0)*3.6]].map(([n,v])=>`<dt>${n}</dt><dd><i style="width:${Math.round(clamp(v,.08,1)*100)}%"></i></dd>`).join('')}</dl>`;
const LOOK=['char','outfit','club','caddy','pethat','acc'];
function tryOn(k){if(LOOK.includes(shopCat)){lob.try={[eqKey(shopCat,k)]:k};dressLobby();if(['caddy','pethat'].includes(shopCat))W.cad.react('happy')}
  else if(shopCat=='emote'){W.actor.t=0;W.actor.pose=EMOTES[k].pose;W.em={t:2.5,pose:EMOTES[k].pose,back:'idle'};voice(SAVE.eq.char,k);fxEmote(k,W.actor.g.position)}
  else if(shopCat=='celeb'){fxClear();celebrate(k,0,W.H.tee.y+.05,-.9,.42)}
  else if(shopCat=='food'){W.cad.react('eat');fxFood(k,W.cad.g.position)}
  else if(shopCat=='item'){fxItem(k,W.actor.g.position,1);lob.item={k,t:0}}
  else if(shopCat=='trail'){FX.rb.length=0;lob.trail={k,t:0}}}
$('#goods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.try){sfx('click');tryOn(d.try);drawShop();return}
  if(d.use){sfx('click');const q=eqKey(shopCat,d.use);SAVE.eq[q]=shopCat=='acc'&&SAVE.eq[q]==d.use?'none':d.use;save();lob.try={};dressLobby();if(!LOOK.includes(shopCat))tryOn(d.use);drawShop();return}
  if(d.buy){const k=d.buy,bag=shopCat=='item'?SAVE.items:shopCat=='food'?SAVE.food:null,id=shopCat+':'+k,L=CATS[shopCat][1],pr=costOf(shopCat,k);if(pr<0)return;if(SAVE.coin<pr){toast(`조개가 ${(pr-SAVE.coin).toLocaleString('ko-KR')}개 모자라요`);return}
    if(armed!=id){armed=id;tryOn(k);drawShop();return}armed='';SAVE.coin-=pr;const q=eqKey(shopCat,k);if(bag)bag[k]=(bag[k]||0)+1;else{SAVE.own[id]=1;if(q in SAVE.eq)SAVE.eq[q]=k}lob.try={};if(!bag)tally('own',ownN(),true);save();coins();sfx('buy');toast(L[k].name+' 구입 완료');dressLobby();drawShop()}};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){sfx('click');shop(b.dataset.k)}};
// 업적: 내 횟수, 목표, 친구와 비교
const statTx=(k,v)=>k=='far'?(v?v+'야드':'–'):STATX[k]?(k=='low'?(v?v+'타 줄임':'–'):v.toLocaleString('ko-KR')+STATX[k][1]):v+(k=='holes'?'홀':'번');
let acTab='전체';const mileIcon=m=>icon(m[1]=='hat'?'acc':m[1],m[2]);
function achUI(){show('ach');const n=achN(),ks=Object.keys(ACHS),W8=achWait(),mw=mileWait(),sum=W8.reduce((a,k)=>a+ACHS[k][3],0)+mw.reduce((a,m)=>a+m[3],0);
  $('#acN').innerHTML=Object.keys({...STATS,...STATX}).filter(k=>STATS[k]||statN(k)).map(k=>`<div><dt>${STATS[k]||STATX[k][0]}</dt><dd>${statTx(k,statN(k))}</dd></div>`).join('');
  $('#acC').textContent=`업적 ${n} / ${ks.length}`;{const b=$('#acAll');b.hidden=!sum;b.innerHTML='모두 받기 '+SHELL+sum.toLocaleString('ko-KR')}
  $('#acM').innerHTML=MILES.map((m,i)=>{const got=SAVE.mil[i],can=n>=m[0]&&!got;return`<button data-m="${i}" class="${can?'can':got?'':'no'}" ${can?'':'disabled'}>${mileIcon(m)}<b>${mileName(m)}</b><span>${got?'받았어요':can?'보상 받기':'업적 '+m[0]+'개'}</span><span>${SHELL}${m[3].toLocaleString('ko-KR')}</span></button>`}).join('');
  seg('#acT',['전체','스코어','샷','그린','대전','코스','생활'].map(t=>{const w=W8.filter(k=>t=='전체'||ACHS[k][4]==t).length;return[t,t+(w?' ('+w+')':'')]}),acTab,t=>{acTab=t;achUI()});
  const rk=k=>SAVE.ach[k]?SAVE.rew[k]?3:0:1,pr=k=>Math.min(1,statN(ACHS[k][1])/ACHS[k][2]);
  // 같은 기록의 업적은 아직 못 이룬 것 가운데 가장 가까운 단계만 보여 목록을 짧게 유지
  const next={},L=ks.filter(k=>acTab=='전체'||ACHS[k][4]==acTab).filter(k=>SAVE.ach[k]||acTab!='전체'||!next[ACHS[k][1]]&&(next[ACHS[k][1]]=1)).sort((a,b)=>rk(a)-rk(b)||(SAVE.ach[a]?0:pr(b)-pr(a)));
  $('#acL').innerHTML=L.map(k=>{const a=ACHS[k],on=!!SAVE.ach[k],get=on&&!SAVE.rew[k];return`<li class="${get?'get':on?'on':''}"><div><b>${a[0]}</b><i><span style="width:${pr(k)*100}%"></span></i><small>${on?SAVE.ach[k]+' 달성':(STATS[a[1]]||STATX[a[1]][0])+' '+statTx(a[1],Math.min(statN(a[1]),a[2])).replace('–','0')+' / '+statTx(a[1],a[2])}</small></div>${get?`<button data-a="${k}">${SHELL}${a[3].toLocaleString('ko-KR')} 받기</button>`:`<em>${on?'받았어요':SHELL+a[3].toLocaleString('ko-KR')}</em>`}</li>`}).join('')}
function achTake(ks,ms){let n=0;for(const k of ks)if(SAVE.ach[k]&&!SAVE.rew[k]){SAVE.rew[k]=1;n+=ACHS[k][3]}
  for(const i of ms){const m=MILES[i];if(!m||SAVE.mil[i]||achN()<m[0])continue;SAVE.mil[i]=1;n+=m[3];SAVE.own[mileId(m)]=1;if(m[1]in SAVE.eq)SAVE.eq[m[1]]=m[2];toast('특별 보상: '+mileName(m),'coin');celebrate(SAVE.eq.celeb,0,W.H.tee.y+.05,-.9,.42)}
  if(n){SAVE.coin+=n;tally('coins',n);tally('own',ownN(),true);coins();toast('+'+n.toLocaleString('ko-KR')+' 조개 · 업적 보상','coin');sfx('win');dressLobby()}achUI()}
$('#acL').onclick=e=>{const b=e.target.closest('[data-a]');if(b)achTake([b.dataset.a],[])};
$('#acM').onclick=e=>{const b=e.target.closest('[data-m]');if(b&&!b.disabled)achTake([],[+b.dataset.m])};
$('#acAll').onclick=()=>achTake(achWait(),mileWait().map(m=>MILES.indexOf(m)));
// 온라인 대기 화면의 프로필: 얼굴, 이름, 업적 횟수
const profile=(n,ch,c,who)=>`<article>${icon('char',ch)}<div><b>${esc(n)}</b><small>${who}${c?` · 업적 ${c.a}/${Object.keys(ACHS).length}`:''}</small></div>${c?`<dl>${['hio','alb','eagle','birdie','pf','win'].map(k=>`<div><dt>${STATS[k]}</dt><dd>${c.s[k]}</dd></div>`).join('')}<div class="w"><dt>최장 드라이브</dt><dd>${statTx('far',c.s.far)}</dd></div></dl>`:'<small>업적 정보가 없어요</small>'}</article>`;
async function copyTx(t,msg){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove()}toast(ok?msg:'복사하지 못했어요. 아래 칸의 글자를 직접 복사해 주세요');return ok}
// 기록 저장과 불러오기
const bakOf=()=>{try{return localStorage.getItem(KEY+'-bak')}catch(e){return null}},bkMsg=t=>{$('#bkMsg').textContent=t};
$('#bkFile').onclick=()=>{sfx('click');const a=document.createElement('a'),u=URL.createObjectURL(new Blob([saveCode()],{type:'text/plain'}));a.href=u;a.download='바람섬골프_기록_'+today()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);bkMsg('기록 파일을 내려받았어요. 다른 컴퓨터에서 이 파일을 불러오세요.')};
$('#bkCopy').onclick=async()=>{sfx('click');const c=saveCode();if(!await copyTx(c,'기록 코드를 복사했어요'))$('#bkIn').value=c};
let bkT='';function bkAsk(t){const d=openCode('BSGSAVE',t);if(!d||typeof d.coin!='number'){bkT='';$('#bkYes').hidden=true;return bkMsg('기록이 맞지 않아요. 빠진 글자가 없는지 확인해 주세요.')}bkT=t;const n=k=>Math.max(0,Math.floor(+(d.stat&&d.stat[k])||0));bkMsg(`불러올 기록: 조개 ${Math.floor(d.coin).toLocaleString('ko-KR')}개, 홀인원 ${n('hio')}번, 이글 ${n('eagle')}번, 버디 ${n('birdie')}번. 이 컴퓨터의 지금 기록은 이 기록으로 바뀌어요.`);$('#bkYes').hidden=false}
$('#bkOpen').onclick=()=>{sfx('click');$('#bkF').click()};$('#bkF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>5e5)return bkMsg('기록 파일이 아니에요.');bkAsk(await f.text())};
$('#bkPut').onclick=()=>{sfx('click');const t=$('#bkIn').value.trim();if(!t)return bkMsg('기록 코드를 붙여 넣어 주세요.');bkAsk(t)};
$('#bkYes').onclick=()=>{if(bkT&&loadCode(bkT)){location.reload()}else bkMsg('불러오지 못했어요. 이 컴퓨터의 기록은 그대로예요.')};
$('#bkUndo').onclick=()=>{const b=bakOf();if(!b)return;try{const now=JSON.stringify(SAVE);localStorage.setItem(KEY,b);localStorage.setItem(KEY+'-bak',now);location.reload()}catch(e){}};
function mis(){show('mission');$('#misL').innerHTML=missions().map(k=>{const m=MISSIONS[k],v=Math.min(m[1],SAVE.prog[k]||0);return`<li><div><b>${m[0]}</b><i><span style="width:${v/m[1]*100}%"></span></i><small>${v} / ${m[1]}</small></div><button data-k="${k}" ${v<m[1]||SAVE.got[k]?'disabled':''}>${SAVE.got[k]?'받았어요':SHELL+m[2]}</button></li>`}).join('')}
$('#misL').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.k;if(SAVE.got[k])return;SAVE.got[k]=1;earn(MISSIONS[k][2],'미션 보상');tally('mis');sfx('buy');mis()};

// 펫 방
const TRIPS={a:['가까운 숲',10,[23,38]],b:['바닷가',60,[65,95]],c:['먼 산',240,[160,220]]};
const skillText=k=>{const o=PETS[k],w=petPow(k);return o.desc+(o.v?` <b>지금 ${Math.round(o.v*w*100)}%</b>`:'')};
const tripsLeft=()=>{if(SAVE.trips.d!=today())SAVE.trips={d:today(),n:0};return 3-SAVE.trips.n};
function petRoom(){show('petP');lob.try={};dressLobby();drawPet()}
function drawPet(){const k=SAVE.eq.caddy,o=PETS[k],p=petOf(k),L=petLv(p.xp),own=Object.keys(PETS).filter(x=>owned('caddy',x));if(p.pat!=today()){p.pat=today();p.n=0}const T=SAVE.trip;
  $('#petList').innerHTML=own.map(x=>`<button data-k="${x}" aria-pressed="${x==k}" aria-label="${PETS[x].name}">${icon('caddy',x)}</button>`).join('')+`<button data-k="+" class="more">펫 더 보기</button>`;
  $('#petI').innerHTML=`<h3>${o.name} <small>${o.kind} · 레벨 ${L.l}</small></h3><div class="bar"><i style="width:${L.need?L.x/L.need*100:100}%"></i><span>${L.need?`경험치 ${L.x} / ${L.need}`:'최고 레벨'}</span></div><div class="bar love"><i style="width:${p.love}%"></i><span>친밀도 ${p.love}${p.love>=100?' · 특기 +20%':p.love>=60?' · 특기 +10%':''}</span></div><p>${skillText(k)}</p>`;
  $('#pat').textContent=`쓰다듬기 (${3-p.n}번 남음)`;$('#pat').disabled=p.n>=3;
  $('#feed').innerHTML=Object.entries(FOODS).map(([f,v])=>`<button data-f="${f}" ${SAVE.food[f]>0?'':'disabled'} title="${v.desc}">${icon('food',f)}<span>${v.name}</span><small>${SAVE.food[f]||0}개</small></button>`).join('');
  $('#trip').innerHTML=T?`<p>${PETS[T.k]?PETS[T.k].name:'펫'}이(가) <b>${TRIPS[T.w][0]}</b>에 갔어요. <b id="left"></b></p><button class="big" id="got">선물 받기</button>`:`<div class="row">${Object.entries(TRIPS).map(([w,t])=>`<button data-w="${w}" ${tripsLeft()>0?'':'disabled'}>${t[0]}<small>${t[1]<60?t[1]+'분':t[1]/60+'시간'} · 조개 ${t[2][0]}~${t[2][1]}</small></button>`).join('')}</div><p class="sm">오늘 ${tripsLeft()}번 더 보낼 수 있어요. 탐험 중에도 경기에는 함께 나가요.</p>`;tripClock()}
function tripClock(){const T=SAVE.trip,e=$('#left');if(!T||!e)return;const s=Math.max(0,Math.ceil((T.end-Date.now())/1000)),t=s?(s>=3600?(s/3600|0)+'시간 ':'')+(s>=60?(s%3600/60|0)+'분 ':'')+(s<3600?s%60+'초 ':'')+'뒤에 돌아와요':'돌아왔어요!';if(e.textContent!=t)e.textContent=t;$('#got').disabled=s>0}
setInterval(()=>{if(!$('#petP').hidden&&SAVE.trip)tripClock()},1000);
$('#petList').onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx('click');if(b.dataset.k=='+')return shop('caddy');SAVE.eq.caddy=b.dataset.k;save();dressLobby();W.cad.react('happy');drawPet()};
const hearts=n=>{const p=W.cad.g.position;for(let i=0;i<n;i++)puff(p.x,p.y+1,p.z+.2,{j:.5,vy:1.1,sp:.5,l:1.4,s:.16,shape:2,c:i%2?'#f08a9a':'#ffc4c4'})};
$('#pat').onclick=()=>{const k=SAVE.eq.caddy,p=petOf(k);if(p.n>=3)return;p.n++;petXp(k,3,5);W.cad.react('happy');hearts(16);sfx('buy');drawPet()};
$('#feed').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const f=b.dataset.f,k=SAVE.eq.caddy;if(!(SAVE.food[f]>0))return;SAVE.food[f]--;petXp(k,FOODS[f].xp,FOODS[f].love);mission('feed');tally('feed');W.cad.react('eat');fxFood(f,W.cad.g.position);hearts(8);sfx('turn');drawPet()};
$('#trip').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id=='got'){const T=SAVE.trip;if(!T||Date.now()<T.end)return;SAVE.trip=null;const t=TRIPS[T.w]||TRIPS.a,n=Math.round(lerp(t[2][0],t[2][1],Math.random())*Math.min(1.6,petPow(T.k)));earn(n,'탐험 선물');if(Math.random()<{a:.25,b:.5,c:.9}[T.w]){if(Math.random()<.5){const f=pickOf(Object.keys(FOODS));SAVE.food[f]=(SAVE.food[f]||0)+1;toast(FOODS[f].name+'도 가져왔어요')}else{const i=pickOf(Object.keys(ITEMS));SAVE.items[i]=(SAVE.items[i]||0)+1;toast(ITEMS[i].name+'도 가져왔어요')}}petXp(T.k,{a:8,b:20,c:45}[T.w],3);mission('trip');tally('trip');W.cad.react('happy');sfx('win');drawPet();return}
  const w=b.dataset.w;if(!w||SAVE.trip||tripsLeft()<=0)return;SAVE.trips.n++;SAVE.trip={k:SAVE.eq.caddy,w,end:Date.now()+TRIPS[w][1]*6e4};save();sfx('turn');drawPet()};

// 경기 화면
function hidePlay(){fxStop();$('#deck').classList.add('off');$('#spin').classList.add('off');closePops()}
function closePops(){$('#pop').hidden=true}
let banT;function banner(a,b,ms){const e=$('#ban');e.innerHTML=`<b>${a}</b><span>${esc(b)}</span>`;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(banT);banT=setTimeout(()=>e.hidden=true,ms)}
let sayT;function say(t,c){const e=$('#say');e.textContent=t;e.className=c;e.hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>e.hidden=true,1300)}
function cards(){$('#cards').innerHTML=M.pl.map((p,i)=>{const d=p.tot.reduce((a,b,j)=>a+b-COURSES[M.course].holes[M.holes[j]].par,0);return`<div class="card ${i==M.cur&&M.state!='intro'?'cur':''}">${icon('char',p.eq.char)}<div><b>${esc(p.name)}</b><span>${p.done?'홀 완료':p.n+1+'번째 샷'} · ${d>0?'+'+d:d==0?'이븐':d}</span>${p.card?`<small class="pfl">홀인원 ${p.card.s.hio} · 이글 ${p.card.s.eagle} · 버디 ${p.card.s.birdie}</small>`:''}</div></div>`}).join('');
  $('#info').textContent=`${COURSES[M.course].name} ${M.holes[M.h]+1}번 홀 · 파 ${W.H.par}`}
function deck(lite){if(!M||!M.pl[M.cur])return;const p=cur(),on=M.state=='aim'&&human(p);$('#deck').classList.toggle('off',!on);$('#spin').classList.toggle('off',!on||M.putt||M.club==7);const pd=distPin(p.pos),dh=W.H.pin.y-W.H.H(p.pos.x,p.pos.z);
  $('#dist').innerHTML=`<b>${pd<20?pd.toFixed(1):Math.round(pd)}</b>야드 <span>${Math.abs(dh)<.15?'평지':(dh>0?'오르막 ':'내리막 ')+Math.abs(dh).toFixed(1)}</span>`;
  $('#warr').style.transform=`rotate(${(M.wind.a-M.aim)*180/PI}deg)`;$('#wsp').textContent=(M.wind.s*wkOf(p)).toFixed(1)+' m/s';drawMini();if(on)talk();windHint(on);if(lite)return;
  const pb=$('#ptb');pb.hidden=M.greenLie||!nearPin(p);pb.textContent=M.putt?'아이언으로 바꾸기':'퍼터로 치기';$('#leg').hidden=!M.putt;
  const c=CLUBS[M.club],r=range();$('#cid').textContent=c.id;$('#cn').textContent=M.club==7?'퍼터 '+M.pr+'야드':c.n;$('#cr').textContent=M.club==7?'':Math.round(r)+'야드';
  $('#m50').textContent=Math.round(r/2*10)/10+(M.club==7?'':'');$('#m100').textContent=Math.round(r*10)/10+'야드';if(M.club!=7){$('#m50').textContent=Math.round(r/2);$('#m100').textContent=Math.round(r)+'야드'}
  const u=(M.putt?M.need:pd)/r,m=$('#mk');m.hidden=u>1;m.style.left=(u+.12)/1.12*100+'%';const rc=$('#mr'),v=M.rec&&!M.putt&&M.rec.club===c?M.rec.p:M.rec&&M.rec.putt&&M.putt?M.rec.d/r:0;rc.hidden=!(v>0&&v<=1);rc.style.left=(v+.12)/1.12*100+'%';
  const h=half(),gh=goodHalf(h);$('#zone').style.cssText=`left:${(.12-h)/1.12*100}%;width:${2*h/1.12*100}%`;$('#zone2').style.cssText=`left:${(.12-gh)/1.12*100}%;width:${2*gh/1.12*100}%`;{const q=perfHalf(h);$('#zoneP').style.cssText=`left:${(.12-q)/1.12*100}%;width:${2*q/1.12*100}%`}
  $('#items').innerHTML=Object.entries(ITEMS).map(([k,o])=>`<button data-k="${k}" aria-pressed="${!!M.use[k]}" ${SAVE.items[k]>0?'':'disabled'} title="${o.name}: ${o.desc}" aria-label="${o.name}">${icon('item',k)}${kbdOf(k)}<i>${SAVE.items[k]||0}</i></button>`).join('');$('#itemsBox').hidden=!!M.fair||!isMe(p);
  const d=$('#spin i');$('#spin').classList.toggle('mid',!M.spin[0]&&!M.spin[1]);d.style.left=50+M.spin[0]*36+'%';d.style.top=50-M.spin[1]*36+'%';gauge()}
// 숫자 1~8: 1~7은 그 클럽, 8은 퍼터(퍼터를 쓸 수 있을 때만 togglePutter 규칙). 퍼팅 중에는 1~6이 퍼터 거리 단계
function setClub(n){if(!M||M.state!='aim'||!human(cur())||M.g.s)return;
  if(M.putt){if(n<=PUTR.length&&PUTR[n-1]!==M.pr){M.pr=PUTR[n-1];sfx('click');place();deck();sendAim()}return}
  if(n==8)return togglePutter();
  if(n-1==M.club)return;M.club=M.iron=n-1;sfx('click');place();deck();sendAim()}
// 멀리 보기 중 Shift+위아래: 내려다보는 각도
function topTap(a){if(!M||M.state!='aim'||!human(cur())||M.g.s)return;topStep(a,2.5)}
function gauge(){if($('#topv').getAttribute('aria-pressed')!=String(!!M.top)){$('#topv').setAttribute('aria-pressed',!!M.top);$('#cv').style.cursor=M.top?'grab':''}const g=M.g,b=$('#go');$('#ptr').style.left=(g.u+.12)/1.12*100+'%';$('#fill').style.width=clamp((g.s=='down'||g.s=='done'?g.p:g.u)/1.12*100,0,90)+'%';const t=!g.s?'샷!':g.s=='up'?'세기 정하기':'임팩트!';$('#mk2').hidden=g.s!='down';$('#mk2').style.left=((g.p||0)+.12)/1.12*100+'%';if(b.textContent!=t)b.textContent=t;b.className='big '+g.s;const x=M.state!='aim'||g.s!='up'&&g.s!='down';if($('#cxl').hidden!=x)$('#cxl').hidden=x}
function pickClub(d){if(!M||M.state!='aim'||!human(cur())||M.g.s)return;if(M.putt){const i=PUTR.indexOf(M.pr)+d;if(i>=0&&i<PUTR.length)M.pr=PUTR[i];else return}else{let c=M.club+d;if(c>6&&nearPin(cur()))return togglePutter();c=clamp(c,0,6);if(c==M.club)return;M.club=M.iron=c}sfx('click');place();deck();sendAim()}
function useItem(k){if(!M||M.state!='aim'||M.fair||!isMe(cur())||M.g.s||!(SAVE.items[k]>0))return;M.use[k]=!M.use[k];sfx(M.use[k]?'buy':'click');if(M.use[k])fxItem(k,W.actor.g.position,1);deck()}
// 바람이 지금 샷을 얼마나 바꾸는지
let whKey='';function windHint(on){const el=$('#wfx');el.hidden=!on||M.putt;if(el.hidden)return;const k=[M.n,M.club,M.aim.toFixed(2),M.use.calm,M.use.power,M.h].join();if(k==whKey)return;whKey=k;const q=wkOf(cur()),e=windEffect(M.club,range(),M.aim,{x:M.wind.x*q,z:M.wind.z*q}),L=Math.round(e.len),S=Math.round(e.side);
  el.innerHTML=`<b>${L<0?'맞바람':L>0?'뒷바람':'비거리 그대로'}${L?' '+(L>0?'+':'−')+Math.abs(L)+'야드':''}</b>${S?`<b>${S>0?'오른쪽':'왼쪽'} ${Math.abs(S)}야드</b>`:''}`}
// 캐디 멘트
function talk(){const p=cur(),el=$('#tip'),nm=CADDIES[p.eq.caddy].name;let t='';
  if(M.putt){const pd=distPin(p.pos),a0=aimTo(p.pos,W.H.pin),off=a=>Math.tan(clamp(a-a0,-1.4,1.4))*pd,now=cupWord(off(M.aim));
    if(M.rec&&M.rec.putt){const o=off(M.rec.shot.a),w=cupWord(o),y=M.rec.d;t=`<b>${nm}</b> ${w?`<em>${w}</em> 보세요. ${o<0?'오른쪽':'왼쪽'}으로 휘어요.`:'<em>홀 가운데</em>로 똑바로 보세요.'} 세기는 ${y<10?y.toFixed(1):Math.round(y)}야드`}else t=`<b>${nm}</b> 경사를 읽고 있어요…`;
    t+=`<small>지금 조준: ${now||'홀 가운데'}</small>`}
  else if(M.top)t='끌면 지도가 움직이고, 휠을 굴리면 커지거나 작아져요. W·A·S·D로 옮겨 보고, 방향키로 칠 방향을 정해요';
  else if(M.rec)t=`<b>${nm}</b> 분홍 기둥 쪽으로 ${M.rec.club.id}, 세기 ${Math.round(M.rec.p*100)}%`;
  else if(SURF[p.lie].pw<1)t=`${SURF[p.lie].n}라서 비거리가 ${Math.round(lieP(p)*100)}%로 줄어요`;
  if(el.innerHTML!=t){el.innerHTML=t;el.className=M.putt?'putt':''}}
$('#ptb').onclick=togglePutter;
$$('#cont1,#cont2').forEach(e=>{e.checked=SAVE.cont;e.onchange=()=>{SAVE.cont=e.checked;$$('#cont1,#cont2').forEach(x=>x.checked=e.checked);save()}});
// 미니맵
let mapT;function drawMap(){const H=W.H,c=$('#map'),k=Math.min(c.width/H.w,c.height/H.l);mapT={k,ox:(c.width-H.w*k)/2,oy:(c.height-H.l*k)/2}}
function drawMini(){const c=$('#map'),g=c.getContext('2d'),H=W.H,{k,ox,oy}=mapT,X=x=>ox+(x-H.x0)*k,Y=z=>oy+(z-H.z0)*k,p=cur();g.fillStyle=H.c.pal.shallow;g.fillRect(0,0,c.width,c.height);
  if(mapT.src!==W.map){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const q=m.getContext('2d');q.drawImage(W.map,ox,oy,H.w*k,H.l*k);const im=q.getImageData(0,0,m.width,m.height),s=new T.Color(H.c.pal.shallow);for(let j=0;j<m.height;j++)for(let i=0;i<m.width;i++)if(H.H((i-ox)/k+H.x0,(j-oy)/k+H.z0)<0){const o=(j*m.width+i)*4;im.data[o]=s.r*255;im.data[o+1]=s.g*255;im.data[o+2]=s.b*255;im.data[o+3]=255}q.putImageData(im,0,0);mapT.src=W.map;mapT.img=m}
  g.drawImage(mapT.img,0,0);const d=range();g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([7,5]);g.beginPath();g.moveTo(X(p.pos.x),Y(p.pos.z));const ax=p.pos.x+Math.sin(M.aim)*d,az=p.pos.z-Math.cos(M.aim)*d;g.lineTo(X(ax),Y(az));g.stroke();g.setLineDash([]);g.strokeStyle='#1d4748';
  const dot=(x,z,r,f)=>{g.beginPath();g.arc(X(x),Y(z),r,0,7);g.fillStyle=f;g.fill();g.lineWidth=2;g.stroke()};if(!M.putt)dot(ax,az,6,'#ffe14d');M.pl.forEach((q,i)=>{if(!q.done)dot(q.pos.x,q.pos.z,i==M.cur?7:5,i?'#ffb02e':'#ffffff')});
  const fx=X(H.pin.x),fy=Y(H.pin.z);g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-20);g.stroke();g.fillStyle='#ff4d55';g.beginPath();g.moveTo(fx,fy-21);g.lineTo(fx+13,fy-15);g.lineTo(fx,fy-9);g.fill()}

// 입력
$('#cxl').onclick=()=>{if(M&&M.state=='aim'&&(M.g.s=='up'||M.g.s=='down')){sfx('click');cancelGauge();gauge()}};
$('#go').addEventListener('pointerdown',e=>{e.preventDefault();tap()});$('#go').onclick=e=>{if(e.detail===0)tap()};
$('#bar').addEventListener('pointerdown',e=>{e.preventDefault();tap()});
$('#cu').onclick=()=>pickClub(-1);$('#cd').onclick=()=>pickClub(1);
$('#items').onclick=e=>{const b=e.target.closest('button');if(b)useItem(b.dataset.k)};
$('#topv').onclick=()=>{if(M&&!M.g.s){M.top=!M.top;M.pan=[0,0];M.zoom=1;M.yaw=0;M.pitch=TOPP0;deck(1);gauge()}};
$('#emo').onclick=()=>{const p=$('#pop');if(!p.hidden)return closePops();p.innerHTML=Object.entries(EMOTES).filter(([k])=>owned('emote',k)).map(([k,e],i)=>`<button data-k="${k}">${i<10?`<kbd>${(i+1)%10}</kbd> `:''}${esc(e.name)}</button>`).join('');p.classList.toggle('two',p.children.length>8);p.hidden=false};
$('#pop').onclick=e=>{const b=e.target.closest('button');if(!b||!M)return;closePops();emote(b.dataset.k);if(M.mode=='net'){NET.em={k:b.dataset.k,n:Date.now()};pub({em:NET.em})}};
{const s=$('#spin');let on=false;const set=e=>{const r=s.getBoundingClientRect();let x=((e.clientX-r.left)/r.width-.5)/.36,y=-((e.clientY-r.top)/r.height-.5)/.36;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(Math.hypot(x,y)<.14)x=y=0;if(M&&!M.g.s){M.spin=[x,y];deck()}};
 s.addEventListener('pointerdown',e=>{on=true;s.setPointerCapture(e.pointerId);set(e)});s.addEventListener('pointermove',e=>on&&set(e));s.addEventListener('pointerup',()=>on=false);
 s.onkeydown=e=>{const k={a:[-.25,0],d:[.25,0],w:[0,.25],s:[0,-.25]}[e.key];if(k&&M&&!M.g.s){M.spin=[clamp(M.spin[0]+k[0],-.7,.7),clamp(M.spin[1]+k[1],-.7,.7)];deck()}}}
{const c=$('#cv');let d=null;c.addEventListener('pointerdown',e=>{closePops();d={x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId);if(M&&(M.state=='fly'||M.state=='intro'))tap()});
 c.addEventListener('pointermove',e=>{if(!d||!M||M.state!='aim'||!human(cur())||M.g.s)return;if(M.top){const v=W.cam.position.distanceTo(cam.l)*2*Math.tan(W.cam.fov*PI/360)/innerHeight,mx=(d.x-e.clientX)*v,my=(e.clientY-d.y)*v*1.1,H=W.H,q=cur().pos,[s,fo]=topDir(),o=-fo;
    M.pan[0]=clamp(M.pan[0]+mx*o+my*s,H.x0-q.x,H.x0+H.w-q.x);M.pan[1]=clamp(M.pan[1]+mx*s-my*o,H.z0-q.z,H.z0+H.l-q.z);d.x=e.clientX;d.y=e.clientY;return}
  M.aim+=(d.x-e.clientX)*-(M.putt?.0004:.0009);d.x=e.clientX;place();deck(1);sendAim()});c.addEventListener('pointerup',()=>d=null);c.addEventListener('pointercancel',()=>d=null);
 c.addEventListener('wheel',e=>{if(M&&M.top&&M.state=='aim'){e.preventDefault();M.zoom=clamp(M.zoom*Math.exp(e.deltaY*.0012),.3,2.6)}},{passive:false})}
$('#map').addEventListener('pointerdown',e=>{if(!M||M.state!='aim'||!human(cur())||M.g.s)return;const r=e.target.getBoundingClientRect(),c=e.target,x=((e.clientX-r.left)/r.width*c.width-mapT.ox)/mapT.k+W.H.x0,z=((e.clientY-r.top)/r.height*c.height-mapT.oy)/mapT.k+W.H.z0,p=cur();if(Math.hypot(x-p.pos.x,z-p.pos.z)<4)return;M.aim=aimTo(p.pos,{x,z});place();deck(1);sendAim(true)});
function spinPad(n){if(!M||M.state!='aim'||M.g.s||!human(cur()))return;if(n==5)M.spin=[0,0];else{const dx=(n-1)%3-1,dy=Math.floor((n-1)/3)-1,q=.25/Math.hypot(dx,dy);let x=M.spin[0]+dx*q,y=M.spin[1]+dy*q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(Math.hypot(x,y)<.02)x=y=0;M.spin=[x,y]}deck()}
const HOLD={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'};
// 누르고 있는 방향키 기록. 위아래는 실제 방향키일 때만 기록해서 , . 키가 멀리 보기 각도를 바꾸지 않게 함
const holdOf=(a,c)=>HOLD[a]&&(a=='left'||a=='right'||/^Arrow/.test(c))?HOLD[a]:'';
addEventListener('keydown',e=>{if(!$('#keys').hidden)return grabKey(e);
  // 결과 창(#sheet)이 떠 있으면 Enter로 다음 홀, 마지막이면 로비로. 버튼 기본 동작과 겹치지 않게 막음
  if(!$('#sheet').hidden&&$('#ask').hidden&&(e.code=='Enter'||e.code=='NumpadEnter')&&!e.target.matches('input')){e.preventDefault();if(!e.repeat){const b=$('#nx')||$('#home2');if(b)b.click()}return}
  // 한글 입력 상태에서도 되도록 글자 대신 키 위치로 판단
  const k=e.key,c=codeOf(e),a=e.ctrlKey||e.metaKey||e.altKey?'':actK(c);if(k=='Shift')keys.Shift=true;if(!M||e.target.matches('input'))return;
  if(!$('#ask').hidden){if(!e.repeat&&(k=='Escape'||a=='quit')){e.preventDefault();$('#no').click()}return}if(!$('#sheet').hidden)return;
  if(e.target.id=='spin'&&/^Key[WASD]$/.test(c))return;
  const pick=!$('#pop').hidden&&/^Digit\d$/.test(c);
  if(a||/^(Space|Arrow.*)$/.test(c)){e.preventDefault();const f=document.activeElement;if(f&&f!=document.body&&f.id!='spin')f.blur()}
  // 숫자패드: 칠 때는 타점(회전) 조절. 누를 때마다 그 방향으로 1/4씩, 5는 한가운데. 퍼팅 중이거나 감정표현을 고를 때는 예전처럼 숫자로 씀
  const np=/^Numpad([1-9])$/.exec(e.code);if(np&&!pick&&!$('#spin').classList.contains('off')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();return spinPad(+np[1])}
  if(e.repeat)return;if(pick){const b=$('#pop').children[(+c.slice(-1)+9)%10];if(b)b.click();return}
  const dg=/^Digit([1-8])$/.exec(c);if(dg&&!a&&!e.ctrlKey&&!e.metaKey&&!e.altKey)return setClub(+dg[1]);
  if(/^Key[WASD]$/.test(c)&&!a&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(!keys[c])keys[c]=performance.now();return}
  const hk=holdOf(a,c);if(hk&&!keys[hk])keys[hk]=performance.now();
  if(k=='Escape'){if(!$('#pop').hidden)closePops();else cancelGauge()}
  else if(a=='shot')tap();
  else if(a=='left'||a=='right'||a=='up'||a=='down'){if(M.top&&e.shiftKey&&/^Arrow(Up|Down)$/.test(c))topTap(a);else if(a=='left'||a=='right')nudge((a=='right'?1:-1)*(e.shiftKey?.02:.1));else pickClub(a=='up'?-1:1)}
  else if(a=='putt')togglePutter();else if(a=='top')$('#topv').click();else if(a=='emo')$('#emo').click();else if(a=='mute')$('.mute').click();else if(a=='quit')$('#quit').click();else if(ITEMS[a])useItem(a)});
addEventListener('keyup',e=>{const c=codeOf(e),a=actK(c),hk=holdOf(a,c);if(hk)keys[hk]=false;if(/^Key[WASD]$/.test(c))keys[c]=false;if(e.key=='Shift')keys.Shift=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.addEventListener('click',e=>{const q=e.target.closest('[data-shop]');if(q){sfx('click');return shop(q.dataset.shop)}const b=e.target.closest('[data-go]');if(!b)return;sfx('click');const g=b.dataset.go;({home:()=>{lob.try={};home();dressLobby()},cpu:()=>setup('cpu'),local:()=>setup('local'),solo:()=>setup('solo'),shop:()=>shop(),pet:petRoom,resume:resumeRound,mission:mis,ach:achUI,backup:()=>{show('backup');$('#bkMsg').textContent='';$('#bkIn').value='';$('#bkUndo').hidden=!bakOf()},help:()=>show('help'),net:()=>{setup('net');show('netP');netUI()},begin,make:()=>netJoin(true),join:()=>netJoin(false),leave:async()=>{await netLeave();netMsg('');netUI()},start:hostStart}[g]||(()=>{}))()});
$('#quit').onclick=()=>{const q=$('#ask');q.hidden=false;$('#yes').focus()};$('#yes').onclick=()=>{$('#ask').hidden=true;if(M&&M.mode=='net')netLeave();lobby()};$('#no').onclick=()=>$('#ask').hidden=true;
const speedUI=()=>['#spd','#spd2'].forEach(i=>seg(i,Object.entries(SPEEDS).map(([k,v])=>[k,v[0]]),SAVE.speed,k=>{SAVE.speed=k;save();speedUI()}));speedUI();
// 단축키 바꾸기
let kSel='';const kbdOf=a=>`<kbd>${esc(keyName(keyOf(a)))}</kbd>`;
function keysUI(){$('#klist').innerHTML=Object.entries(ACTS).map(([a,[n]])=>`<button data-a="${a}" aria-pressed="${a==kSel}"><span>${n}</span>${a==kSel?'<em>키를 누르세요</em>':kbdOf(a)}</button>`).join('');
  $('#topv').innerHTML='멀리 보기 '+kbdOf('top');$('#emo').innerHTML='감정표현 '+kbdOf('emo');$('#quit').innerHTML='나가기 '+kbdOf('quit');$$('[data-key]').forEach(e=>e.textContent=keyName(keyOf(e.dataset.key)));muteUI();if(M&&M.state=='aim')deck()}
const kMsg=t=>$('#kmsg').textContent=t;
function openKeys(){kSel='';for(const k in keys)keys[k]=false;kMsg('바꿀 기능을 누른 다음, 쓰고 싶은 키를 누르세요.');keysUI();$('#keys').hidden=false;$('#kok').focus()}
function grabKey(e){if(e.key=='Escape'){e.preventDefault();if(kSel){kSel='';kMsg('바꾸지 않았어요.');keysUI()}else $('#kok').click();return}if(!kSel||e.repeat||e.key=='Shift')return;if(e.key=='Tab'){kSel='';keysUI();return}
  e.preventDefault();const c=codeOf(e);if(e.ctrlKey||e.metaKey||e.altKey||!keyName(c))return kMsg('이 키는 쓸 수 없어요. 글자, 숫자, 화살표, 스페이스 가운데서 골라 주세요.');
  const a=kSel,was=keyName(keyOf(a)),o=setKey(a,c);kSel='';kMsg(`‘${ACTS[a][0]}’ 키를 바꿨어요: ${keyName(c)}`+(o?`. 그 키를 쓰던 ‘${o}’ 키와 서로 바꿨어요: ${was}`:''));sfx('click');keysUI();const b=$(`#klist [data-a=${a}]`);if(b)b.focus()}
$('#klist').onclick=e=>{const b=e.target.closest('button');if(!b)return;kSel=kSel==b.dataset.a?'':b.dataset.a;if(kSel)kMsg(`‘${ACTS[kSel][0]}’에 쓸 키를 누르세요. Esc를 누르면 그만둬요.`);keysUI();const n=$(`#klist [data-a=${b.dataset.a}]`);if(n)n.focus()};
$('#kreset').onclick=()=>{SAVE.keys={};save();kSel='';kMsg('모두 처음 키로 되돌렸어요.');keysUI()};$('#kok').onclick=()=>{$('#keys').hidden=true;kSel=''};$$('.kopen').forEach(b=>b.onclick=openKeys);
const BGMS={off:['끄기',0],low:['작게',.45],normal:['보통',1]},bgmUI=()=>{BGM.setVolume((BGMS[SAVE.bgm]||BGMS.normal)[1]);['#bgmv','#bgmv2'].forEach(i=>seg(i,Object.entries(BGMS).map(([k,v])=>[k,v[0]]),SAVE.bgm,k=>{SAVE.bgm=k;save();bgmUI()}))};bgmUI();
const muteUI=()=>{BGM.setMuted(SAVE.mute);$$('.mute').forEach(b=>{b.innerHTML=(SAVE.mute?'소리 켜기':'소리 끄기')+(b.closest('#hud')?` <kbd>${esc(keyName(keyOf('mute')))}</kbd>`:'')})};$$('.mute').forEach(b=>b.onclick=()=>{SAVE.mute=!SAVE.mute;save();muteUI();sfx('click')});
// 전체 화면 (기능이 없는 기기에서는 버튼을 숨김)
const fsEl=document.documentElement,fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const fsUI=()=>$$('.fsb').forEach(b=>{const on=fsOn();b.textContent=on?'화면 줄이기':'전체 화면';b.setAttribute('aria-pressed',on)});
const fsOK=!!(fsEl.requestFullscreen||fsEl.webkitRequestFullscreen)&&document.fullscreenEnabled!==false&&document.webkitFullscreenEnabled!==false;
$$('.fsb').forEach(b=>{b.hidden=!fsOK;b.onclick=()=>{try{const p=fsOn()?(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen&&document.webkitExitFullscreen()):(fsEl.requestFullscreen?fsEl.requestFullscreen():fsEl.webkitRequestFullscreen&&fsEl.webkitRequestFullscreen());if(p&&p.catch)p.catch(()=>{})}catch(e){}b.blur()}});
document.addEventListener('fullscreenchange',fsUI);document.addEventListener('webkitfullscreenchange',fsUI);fsUI();
$('#nick').value=SAVE.nick;$('#nick').oninput=e=>{SAVE.nick=cleanNick(e.target.value);save();if(NET.r)pub({nick:SAVE.nick})};
// 시작
let last=0;function loop(t){requestAnimationFrame(loop);if(!M||M.state!='fly'){for(const im of document.querySelectorAll(M?'#hud img[data-th],.sheet:not([hidden]) img[data-th]':'img[data-th]')){const[c,k]=im.dataset.th.split('|'),u=thumb(c,k);if(u){im.removeAttribute('data-th');im.src=u;break}}}const dt=Math.min(.05,(t-last)/1000||.016);last=t;frame(dt)}
function frame(dt){update(dt);if(!M&&lob.trail){const q=lob.trail,u0=q.t/1.5;q.t+=dt;const u=q.t/1.5,y=W.H.tee.y,f=u=>[-1.7+u*3.4,y+.5+Math.sin(u*PI)*1.75,-.7-Math.sin(u*PI)*.5];if(u<1){fxTrail(q.k,...f(u0),...f(u),.5,false);fxHead(q.k,...f(u),.45);fx(...f(u),'dot',{c:'#ffffff',s:.16,l:.05,r:0})}else if(q.t>3.2)lob.trail=null}if(!M&&lob.item){const q=lob.item,p=W.actor.g.position;q.t+=dt;fxAura(q.k,{x:p.x-.3,y:p.y,z:p.z+.5},p,{x:p.x+1.1,y:p.y,z:p.z-.2},dt);if(q.t>2.6)lob.item=null}gfxRender(dt)}
if(!window.THREE)$('#boot').textContent='3D 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.';
else Promise.all([SAVE.eq.char,SAVE.eq.char+'D',SAVE.eq.char+'S',SAVE.eq.outfit+(CHARS[SAVE.eq.char].man?'_mC':'_fC')].filter(k=>BODY[k.replace(/[CDS]$/,'')]).map(skinReady)).then(()=>{try{initWorld($('#cv'));addEventListener('resize',shiftView);keysUI();achSync();coins();lobby();$('#boot').remove();requestAnimationFrame(loop);window.golf={get M(){return M},W,SAVE,PLAY,frame,NET}}catch(e){console.error(e);$('#boot').textContent='이 브라우저에서는 3D 화면(WebGL)을 켤 수 없어요. 다른 브라우저로 열어 주세요.'}});
