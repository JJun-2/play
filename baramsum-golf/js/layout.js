// 홀 설계: 실제 골프장처럼 홀마다 다른 유형(호수, 개울, 계곡, 벙커 밭, 포대 그린 등)으로 짬
'use strict';
// 울퉁불퉁한 덩어리(벙커·연못): [x,z,a,b,돌린 각도,모양 번호,울퉁불퉁한 정도,깊이,종류('w'=긴 모래밭)]
const blobF=(t,s,k)=>1+k*(.6*Math.sin(2*t+s)+.5*Math.sin(3*t+s*1.7)+.25*Math.sin(5*t+s*2.3));
function blobR(q,x,z){const dx=x-q[0],dz=z-q[1],m=q[2]>q[3]?q[2]:q[3],e=dx*dx+dz*dz;if(e>m*m*6.3)return Math.sqrt(e)/m/1.1;if(q.c==null){q.c=Math.cos(q[4]);q.s=Math.sin(q[4])}const c=q.c,s=q.s,u=(dx*c+dz*s)/q[2],v=(dz*c-dx*s)/q[3],r=Math.sqrt(u*u+v*v);return r>2.2?r/1.1:r/blobF(Math.atan2(v,u),q[5],q[6])}
const blobGap=(q,x,z)=>(blobR(q,x,z)-1)*Math.min(q[2],q[3]); // 가장자리까지 대략 거리
function blobPath(g,q,k=1,dx=0,dz=0,ex=0){const c=Math.cos(q[4]),s=Math.sin(q[4]);g.beginPath();for(let i=0;i<=56;i++){const t=i/56*6.28319,f=blobF(t,q[5],q[6])*k,u=Math.cos(t)*(q[2]*f+ex),v=Math.sin(t)*(q[3]*f+ex);g[i?'lineTo':'moveTo'](q[0]+u*c-v*s+dx,q[1]+u*s+v*c+dz)}g.closePath()}
// 그린 가장자리까지 거리: 길쭉하거나 콩팥처럼 파인 모양
function greenR(o,t){const[e,r,k,s,d,a]=o.gs;let m=Math.abs(t-a)%6.28319;if(m>3.14159)m=6.28319-m;return o.gr*(1+e*Math.cos(2*(t-r))+k*Math.cos(3*t+s)-d*Math.exp(-m*m/.35))}
function greenPath(g,o,ex){g.beginPath();for(let i=0;i<=72;i++){const t=i/72*6.28319,r=greenR(o,t)+ex;g[i?'lineTo':'moveTo'](o.gc[0]+Math.cos(t)*r,o.gc[1]+Math.sin(t)*r)}g.closePath()}
// 폭이 변하는 페어웨이를 한 번에 칠할 길
function fairPath(g,o,ex){g.beginPath();for(const l of o.dec?[...o.fws,o.dec.l]:o.fws)for(let i=0;i<l.length;i++){const[x,z,,w]=l[i],r=Math.max(.1,w+ex);g.moveTo(x+r,z);g.arc(x,z,r,0,6.28319);if(i<l.length-1){const[X,Z,,W]=l[i+1],q=Math.max(.1,W+ex),m=Math.hypot(X-x,Z-z)||1,a=(X-x)/m,b=(Z-z)/m;g.moveTo(x+b*r,z-a*r);g.lineTo(X+b*q,Z-a*q);g.lineTo(X-b*q,Z+a*q);g.lineTo(x-b*r,z+a*r);g.closePath()}}}
// 선에서 폭을 뺀 거리(음수면 안쪽)
function laneD(l,x,z){const r=segNear(l,x,z);return r.d-lerp(l[r.i][3],l[r.i+1][3],r.t)}

