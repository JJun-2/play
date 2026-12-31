// 사람 관절과 스윙 동작: 골반 → 허리 → 가슴 → 머리, 팔과 다리는 손끝·발끝 위치에서 거꾸로 풀어 냄
'use strict';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),QX=new T.Vector3(1,0,0),QY=new T.Vector3(0,1,0),QZ=new T.Vector3(0,0,1);
const BN=['pelvis','spine','chest','neck','armR','foreR','handR','armL','foreL','handL','thighR','shinR','footR','thighL','shinL','footL'],BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
// 자세 한 장: 손 위치, 샤프트 방향, 헤드 진행 방향, 골반·가슴 회전, 숙임, 골반 좌우·높이, 오른발 뒤꿈치, 시선(0 공, 1 목표), 옆굽힘
const SWK={
 addr:{h:[.03,.80,.40],d:[.09,-.76,.64],n:[1,0,0],p:0,c:-.04,t:.50,x:0,y:0,r:0,l:0,s:.03},
 back:[
  [.24,{h:[-.20,.80,.40],d:[-.62,-.62,.48],n:[.75,-.65,0],p:-.12,c:-.42,t:.50,x:-.015,y:0,r:0,l:0,s:0}],
  [.48,{h:[-.42,.97,.31],d:[-.93,.34,.10],n:[-.35,-.93,0],p:-.38,c:-.92,t:.49,x:-.035,y:0,r:0,l:0,s:-.04}],
  [.74,{h:[-.47,1.27,.17],d:[-.22,.95,-.22],n:[-.97,-.2,0],p:-.60,c:-1.30,t:.47,x:-.045,y:.005,r:0,l:0,s:-.05}],
  [1,{h:[-.31,1.50,.05],d:[.82,.40,-.40],n:[-.4,.9,.1],p:-.74,c:-1.55,t:.45,x:-.05,y:.01,r:0,l:0,s:-.06}]],
 down:[
  [.36,{h:[-.40,1.27,.12],d:[.10,.90,-.42],n:[-.9,.1,0],p:-.32,c:-1.20,t:.48,x:.02,y:-.025,r:0,l:0,s:0}],
  [.68,{h:[-.26,.92,.30],d:[-.90,.38,-.10],n:[-.4,-.9,0],p:.22,c:-.55,t:.50,x:.07,y:-.03,r:.12,l:0,s:.07}],
  [.86,{h:[-.07,.79,.38],d:[-.66,-.62,.42],n:[.72,-.69,0],p:.48,c:-.10,t:.49,x:.09,y:-.01,r:.25,l:0,s:.11}],
  [1,{h:[.07,.80,.40],d:[.05,-.77,.63],n:[1,0,0],p:.66,c:.22,t:.47,x:.10,y:.005,r:.35,l:0,s:.14}]],
 thru:[
  [.16,{h:[.30,.86,.40],d:[.72,-.50,.46],n:[.6,.8,0],p:.86,c:.62,t:.44,x:.115,y:.01,r:.5,l:0,s:.15}],
  [.34,{h:[.48,1.10,.31],d:[.80,.58,.10],n:[-.55,.83,0],p:1.08,c:1.10,t:.34,x:.13,y:.015,r:.7,l:.25,s:.10}],
  [.58,{h:[.42,1.42,.12],d:[.05,.93,-.36],n:[-1,.05,0],p:1.28,c:1.62,t:.20,x:.14,y:.02,r:.9,l:.8,s:.04}],
  [1,{h:[.20,1.50,.0],d:[-.62,-.10,-.78],n:[-.3,-.9,.2],p:1.42,c:1.95,t:.05,x:.15,y:.02,r:1,l:1,s:-.02}]]};
const SWF=k=>[...k.h,...k.d,...k.n,k.p,k.c,k.t,k.x,k.y,k.r,k.l,k.s],SWA=SWF(SWK.addr);
const TRK={back:[[0,SWA],...SWK.back.map(([t,k])=>[t,SWF(k)])],down:[[0,SWF(SWK.back[3][1])],...SWK.down.map(([t,k])=>[t,SWF(k)])],thru:[[0,SWF(SWK.down[3][1])],...SWK.thru.map(([t,k])=>[t,SWF(k)])]};
// 시간 간격이 다른 키를 부드럽게 잇는 에르미트 보간
function track(K,t){t=clamp(t,0,1);let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(t-a[0])/h,p=K[i-1],n=K[i+2],u2=u*u,u3=u2*u,o=[];
  for(let j=0;j<a[1].length;j++){const s=(b[1][j]-a[1][j])/h,m0=p?(s+(a[1][j]-p[1][j])/(a[0]-p[0]))/2:s,m1=n?(s+(n[1][j]-b[1][j])/(n[0]-b[0]))/2:s;o.push((2*u3-3*u2+1)*a[1][j]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[1][j]+(u3-u2)*h*m1)}return o}
const mixA=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const smooth5=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
// 방향 두 개로 회전 만들기: -y가 dir, +z가 front 쪽
const _x=V3(),_y=V3(),_z=V3(),_m=new T.Matrix4();
function aimQ(dir,front,q){_y.copy(dir).multiplyScalar(-1).normalize();_z.copy(front).addScaledVector(_y,-front.dot(_y));if(_z.lengthSq()<1e-6)_z.set(0,0,1).addScaledVector(_y,-_y.z);_z.normalize();_x.crossVectors(_y,_z);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
// 두 마디 풀이: 뿌리 a, 목표 t, 길이 l1 l2, 꺾이는 쪽 pole → 중간 관절 위치
function bend(a,t,l1,l2,pole,out){const d=V3().subVectors(t,a),L=clamp(d.length(),Math.abs(l1-l2)+.01,(l1+l2)*.9985);d.normalize();const k=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(0,0,1);p.normalize();return out.copy(a).addScaledVector(d,k).addScaledVector(p,h)}

// J: 관절의 처음 자리 (그림의 A자 자세에서 잰 값)
function makeRig(J,club){
  const root=new T.Group(),B={};for(const n of BN)B[n]=new T.Bone();const par={spine:'pelvis',chest:'spine',neck:'chest'};
  for(const s of'RL')Object.assign(par,{['arm'+s]:'chest',['fore'+s]:'arm'+s,['hand'+s]:'fore'+s,['thigh'+s]:'pelvis',['shin'+s]:'thigh'+s,['foot'+s]:'shin'+s});
  const P={pelvis:V3(...J.pelvis),spine:V3(...J.spine),chest:V3(...J.chest),neck:V3(...J.neck)};for(const[s,x]of[['R',-1],['L',1]])for(const[n,k]of[['arm','sh'],['fore','el'],['hand','wr'],['thigh','hip'],['shin','knee'],['foot','ank']])P[n+s]=V3(x*J[k][0],J[k][1],J[k][2]);
  // 처음 자세의 절대 회전: 팔은 벌린 방향, 나머지는 반듯이
  const R={};for(const n of BN)R[n]=new T.Quaternion();for(const s of'RL'){aimQ(V3().subVectors(P['fore'+s],P['arm'+s]),QZ,R['arm'+s]);aimQ(V3().subVectors(P['hand'+s],P['fore'+s]),QZ,R['fore'+s]);R['hand'+s].copy(R['fore'+s])}
  root.add(B.pelvis);for(const n in par)B[par[n]].add(B[n]);
  const A={},W0={};for(const n of BN){A[n]=R[n].clone();W0[n]=P[n].clone()}
  const place=n=>{const p=par[n];if(!p)return W0[n].copy(B[n].position);return W0[n].copy(P[n]).sub(P[p]).applyQuaternion(_q.copy(R[p]).invert()).applyQuaternion(A[p]).add(W0[p])},_q=new T.Quaternion();
  for(const n of BN){const p=par[n];if(p)B[n].position.copy(P[n]).sub(P[p]).applyQuaternion(_q.copy(R[p]).invert());else B[n].position.copy(P[n]);B[n].quaternion.copy(p?_q.copy(R[p]).invert().multiply(R[n]):R[n])}
  root.updateMatrixWorld(true);const skel=new T.Skeleton(BN.map(n=>B[n]));
  const len=(a,b)=>P[a].distanceTo(P[b]),L1=len('armR','foreR'),L2=len('foreR','handR')+.045,G1=len('thighR','shinR'),G2=len('shinR','footR');
  const cl=new T.Group();root.add(cl);if(club)cl.add(club);
  const h=V3(),d=V3(),n=V3(),t1=V3(),t2=V3(),mid=V3(),pole=V3(),S={T:null,k:0,from:null};
  const feet={R:{p:V3(),yaw:0,lift:0},L:{p:V3(),yaw:0,lift:0}};
  const qA=(x,y,z,o)=>o.setFromEuler(_e.set(x,y,z,'YXZ')),_e=new T.Euler();
  // 허리 숙임 → 회전 → 옆굽힘 순서로 척추를 세움
  function trunk(px,py,pz,pYaw,cYaw,tilt,side=0,pt=tilt*.42){B.pelvis.position.set(P.pelvis.x+px,P.pelvis.y+py,P.pelvis.z+pz);const f=(a,y,s,o)=>o.setFromAxisAngle(QX,a).multiply(_q2.setFromAxisAngle(QZ,s)).multiply(_q3.setFromAxisAngle(QY,y));
    f(pt,pYaw,side*.3,A.pelvis);f(lerp(pt,tilt,.55),lerp(pYaw,cYaw,.45),side*.7,A.spine);f(tilt,cYaw,side,A.chest);place('pelvis');place('spine');place('chest');place('neck');place('armR');place('armL');place('thighR');place('thighL')}
  const _q2=new T.Quaternion(),_q3=new T.Quaternion();
  function legs(){for(const[s,x]of[['R',-1],['L',1]]){const f=feet[s],qF=A['foot'+s];qF.setFromAxisAngle(QY,f.yaw);const toe=t1.set(0,0,.13).applyQuaternion(qF).add(f.p);qF.multiply(_q2.setFromAxisAngle(QX,f.lift));const ank=t2.set(0,P.footR.y,-.13).applyQuaternion(qF).add(toe).setY(P.footR.y*Math.cos(f.lift)+.13*Math.sin(f.lift)+f.p.y);
      const hip=W0['thigh'+s],m=ank.distanceTo(hip),lim=(G1+G2)*.998;if(m>lim)ank.lerp(hip,1-lim/m);pole.set(0,0,1).applyQuaternion(A.pelvis).multiplyScalar(.6).add(mid.set(Math.sin(f.yaw)+x*.08,0,Math.cos(f.yaw)));
      bend(hip,ank,G1,G2,pole,mid);aimQ(h2.subVectors(mid,hip),pole,A['thigh'+s]);aimQ(h2.subVectors(ank,mid),pole,A['shin'+s])}}
  const h2=V3();
  // 손을 목표 위치에 놓음. pole은 팔꿈치가 향하는 쪽
  function arm(s,t,pl){const a=W0['arm'+s];bend(a,t,L1,L2,pl,mid);const fr=h2.copy(pl).multiplyScalar(-1);aimQ(t1.subVectors(mid,a),fr,A['arm'+s]);aimQ(t1.subVectors(t,mid).lengthSq()>1e-8?t1:QY,fr,A['fore'+s]);A['hand'+s].copy(A['fore'+s])}
  // 가슴 기준 각도로 팔을 움직임 (감정표현용). 0이면 똑바로 내림
  function armFK(s,rx,ry,rz,ex,ey=0,ez=0){qA(rx,ry,rz,A['arm'+s]).premultiply(A.chest);A['fore'+s].copy(A['arm'+s]).multiply(qA(ex,ey,ez,_q2));A['hand'+s].copy(A['fore'+s])}
  function head(yaw,pit,roll=0){A.neck.setFromAxisAngle(QY,yaw).multiply(_q2.setFromAxisAngle(QX,pit)).multiply(_q3.setFromAxisAngle(QZ,roll))}
  function clubTo(hp,dir,nn,s=1){cl.position.copy(hp);_y.copy(dir).multiplyScalar(-1).normalize();_x.copy(nn).addScaledVector(_y,-nn.dot(_y)).normalize();_z.crossVectors(_x,_y);cl.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));cl.scale.setScalar(s)}
  const BALL=V3(.15,.045,1.10),FACE=V3(.03,-1.02,.04);let clubLen=1;{const a=SWF(SWK.addr);clubLen=h.set(a[0],a[1],a[2]).distanceTo(BALL)-.02}
  // 클럽 면이 공에 정확히 닿게 함: 맞는 순간의 어긋남(K)을 한 번 재 두고, 그 앞뒤로 부드럽게 나눠 더함
  const KF={},hq=new T.Quaternion(),hv=V3(),hw=V3(),hn=V3();let ck=clubLen;
  const face=o=>{_y.copy(d).multiplyScalar(-1).normalize();_x.copy(n).addScaledVector(_y,-n.dot(_y)).normalize();_z.crossVectors(_x,_y);return o.copy(FACE).applyQuaternion(hq.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))).multiplyScalar(clubLen)};
  const gap=(id,gapX)=>{const q=KF[id]=V3();return q.copy(BALL).sub(h).sub(face(hv)).add(hw.set(-.045-gapX,0,0))};
  function meet(K,w){ck=clubLen;if(!K||w<=0)return;for(let i=0;i<3;i++){face(hv);if(i)hw.copy(hn);else hn.copy(hw.copy(hv).add(h).addScaledVector(K,w)).setY(Math.max(hn.y,.040));hw.copy(hn).sub(h);ck=clubLen*hw.length()/hv.length();hq.setFromUnitVectors(hv.normalize(),hw.normalize());d.applyQuaternion(hq);n.applyQuaternion(hq);if(i<2)grip()}}
  function contact(b,f){BALL.copy(b);if(f)FACE.copy(f);for(const k in KF)delete KF[k]}
  function stand(w,yr=-.32,yl=.42){feet.R.p.set(-w,0,0);feet.L.p.set(w,0,0);feet.R.yaw=yr;feet.L.yaw=yl;feet.R.lift=feet.L.lift=0}
  function grip(){ // 두 손이 샤프트를 벗어나지 않게 왼팔 길이로 손 위치를 제한
    for(let k=0;k<3;k++)for(const[s,o]of[['L',0],['R',.085]]){t1.copy(h).addScaledVector(d,o*clubLen);const a=W0['arm'+s],m=t1.distanceTo(a),lim=(L1+L2)*.995;if(m>lim)h.addScaledVector(t2.subVectors(a,t1).normalize(),m-lim)}
    // 팔꿈치: 준비 자세에서는 아래로, 몸이 돌면 접히는 쪽으로
    pole.set(.28,-1,-.25).applyQuaternion(A.chest);arm('L',t2.copy(h),pole.clone());pole.set(-.35,-1,-.35).applyQuaternion(A.chest);pole.y-=.6;arm('R',t2.copy(h).addScaledVector(d,.085*clubLen),pole.clone())}
  // 풀스윙. phase: back/down/thru, u 0~1, amp 백스윙 크기
  function swing(phase,u,amp,t,wag){const id=phase=='back'?'addr':'hit';if(!KF[id]){KF[id]=1;swing(phase=='back'?'back':'down',phase=='back'?0:1,1,0,0);gap(id,phase=='back'?.012:0)}let k;if(phase=='back')k=track(TRK.back,u);else if(phase=='down'){k=track(TRK.down,u);if(amp<1)k=mixA(track(TRK.back,amp),k,smooth5(u*1.5))}else k=track(TRK.thru,u*lerp(.62,1,amp));
    h.set(k[0],k[1],k[2]);d.set(k[3],k[4],k[5]).normalize();n.set(k[6],k[7],k[8]);const br=Math.sin(t*1.9);
    if(wag){h.x+=Math.sin(t*2.3)*.012*wag;h.y+=br*.004*wag;d.x-=(.5+.5*Math.sin(t*2.3-.7))*.05*wag;d.normalize()}
    stand(.17);const r=clamp(k[14],0,1);feet.R.lift=r*1.02;feet.R.yaw=lerp(-.32,.75,r);
    trunk(k[12]+(wag?Math.sin(t*1.15)*.012*wag:0),-.045+k[13]+(wag?br*.003*wag:0),-.05*(k[11]/.5),k[9],k[10],k[11]+(wag?br*.008*wag:0),k[16]);
    // 공이나 클럽 헤드가 땅에 닿는 구간은 클럽 끝을 공에 맞춤
    grip();if(KF[id]!==1)meet(KF[id],phase=='back'?1-smooth5(u/.55):phase=='down'?smooth5((u-.45)/.45):1-smooth5((u-.03)/.45));else ck=clubLen;
    clubTo(h,d,n,ck);const l=smooth5(k[15]);head(lerp(k[10]*.10+.06,1.30,l),lerp(.44,-.12,l),lerp(-.05-.05*Math.sign(k[10])*Math.min(1,Math.abs(k[10])),0,l))}
  // 퍼팅: 어깨와 팔이 한 덩어리로 시계추처럼
  function putt(a,t,wag){if(!KF.putt){KF.putt=1;putt(0,0,0);gap('putt',.004)}const c=Math.cos(a),s=Math.sin(a),o=1.32;h.set(.05,.80,.36);d.set(.08,-.74,.66).normalize();h.set(.05+s*(o-.80)*.95,o-(o-.80)*c,.36);d.applyAxisAngle(QZ,a);n.set(1,0,0).applyAxisAngle(QZ,a);stand(.135,-.12,.16);const br=Math.sin(t*1.9);if(wag)h.y+=br*.003;
    trunk(0,-.04,-.06,a*.05,a*.42,.60,0);grip();if(KF.putt!==1)meet(KF.putt,1);else ck=clubLen;clubTo(h,d,n,ck);head(.05+(a>.2?(a-.2)*2.4:0),.54-(a>.2?(a-.2)*.8:0),0)}
  // 원화와 같은 대기 자세. st: rest(두 손을 클럽 위에) shoulder(어깨에 걸침) side(한 손에 들고)
  function idle(st,t,m){const sl=Math.sin(t*.55),br=Math.sin(t*1.7),lk=smooth5((Math.sin(t*.37)+.55)*1.2)-.5;stand(m?.13:.095,-.22,.30);
    trunk(.022*sl+(m?.012:.0),-.008-.004*Math.abs(sl),0,.05*sl,-.04*sl+.02*lk,.015+br*.010,-.035*sl-(m?.0:.02),.0);feet.L.p.z=m?.04:.05;
    if(st=='rest'){h.set(-.115+.010*sl,.905+br*.003,.245);t1.set(-.30,.035,.33);d.subVectors(t1,h);const L=d.length();d.normalize();n.set(1,0,.2);pole.set(-1,-.5,-.45).applyQuaternion(A.chest);arm('R',t2.copy(h).addScaledVector(d,.055),pole.clone());pole.set(1,-.55,-.35).applyQuaternion(A.chest);arm('L',t2.copy(h).addScaledVector(d,-.025).add(mid.set(.02,.012,.012)),pole.clone());clubTo(h,d,n,L/.985)}
    else if(st=='shoulder'){h.set(-.30,1.27+br*.004,.24);h.applyAxisAngle(QY,-.04*sl);d.set(.60,.36,-.52).normalize();n.set(-.3,.9,0);pole.set(-.55,-1,.05).applyQuaternion(A.chest);arm('R',t2.copy(h),pole.clone());hip('L');clubTo(t1.copy(h).addScaledVector(d,-.10),d,n,.92)}
    else{h.set(-.27+.01*sl,.83,.06);t1.set(-.37,.035,.20);d.subVectors(t1,h);const L=d.length();d.normalize();n.set(1,0,.2);pole.set(-.35,-.2,-1);arm('R',t2.copy(h),pole.clone());armFK('L',-.06+br*.012,0,.15+.02*sl,-.20);clubTo(h,d,n,L/.985)}
    head(.05*sl+.24*lk,.02+br*.012,.035*sl)}
  function hip(s){const x=s=='L'?1:-1;t2.set(x*.155,.085,.10).applyQuaternion(A.pelvis).add(W0.pelvis);pole.set(x,-.05,-.55).applyQuaternion(A.chest);arm(s,t2,pole.clone())}
  const J2=s=>Math.abs(Math.sin(s));
  // 감정표현. 원래 게임의 뜻은 그대로 두고 온몸을 함께 씀
  function act(p,t){const br=Math.sin(t*1.7);stand(.10,-.2,.3);
    if(p=='wave'){trunk(.03,-.005,0,.05,.06,.0,-.07);armFK('L',-.15,0,2.35+Math.sin(t*9)*.10,-.35,0,.35+Math.sin(t*9-.6)*.42);armFK('R',-.05,0,-.12,-.22);head(.1,-.04,-.13)}
    else if(p=='cheer'){const j=J2(t*4.6),sq=(1-j)*.09;trunk(0,j*.20-sq,0,Math.sin(t*2.3)*.12,Math.sin(t*2.3)*.2,-.06*j+.10*(1-j),0);for(const s of'RL'){feet[s].p.y=Math.max(0,j-.25)*.22;feet[s].lift=j*.55}armFK('L',-.25,0,2.75-(1-j)*.5,-.15-(1-j)*.7);armFK('R',-.25,0,-2.75+(1-j)*.5,-.15-(1-j)*.7);head(Math.sin(t*2.3)*.12,-.22*j,0)}
    else if(p=='oops'){const s=Math.sin(t*2.6)*.03;trunk(s,-.05,-.02,0,s,.22,0);h.set(0,.10,.16).applyQuaternion(A.neck);head(Math.sin(t*2.6)*.16,.34,0);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*.105,.14,.14).applyQuaternion(A.neck).add(W0.neck);pole.set(x*.9,-1,.25);arm(q,t2,pole.clone())}}
    else if(p=='spin'){const a=t*6.4;root.rotation.y=a;trunk(0,-.01+J2(a)*.045,0,0,.25,0,.05);feet.R.lift=feet.L.lift=.55;stand2(.07);armFK('L',0,0,1.35,-.25,0,.2);armFK('R',0,0,-1.35,-.25,0,-.2);head(.2,-.05,0)}
    else if(p=='dance'){const s=Math.sin(t*4.4),c=Math.cos(t*4.4);trunk(s*.075,-.03-.02*Math.abs(c),0,s*.28,-s*.22,.03,-s*.13);feet.L.lift=Math.max(0,-s)*.45;feet.R.lift=Math.max(0,s)*.45;armFK('L',-.4,0,1.25+s*.45,-.5,0,.5+Math.sin(t*4.4-.8)*.6);armFK('R',-.4,0,-1.25+s*.45,-.5,0,-.5+Math.sin(t*4.4-.8)*.6);head(-s*.12,0,s*.13)}
    else if(p=='heart'){const y=J2(t*2.4)*.015;trunk(Math.sin(t*2.4)*.02,-.012+y,0,0,0,-.02,Math.sin(t*2.4)*.04);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*.035,.43,.05).applyQuaternion(A.chest).add(W0.neck);pole.set(x*1,.15,.0);arm(q,t2,pole.clone())}head(0,.0,.09)}
    else if(p=='jump'){const j=J2(t*6.2);trunk(0,j*.10-.055,0,.18,.28,.12,0);for(const s of'RL'){feet[s].p.y=Math.max(0,j-.3)*.11;feet[s].lift=.3+j*.35}feet.L.p.z=.10;feet.R.p.z=-.07;const z=Math.sin(t*9);t2.set(.10,1.22+j*.08,.34+Math.max(0,z)*.17);arm('L',t2,V3(.7,-1,-.2));t2.set(-.10,1.20+j*.08,.30+Math.max(0,-z)*.17);arm('R',t2,V3(-.7,-1,-.2));head(.08,.03,0)}
    else if(p=='bow'){const b=smooth5(Math.sin(Math.min(PI,t*1.45))*1.15);stand(.05,-.08,.08);trunk(0,-.005*b,-.09*b,0,0,.80*b,0,.45*b);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*lerp(.17,.075,b),lerp(.80,.80,b),lerp(.05,.30,b));pole.set(x*.5,-.1,-1);arm(q,t2,pole.clone())}head(0,.72*b,0)}
    else if(p=='cool'){trunk(-.03,-.006,-.01,-.12,-.16,-.05+br*.008,.06);feet.L.p.z=.07;feet.L.yaw=.5;hip('L');h.set(-.30,1.27+br*.004,.20);d.set(.60,.36,-.52).normalize();n.set(-.3,.9,0);arm('R',t2.copy(h),V3(-.6,-1,.05));clubTo(t1.copy(h).addScaledVector(d,-.10),d,n,.92);head(.22,-.09,-.10)}
    else if(p=='pray'){const s=Math.sin(t*7)*.006;trunk(s,-.045,0,0,0,.13,0);t2.set(0,1.21,.31);for(const[q,x]of[['L',1],['R',-1]]){t1.set(x*.018+s,1.19,.31);arm(q,t2.copy(t1),V3(x*.8,-1,.0))}head(s*3,.36,0)}
    // 두 손의 자리를 바로 정하는 자세: 왼손·오른손 높이, 벌어짐, 앞뒤
    else if(p=='clap'){const c=J2(t*8.5)*.10;trunk(0,J2(t*4.2)*.02,0,0,0,-.02,0);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*(.022+c),1.24,.33);arm(q,t2,V3(x*.9,-1,-.1))}head(0,-.05+J2(t*4.2)*.05,.05)}
    else if(p=='wow'){const j=smooth5(Math.min(1,t*5));trunk(0,.01*j,-.05*j,0,0,-.10*j,0);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*lerp(.16,.27,j),lerp(-.45,.17,j),lerp(.10,.13,j)).applyQuaternion(A.neck).add(W0.neck);pole.set(x*1,-.9,-.1);arm(q,t2,pole.clone())}head(Math.sin(t*3)*.05,-.18*j,0)}
    else if(p=='laugh'){const s=J2(t*9);trunk(0,-.02-s*.018,-.03,0,0,.10+s*.05,0);t2.set(.06,1.04,.17);arm('L',t2,V3(1,-.3,-.3));t2.set(-.05,1.00,.18);arm('R',t2,V3(-1,-.3,-.3));head(.06,-.20+s*.10,.06)}
    else if(p=='sad'){trunk(Math.sin(t*1.3)*.012,-.03,0,0,0,.20+br*.01,0);armFK('L',-.10,0,.06,-.06);armFK('R',-.10,0,-.06,-.06);head(Math.sin(t*1.6)*.10,.46,.04)}
    else if(p=='grr'){const k=Math.sin(t*22)*.008,s=J2(t*5);trunk(k,-.035,0,0,0,.10,0);feet.R.p.y=s*.05;feet.R.lift=s*.5;for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*.23+k,.98,.20);arm(q,t2,V3(x*1,-.4,-.7))}head(k*4,.12,0)}
    else if(p=='fight'){const j=J2(t*3.6);trunk(0,-.02+j*.035,0,-.12,-.14,-.02,0);feet.L.p.z=.08;t2.set(-.21,.10+j*.09,.17).applyQuaternion(A.neck).add(W0.neck);arm('R',t2,V3(-.9,-1,.1));t2.set(.20,1.02,.24);arm('L',t2,V3(.9,-.7,-.5));head(-.10,-.16,0)}
    else if(p=='sleepy'){const n=smooth5((Math.sin(t*1.5)+1)*.5);trunk(Math.sin(t*.8)*.02,-.015,0,0,0,.05,.03);t2.set(.03,.02,.17).applyQuaternion(A.neck).add(W0.neck);arm('L',t2,V3(.9,-1,.2));armFK('R',-.05,0,-.12,-.12);head(.04,-.12+n*.38,.12)}
    else if(p=='think'){trunk(-.02,-.006,0,-.06,-.08,.03+br*.006,.03);t2.set(.03,.015,.15).applyQuaternion(A.neck).add(W0.neck);arm('L',t2,V3(.6,-1,.1));t2.set(.10,1.05,.20);arm('R',t2,V3(-.9,-.6,-.2));head(.16+Math.sin(t*1.1)*.10,-.06,.12)}
    else if(p=='sorry'){const b=smooth5(Math.min(1,t*3));trunk(0,-.02*b,-.04*b,0,0,.34*b,0,.15*b);for(const[q,x]of[['L',1],['R',-1]]){t2.set(x*.018,1.22-.04*b,.36+.04*b);arm(q,t2,V3(x*.8,-1,0))}head(0,.42*b+J2(t*3)*.05,0)}
    else if(p=='gg'){const s=Math.sin(t*3)*.02;trunk(0,-.005,0,.10,.14,.03,0);t2.set(-.10,1.18+s,.44);arm('R',t2,V3(-.7,-1,-.2));armFK('L',-.05,0,.14,-.18);head(-.08,-.04+J2(t*2.4)*.10,.06)}
    else{trunk(0,0,0,0,0,br*.008,0);armFK('L',-.04,0,.16,-.15);armFK('R',-.04,0,-.16,-.15);head(0,0,0)}}
  function stand2(w){feet.R.p.set(-w,0,0);feet.L.p.set(w,0,0)}
  // 절대 회전을 뼈에 적고, 자세가 바뀔 때는 앞 자세에서 부드럽게 이어 줌
  let snap=null,fade=1,fadeT=.3;const lastQ=BN.map(()=>new T.Quaternion()),lastP=V3(),lastC={p:V3(),q:new T.Quaternion(),s:1};
  function commit(dt){legs();for(const k of BN){const p=par[k];B[k].quaternion.copy(p?_q.copy(A[p]).invert().multiply(A[k]):A[k])}
    if(snap){fade=Math.min(1,fade+dt/fadeT);const u=smooth5(fade);BN.forEach((k,i)=>B[k].quaternion.copy(_q.copy(snap.q[i]).slerp(B[k].quaternion,u)));B.pelvis.position.lerpVectors(snap.p,h2.copy(B.pelvis.position),u);cl.position.lerpVectors(snap.c,h2.copy(cl.position),u);cl.quaternion.copy(_q.copy(snap.cq).slerp(cl.quaternion,u));cl.scale.setScalar(lerp(snap.cs,cl.scale.x,u));if(fade>=1)snap=null}}
  const cross=s=>{snap={q:BN.map(k=>B[k].quaternion.clone()),p:B.pelvis.position.clone(),c:cl.position.clone(),cq:cl.quaternion.clone(),cs:cl.scale.x};fade=0;fadeT=s};
  return{root,B,skel,P,R,cl,contact,swing,putt,idle,act,commit,cross,W0,A,get L(){return{L1,L2,G1,G2,clubLen}}}}