// 홀 유형: 이름, 성격, 길이 배율
const HOLES={
 open:['넓게 트인 홀','open',.97],cape:['호수를 끼고 도는 홀','water',1],burn:['그린 앞 개울 홀','water',.97],split:['두 갈래 페어웨이','sand',1.02],pews:['줄무늬 벙커 홀','sand',1.02],drop:['내리막 홀','hill',1.07],climb:['언덕 위 그린 홀','hill',.94],short:['짧은 승부 홀','sand',.8],waste:['긴 모래밭 홀','sand',1],chute:['숲 사이 좁은 홀','tree',.96],gorge:['계곡 건너는 홀','water',1.03],penin:['물에 둘러싸인 그린','water',.95],cross:['대각선 벙커 홀','sand',1.04],
 pond3:['연못 넘기는 파3','water',1],island:['섬 그린','water',.95],redan:['비스듬한 그린','sand',1.03],drop3:['높은 티 파3','hill',1.08],crown:['벙커에 둘러싸인 파3','sand',.95],gorge3:['계곡 넘기는 파3','water',1.02],tiny:['짧고 작은 파3','sand',.76],long3:['긴 파3','open',1.14],
 dbl:['두 번 꺾이는 파5','tree',1],lake5:['호숫가 파5','water',1],hell:['모래밭 건너는 파5','sand',1.02],twice:['개울 두 번 건너는 파5','water',1],stair:['계단처럼 오르는 파5','hill',.97],split5:['갈림길 파5','water',1.01],penin5:['물가 그린 파5','water',.96],coast5:['벙커 줄지은 파5','sand',1.04]};
const KINDS={3:['pond3','island','redan','drop3','crown','gorge3','tiny','long3'],4:['cape','burn','split','pews','drop','climb','short','waste','chute','gorge','penin','cross','open'],5:['dbl','lake5','hell','twice','stair','split5','penin5','coast5']};
// 코스의 땅 모양과 어울리는 다른 땅 모양: 홀마다 섞어 씀
const LAND2={plain:['mounds','lake','river'],mounds:['plain','valley','river'],dunes:['mounds','plain','dunes'],canyon:['plateau','valley','canyon'],valley:['mounds','river','terrace'],ridge:['terrace','valley','mounds'],cliff:['bay','ridge','mounds'],plateau:['canyon','mounds','plateau'],terrace:['valley','mounds','river'],river:['valley','plain','lake'],lake:['mounds','river','plain'],marsh:['lake','plain','river'],bay:['cliff','mounds','dunes'],isles:['bay','cliff','isles'],crater:['mounds','valley','ridge'],rings:['dunes','mounds','rings']};
const NOT={isles:['gorge','burn','cape','gorge3','twice','split5'],bay:[],dunes:[],rings:[]};
const PARS=ci=>{const r=rng(ci*331+5),a=[3,3,5,5,4,4,4,4,4],f=()=>{const b=[...a];for(let i=8;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}if(b[0]==3){const j=b.findIndex(x=>x==4);[b[0],b[j]]=[b[j],b[0]]}return b};return[...f(),...f()]};
// 18홀 순서: 같은 유형은 다시 나오지 않고, 비슷한 성격이 이어지지 않게 고름
function routing(ci){const C=COURSE_LIST[ci],r=rng(ci*523+29),pars=PARS(ci),left={3:[...KINDS[3]],4:[...KINDS[4]],5:[...KINDS[5]]},out=[];let pk='',pl='';
  pars.forEach((par,h)=>{const main=h%3!=1,alt=LAND2[C.L],lk=main?C.L:alt[(h/3|0)%alt.length];let best,bs=-1e9;
    for(const k of left[par]){const g=HOLES[k][1];let s=r();if(g==pk)s-=.9;if((NOT[lk]||[]).includes(k))s-=5;if(C.s==1&&(k=='island'||k=='gorge'||k=='gorge3'||k=='hell'))s-=1.5;if(h==0)s+=k=='open'?3:k=='dbl'?2:0;else if(k=='open')s-=.4;
      if(h==17||h==8)s+=/cape|penin|burn|lake5|pond3|split5/.test(k)?.8:0;if((lk=='canyon'||lk=='ridge'||lk=='plateau')&&/gorge|drop|climb|stair/.test(k))s+=.35;if(C.d>200&&k=='chute')s+=.6;if(s>bs){bs=s;best=k}}
    left[par].splice(left[par].indexOf(best),1);pk=HOLES[best][1];out.push({par,k:best,lk})});return out}
const ROUTE={};
const FIX={}; // 시험에서 다시 뽑은 홀: '코스-홀': 새 번호
// 코스 번호와 홀 번호로 언제나 같은 홀을 설계
function design(ci,hi){const C=COURSE_LIST[ci],st=C.s,D=STARS[st],{par,k:K,lk:LK}=(ROUTE[ci]||(ROUTE[ci]=routing(ci)))[hi],LD=LANDS[LK],R=rng(ci*7919+hi*104729+17+(FIX[ci+'-'+hi]||0)*31337),pick=a=>lerp(a[0],a[1],R()),pm=()=>R()<.5?-1:1,TAU=6.28319;
  const L=pick(D['par'+par])*HOLES[K][2]*(.97+R()*.06),dir=pm(),B=pick(D.bend)*(par==5?1.25:1);
  // 가운데 길의 모양
  const cv={cape:'d',chute:'D',dbl:'z',lake5:'d',coast5:'s',hell:'l',twice:'s',penin5:'d',split:'l',split5:'l',short:'l',stair:'s',drop:'l'}[K]||(par==3?'l':['l','d','d','s'][R()*4|0]),bend={d:B,D:B*1.25+12,s:B*.52,z:B*.85+10,l:par==3?0:6}[cv];
  const X=t=>cv=='l'?Math.sin(t*3)*bend*dir:cv=='s'?Math.sin(t*TAU)*bend*dir:cv=='z'?dir*bend*(smooth((t-.18)/.3)-1.5*smooth((t-.58)/.32)):dir*bend*Math.pow(clamp((t-.3)/.7,0,1),1.6);
  let zl=L;const M=120;for(let k=0;k<5;k++){let s=0,px=X(0),pz=0;for(let i=1;i<=M;i++){const x=X(i/M),z=zl*i/M;s+=Math.hypot(x-px,z-pz);px=x;pz=z}zl*=L/s}
  const x0=X(0),n=Math.max(6,Math.round(L/15)),P=[];{let s=0,px=0,pz=0,j=0;P.push([0,0]);for(let i=1;i<=M;i++){const x=X(i/M)-x0,z=-zl*i/M,e=Math.hypot(x-px,z-pz);while(j<n&&s+e>=L*(j+1)/n-1e-6){j++;const u=clamp((L*j/n-s)/e,0,1);P.push([lerp(px,x,u),lerp(pz,z,u)])}s+=e;px=x;pz=z}while(P.length<=n)P.push([px,pz])}
  const at=d=>{const q=clamp(d/L,0,.99999)*n,j=q|0,a=P[j],b=P[j+1],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[lerp(a[0],b[0],q-j),lerp(a[1],b[1],q-j),(b[0]-a[0])/m,(b[1]-a[1])/m]},pt=(d,f)=>{const[x,z,a,b]=at(d);return[x-b*f,z+a*f]},head=d=>{const[,,a,b]=at(d);return Math.atan2(b,a)}; // f>0: 오른쪽
  const gr=pick(D.gr)*({short:.88,tiny:.78,long3:1.12,open:1.06,redan:1.04,penin:1.02,island:1.05}[K]||1),fw=par==3?0:pick(D.fw)*({chute:.84,open:1.1,drop:1.08,split:.95}[K]||1),G=P[n],ha=head(L*.97),front=ha+Math.PI;
  const e=K=='redan'?.27:K=='long3'?.1:.04+R()*.2,o={par,kind:K,nm:HOLES[K][0],lk:LK,fw,gr,gc:[+G[0].toFixed(2),+G[1].toFixed(2)],gs:[e,K=='redan'?ha+dir*.8:R()*TAU,.03+R()*.07,R()*TAU,R()<.45?.14+R()*.14:0,R()*TAU],land:D.land+R()*8,bunk:[],pond:[],crk:[],sol:[],fws:[],seed:ci*18+hi+3,L:Math.round(L),amp:.65+R()*.7,cl:K=='chute'?4:7+R()*7,dn:{chute:1.5,open:.55,drop:.8,dbl:1.25,cross:.6,hell:.5,waste:.6}[K]||.55+R()*.7};
  // 높낮이: 홀마다 오르내림이 다름
  const h0=LD[2]+R()*2.6,hz=LD[1]*(1.1+st*.36),nd=[h0+R()*hz*2,h0+(R()-.3)*hz,h0+(R()-.3)*hz,h0+R()*hz].map(v=>Math.min(HOLES[K][1]=='water'?11:99,Math.max(LD[2]-.6,v))),roll=R()*TAU,ra=.35+R()*.75;
  const up=7+st*.7+R()*3,lows=[];const hq=d=>{const t=d/L,q=Math.min(2.9999,t*3),j=q|0;let h=lerp(nd[j],nd[j+1],smooth(q-j))+ra*Math.sin(d/31+roll)*smooth(d/50)*smooth((L-d)/50);
    if(K=='drop')h+=(up+4)*(1-smooth((t-.06)/.42));if(K=='drop3')h+=(up+5)*(1-smooth((t-.1)/.75));if(K=='climb')h+=up*smooth((t-.45)/.5)*.35+up*.65*smooth((d-L+62)/48);if(K=='stair')h+=4.2*(smooth((d-L*.3)/26)+smooth((d-L*.58)/26)+smooth((d-L+70)/40));if(K=='crown'||K=='tiny')h+=2.6*smooth((d-L+34)/22);if(/gorge/.test(K))h=Math.max(h,8.5);
    for(const[c,r,m]of lows)h=lerp(h,Math.min(h,m),Math.exp(-Math.pow((d-c)/r,2)));return h};
  const low=(d,r=95,m=5.4)=>lows.push([d,r,m]);
  // 페어웨이 폭: 넓어졌다 좁아졌다 함
  const p1=R()*TAU,p2=R()*TAU,d0=par==3?0:Math.min(58+st*8+R()*14,L*.33),wd=d=>fw*(1+.22*Math.sin(d/41+p1)+.13*Math.sin(d/19+p2))*lerp(1,Math.max(.5,7.5/fw),smooth((d-L+gr+46)/40));
  const lane=(a,b,off,w)=>{const l=[],m=Math.max(2,Math.round((b-a)/10));for(let i=0;i<=m;i++){const d=lerp(a,b,i/m),[x,z]=pt(d,off(d));l.push([+x.toFixed(2),+z.toFixed(2),0,+w(d).toFixed(2)])}o.fws.push(l)};
  // 벙커와 물을 놓는 도구
  const fx=q=>q.map(v=>typeof v=='number'?+v.toFixed(2):v),sand=(x,z,a,b,rot,dep,ty,k=.19)=>{if(!ty&&k>.1){a*=1.12;b*=1.15}const q=fx([x,z,a,b,rot,R()*TAU,k,dep,ty]);
      for(let i=0;i<16;i++){const t=i/16*TAU,c=Math.cos(rot),s=Math.sin(rot),X=x+Math.cos(t)*a*c-Math.sin(t)*b*s,Z=z+Math.cos(t)*a*s+Math.sin(t)*b*c,gx=X-o.gc[0],gz=Z-o.gc[1];if(Math.hypot(gx,gz)<greenR(o,Math.atan2(gz,gx))+2.1||Math.hypot(X,Z)<22||o.pond.some(p=>blobGap(p,X,Z)<3)||o.crk.some(c=>segNear(c.l,X,Z).d<c.w+4.5)||o.bunk.some(p=>blobGap(p,X,Z)<1.1))return false}
      o.bunk.push(q);return true},
    water=(d,f,a,b,rot=0,k=.2)=>{const[x,z]=pt(d,f),q=fx([x,z,a,b,head(d)+rot,R()*TAU,k,0]);for(let i=0;i<24;i++){const t=i/24*TAU,r=greenR(o,t)+4.5;if(blobGap(q,o.gc[0]+Math.cos(t)*r,o.gc[1]+Math.sin(t)*r)<0)return false}if(blobGap(q,0,0)<15||blobGap(q,0,-26)<6)return false;o.pond.push(q);low(d);return true},
    // 그린 둘레 벙커: r=앞(0)에서 돈 각도
    gb=(r,a=5+R()*3.5,b=3.4+R()*1.8,dep=.8+st*.09)=>{const t=front+r,q=greenR(o,t)+2.7+b*1.22;return sand(o.gc[0]+Math.cos(t)*q,o.gc[1]+Math.sin(t)*q,a,b,t+Math.PI/2+(R()-.5)*.35,dep)},
    fb=(d,s,inn=.15,a=5.5+R()*4,b=4+R()*2.2)=>{const[x,z]=pt(d,s*(wd(d)*(1-inn)+b));return sand(x,z,a,b,head(d)+(R()-.5)*.7,.75+st*.07)},
    creek=(dc,w,o2={})=>{const s=pm(),l=[],sp=o.land+45,sk=(o2.sk??16)*pm(),f=R()*TAU;for(let i=0;i<=26;i++){const u=i/26*2-1,[x,z]=pt(clamp(dc+u*sk+(o2.wv??5)*Math.sin(u*7+f),4,L*1.2),u*sp);l.push([+x.toFixed(2),+z.toFixed(2),0])}o.crk.push({l,w,bk:o2.bk||7,d:dc});low(dc,o2.r||80,o2.m||4.6);return s},
    // 옆을 따라 흐르다가 페어웨이를 건너는 물길
    along=(dc,w,sp)=>{const l=[],s=pm();for(let i=0;i<=30;i++){const d=lerp(-.05,1.05,i/30)*L,[x,z]=pt(clamp(d,0,L),s*Math.tanh((d-dc)/sp)*(Math.max(fw,9)+17+4*Math.sin(i*.5+hi)));l.push([+x.toFixed(2),+(z-(d<0?d:d>L?d-L:0)).toFixed(2),0])}o.crk.push({l,w,bk:7,d:dc});low(dc,80,4.6)};
  const one=()=>lane(d0,L,()=>0,wd),in_=dir; // in_: 꺾이는 안쪽
  const ps=Math.min(1,.72+st*.07);
  if(par>3&&!/split/.test(K))one();
  switch(K){
   case'open':fb(195,in_);fb(232,-in_);break;
   case'cape':{const a=(40+R()*12)*ps,b=(24+R()*7)*ps,d=L*.6;water(d,in_*(wd(d)+b+1),a,b)||water(d-14,in_*(wd(d)+b+8),a*.8,b*.85);fb(215,-in_);break}
   case'burn':creek(L-gr-25,2.5+st*.3);fb(205,pm());break;
   case'split':{const w=fw*.66,g=(w+8+R()*3),ph=d=>smooth((d-112)/55)*smooth((L-58-d)/46);for(const s of[-1,1])lane(d0,L,d=>s*g*ph(d),d=>lerp(wd(d),w*(1+.1*Math.sin(d/17+s)),ph(d)));for(let d=176;d<L-88;d+=21){const[x,z]=pt(d,(R()-.5)*3);sand(x,z,6.5+R()*3,4+R()*1.5,head(d)+(R()-.5)*1.2,.8)}o.sol.push(pt(158,0));o.land=Math.max(o.land,g+w+26);break}
   case'pews':{const s=pm(),c=200+R()*18,m=5+(st>2?2:0);for(let i=0;i<m;i++){const d=c+(i-m/2)*9.6,[x,z]=pt(d,s*(wd(d)+7));sand(x,z,9.5,3.3,head(d)+Math.PI/2,.8,0,.07)}fb(228,-s);break}
   case'drop':R()<.5?water(L*.66,pm()*(wd(L*.66)+19),24*ps,15*ps):(fb(215,1),fb(238,-1));break;
   case'climb':gb(-.42,8,4.6,1.35);gb(.45,7.5,4.4,1.35);fb(210,pm());break;
   case'short':for(let i=0;i<4;i++){const d=L-gr-26-i*13,[x,z]=pt(d,((i%2?1:-1)*(.3+R()*.5))*fw*.9);sand(x,z,6+R()*2.5,4.2+R()*1.4,R()*3,.9)}gb(2.6);break;
   case'waste':{const s=pm();for(let d=138;d<L-58;d+=41){const[x,z]=pt(d+14,s*(wd(d+14)+7.5+R()*2));sand(x,z,19+R()*3,7+R()*2.4,head(d+14),.45,'w',.2)}fb(222,-s);break}
   case'chute':{o.sol.push(pt(L*.42,in_*(wd(L*.42)+5)),pt(L*.5,in_*(wd(L*.5)+6)),pt(L*.36,-in_*(wd(L*.36)+7)));break}
   case'gorge':creek(L-gr-62-R()*16,7+st*.5,{bk:11,sk:10,wv:4,m:99});fb(200,pm());break;
   case'penin':case'penin5':{for(const r of[1.35,-1.35,2.75]){const t=front+r,b=(13+R()*4)*ps,a=(19+R()*5)*ps,q=greenR(o,t)+7+b*1.28,x=o.gc[0]+Math.cos(t)*q,z=o.gc[1]+Math.sin(t)*q;if(st==1&&r>2)continue;const p=fx([x,z,a,b,t+Math.PI/2,R()*TAU,.1,0]);o.pond.push(p)}low(L,90,4.6);fb(par==5?235:205,pm());if(par==5)fb(L*.63,pm());break}
   case'cross':{const s=pm(),m=3+(st>2)+(st>4);for(let i=0;i<m;i++){const u=i/(m-1),d=168+u*72,[x,z]=pt(d,s*lerp(-1,1.02,u)*wd(d));sand(x,z,6.5+R()*2.5,4.4+R()*1.5,head(d)+s*.9,.85)}break}
   case'pond3':{const a=Math.max(13,(L-gr-62)*.46);water(40+a*.96,pm()*3,a,(17+st*2+R()*6),0,.12)||water(L*.5,pm()*16,22,17);break}
   case'redan':gb(-dir*.15,10,5.2,1.35);gb(-dir*1.25,7,4.2,1.1);gb(dir*2.5);break;
   case'crown':for(let i=0;i<5+(st>2);i++)gb(.55+i/(5+(st>2))*5.5,6+R()*2,3.6+R(),1.1);break;
   case'gorge3':creek(L*.52,8+st*.6,{bk:12,sk:8,wv:3,m:99});break;
   case'tiny':creek(L-gr-20,2.4+st*.15,{sk:7,wv:3,r:45});gb(1.3);gb(-1.3);gb(2.7);break;
   case'long3':lane(L-62,L,()=>0,d=>9+2*Math.sin(d/15));gb(.95,8,4.6);gb(-1.1);{const[x,z]=pt(L-gr-34,pm()*11);sand(x,z,7,4.4,ha,.9)}break;
   case'dbl':fb(208,in_);fb(228,in_);fb(L*.68,-in_);o.sol.push(pt(L*.36,in_*(wd(L*.36)+6)),pt(L*.66,-in_*(wd(L*.66)+6)));break;
   case'lake5':{const a=(62+R()*14)*ps,b=(25+R()*6)*ps,d=L*.68;water(d,in_*(wd(d)+b+1.5),a,b,0,.14)||water(d-25,in_*(wd(d)+b+7),a*.75,b*.85);fb(212,-in_);fb(L*.62,-in_);break}
   case'hell':{const c=L*.57;for(let i=0;i<8;i++){const[x,z]=pt(c+(i%2?11:-11)+(R()-.5)*5,((i/7)*2-1)*(fw+21));sand(x,z,9+R()*3,7.5+R()*2,R()*3,.6,'w',.22)}fb(205,pm());break}
   case'twice':creek(246,2.7+st*.25);creek(L-gr-27,2.5+st*.25);break;
   case'stair':fb(L*.3-8,pm(),.4);fb(L*.58-10,1,.3);fb(L*.58-6,-1,.3);gb(-.4,8,4.4,1.25);gb(.5,7,4.2,1.25);break;
   case'split5':{const w=fw*.7,g=w+12+st,ph=d=>smooth((d-165)/60)*smooth((L-70-d)/60);for(const s of[-1,1])lane(d0,L,d=>s*g*ph(d),d=>lerp(wd(d),w*(1+.1*Math.sin(d/17+s)),ph(d)));const a=(L-165-70-120)/2;water(165+60+a,0,a+14,9.5+st*.8,0,.1);o.land=Math.max(o.land,g+w+27);fb(200,pm());break}
   case'coast5':{const s=pm();for(let i=0;i<7;i++){const d=150+i*(L-230)/7;fb(d,i%2?s:-s,.25)}break}
  }
  // 땅 모양마다 다른 물길과 섬
  const far=Math.max(fw,8),hw=Math.max(far,...o.fws.flatMap(l=>l.map(q=>segNear(P.map(p=>[...p,0]),q[0],q[1]).d+q[3]))),sd=pm(),wet=HOLES[K][1]=='water';o.side=sd;o.hw=hw;
  if(K=='island'){const g=Math.min(L-44,34+R()*(23+st*9)),z1=-(L-gr-g-16),h=Math.min(h0,7);o.isl=[[[0,8,h],[0,Math.min(-14,z1),h]],[[G[0]-1,G[1]+gr*.35,h],[G[0]+1,G[1]-gr*.35,h]]];o.land=Math.min(o.land,gr+20);o.sea=1;low(L*.5,1e4,7)}
  if(!wet&&K!='hell'&&R()<D.pond*.42&&par>3){const d=L*(.5+R()*.2),b=10+R()*6;water(d,pm()*(hw+b*.9+3),14+R()*9,b)}
  if(LK=='lake'&&!wet){const d=L*(.45+R()*.25),b=22+R()*9;water(d,sd*(hw+b+2),32+R()*16,b)}
  if(LK=='marsh'){const m=7+st*2;for(let i=0;i<m;i++){const q=5+R()*4,d=L*(.16+.72*(i+R()*.6)/m);water(d,(i%2?1:-1)*(hw+q+1+R()*16),q*(.9+R()*.7),q,R()*3)}lows.length=0}
  if(LK=='crater'&&C.high)water(L*.5,sd*(hw+30),Math.min(56,L*.18),27);
  if(LK=='rings'){const t=R()*TAU,q=greenR(o,t)+15;o.pond.push(fx([G[0]+Math.cos(t)*q,G[1]+Math.sin(t)*q,8.5,6.5,t+1.57,1,.08,0]))}
  if((LK=='river'||C.riv&&LK=='canyon')&&!o.isl&&!o.crk.length&&K!='hell')along(par==3?L*.5:L*(.5+R()*.08),LK=='river'?5.5+st*.6:4.4+st*.4,par==3?L*.08:L*.08);
  // 들판 코스는 땅을 넓히고 옆 홀의 페어웨이와 그린이 보이게 함
  if(!o.sea&&!['bay','isles','cliff'].includes(LK)){o.land=Math.max(o.land,hw+56+R()*14);if(!['canyon','valley','ridge','plateau'].includes(LK)&&R()<.85){const s=LK=='lake'?-sd:pm(),w=10+R()*4,f=hw+30+R()*8+w,a=L*(par==3?-.1:.08+R()*.15),b=L*(.62+R()*.3),l=[],rv=R()<.5,m=Math.max(5,Math.round((b-a)/12));
    for(let i=0;i<=m;i++){const d=lerp(a,b,i/m),[x,z]=pt(Math.max(2,d),s*(f+5*Math.sin(d/38+p1)));l.push([+x.toFixed(2),+(z-Math.min(0,d-2)).toFixed(2),0,+(w*(1+.18*Math.sin(d/25+p2))).toFixed(2)])}
    const e=rv?l[0]:l[m],g=[e[0],e[1],9+R()*3];if(!o.pond.some(q=>blobGap(q,g[0],g[1])<g[2]+5)&&!o.crk.some(c=>segNear(c.l,g[0],g[1]).d<c.w+g[2]+6)){o.dec={l,g};o.land=Math.max(o.land,hw+96+R()*8);for(const t of[R()*2,2.5+R()*2])sand(g[0]+Math.cos(t)*(g[2]+6),g[1]+Math.sin(t)*(g[2]+6),5.5,3.8,t+1.57,.8)}}}
  // 높이를 넣어 길을 마무리
  o.path=P.map((p,i)=>[+p[0].toFixed(2),+p[1].toFixed(2),+(o.isl?Math.min(h0,7):Math.max(3.1,hq(L*i/n))).toFixed(2)]);for(const l of o.fws)for(const q of l){const r=segNear(o.path,q[0],q[1]);q[2]=r.h}
  if(LK=='isles'&&!o.isl){const hAt=d=>{const q=clamp(d/L,0,.9999)*n,j=q|0;return lerp(o.path[j][2],o.path[j+1][2],q-j)},seg=(a,b)=>{const l=[],m=Math.max(2,Math.round((b-a)*n)+1);for(let i=0;i<=m;i++){const d=lerp(a,b,i/m)*L,[x,z]=at(d);l.push([+x.toFixed(1),+z.toFixed(1),+hAt(d).toFixed(2)])}return l},g=19+st*3.6,cut=[];
    if(par==3)cut.push([.3,.3+Math.min(.34,(g+12)/L)]);else{const c=50+R()*40;cut.push([c/L,(c+g)/L]);if(par==5)cut.push([.54+R()*.05,0]);if(par==5)cut[1][1]=cut[1][0]+g/L;if(R()<.2+st*.14&&!/penin/.test(K))cut.push([1-(gr+20+g)/L,1-(gr+20)/L])}
    let a=0;o.isl=[];for(const[p,q]of cut){o.isl.push(seg(a,p));a=q}o.isl.push(seg(a,1));o.isl[0].unshift([0,9,o.path[0][2]]);o.land=Math.max(hw+17,gr+16);o.sea=1}
  if(LK=='isles'||LK=='bay'||K=='island'){o.islet=[];for(let i=0;i<14;i++){const[x,z]=at(R()*L),s=LK=='bay'?sd:pm(),d=hw+42+R()*40;o.islet.push([x+s*d,z-R()*30,8+R()*11,1.8+R()*5])}}
  // 난이도에 맞춰 벙커를 채움
  const nb=Math.round(pick(D.bunk)),n0=o.bunk.length-(o.dec?2:0),nx=o.dec?2:0;for(let i=0,g=0;o.bunk.length-nx-Math.min(n0,4)<nb&&g<60;g++){if(par==3||i%5<3){const a=.5+R()*5.3;if(gb(a))i++}else{const d=par==5&&i%2?L*(.5+R()*.22):178+R()*72;if(d<L-gr-25&&!(o.isl&&K=='island')&&fb(d,pm(),R()*.3))i++;else i+=g%3==0}}
  // 그린 굴곡과 홀컵 자리: 홀컵은 가운데가 아닌 곳에 꽂힘
  const a=R()*TAU,sl=D.sl*(.6+R()*.5);o.slope=[+(Math.cos(a)*sl).toFixed(4),+(Math.sin(a)*sl).toFixed(4)];const q=R();o.ct=st>1&&q<.38?['tier',+(R()*TAU).toFixed(2),.2+st*.025,+((R()-.5)*gr*.5).toFixed(2)]:q<.6?['bowl',.16+R()*.1]:q<.8?['bowl',-.14-R()*.08]:['roll',.09];
  for(let i=0;i<30;i++){const t=R()*TAU,r=Math.max(0,Math.min(greenR(o,t)*(.25+R()*.4),greenR(o,t)-5)),x=Math.cos(t)*r,z=Math.sin(t)*r;if(o.ct[0]=='tier'&&Math.abs(x*Math.cos(o.ct[1])+z*Math.sin(o.ct[1])-o.ct[3])<4.2)continue;o.pin=[+(o.gc[0]+x).toFixed(2),+(o.gc[1]+z).toFixed(2)];break}
  o.pin=o.pin||[...o.gc];
  // 앞쪽 티와 카트길이 지나는 쪽
  o.cs=pm();o.tees=o.isl?[]:[[9.4+R()*1.2,-(11+R()*5)]];
  return o}
// 그린 높낮이: 2단, 오목, 볼록
function greenLift(o,x,z,d){const c=o.ct;return c[0]=='tier'?c[2]*(smooth((x*Math.cos(c[1])+z*Math.sin(c[1])-c[3]+2.2)/4.4)-.5):c[0]=='bowl'?c[1]*Math.min(1.6,(d/o.gr)**2):c[1]*Math.sin(x*.23+o.seed)*Math.cos(z*.2)}
