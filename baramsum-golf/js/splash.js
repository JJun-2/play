// 모래·물·풀·눈 튀김과, 공이 구르며 남기는 자국
'use strict';
const SPL={tr:[],N:260,ac:0,k:''};
// 공이 놓인 땅: sand 모래 / snow 눈 / rough 풀숲 / fair 짧은 풀 / green 그린
function splKind(x,z){const s=W.H.surf(x,z);if(s=='bunker'||s=='sand')return'sand';if(s=='rough')return W.H.C.white?'snow':W.H.th=='desert'?'dune':'rough';return s=='water'?'water':s=='green'||s=='fringe'?'green':'fair'}
function splCol(k){const p=W.H.C.p,D=W.t;if(SPL.h!=W.H){SPL.h=W.H;const s=p.bunk||p.sand;SPL.c={dune:[hx(p.rough,'#c9904e',.3),hx(p.rough,'#ffffff',.3),hx(p.rough,'#5e3a1c',.55)],sand:[hx(s,'#c99a5c',.45),hx(s,'#ffffff',.25),hx(s,'#7a5228',.7)],snow:['#ffffff','#e6f1fb','#c6dcf0'],rough:[hx(p.rough,'#eef79a',.6),hx(p.rough,'#1f3a12',.2),hx(p.fair,'#f4f6a0',.3)],fair:[hx(p.fair,'#f8faa8',.5),hx(p.fair,'#2c4a18',.18),p.fair],green:[hx(p.green,'#ffffff',.3),p.green,p.green2]}}return SPL.c[k]}
const splN=n=>Math.max(1,Math.round(n*(W.low?.5:1)));
// 멀리서도 보이게 카메라 거리만큼 키움
const splK=(x,y,z,a=9,m=2.9)=>clamp(Math.hypot(W.cam.position.x-x,W.cam.position.y-y,W.cam.position.z-z)/a,1,m);
// 모래 튀김. dx,dz 공이 가는 쪽, p 세기(0~1.4), up 위로 솟는 정도
function splSand(x,y,z,dx,dz,p,up=1,kd='sand'){const C=splCol(kd),K=splK(x,y,z),q=Math.sqrt(p),S=K*(.55+.45*q);
  for(let i=0;i<splN(40+110*p);i++){const a=Math.random()*6.283,r=Math.pow(Math.random(),.6),f=rnd(.2,1),v=S*q;fx(x+Math.cos(a)*.08*K,y+.04,z+Math.sin(a)*.08*K,'dot',{c:C[i%5<2?2:i%5<4?0:1],vx:(dx*f*3.6+Math.cos(a)*r*2.3)*v,vz:(dz*f*3.6+Math.sin(a)*r*2.3)*v,vy:rnd(2.4,8.4)*v*up,g:9.2*Math.sqrt(K),y:y+.015,s:rnd(.05,.15)*S,l:rnd(.8,1.7)})}
  for(let i=0;i<splN(13+18*p);i++){const a=Math.random()*6.283;fx(x,y+.06,z,'smoke',{c:pickOf([C[0],hx(C[0],'#ffffff',.3),hx(C[2],C[0],.55)]),vx:(dx*rnd(.5,5)+Math.cos(a)*1.9)*S*q,vz:(dz*rnd(.5,5)+Math.sin(a)*1.9)*S*q,vy:rnd(.8,6)*S*q*up,k:2.6,g:.5,s:.42*S,e:rnd(1.4,2.6)*S,l:rnd(.8,1.7),a:.72,w:rnd(-.6,.6)})}
  for(let i=0;i<splN(7+12*p);i++){const b=rnd(-.34,.34),c=Math.cos(b),s=Math.sin(b),v=rnd(3.2,6)*S*q;fx(x,y+.05,z,'streak',{c:C[1],vx:(dx*c-dz*s)*v*.55,vz:(dz*c+dx*s)*v*.55,vy:v*rnd(.6,1)*up,g:9.2*Math.sqrt(K),s:rnd(.1,.2)*S,l:rnd(.35,.65),m:1,x:4,a:.85,r:0})}
  // 움푹 팬 자리와 밀려난 모래 둑
  const R=(.16+.16*p)*Math.min(K,1.8);fx(x,y+.02,z,'dot',{c:hx(C[2],'#5a4024',.4),s:R*1.5,l:9,m:3,x:1,a:.55,r:0});fx(x,y+.025,z,'ring',{c:C[1],s:R*1.7,e:R*2,l:9,m:4,x:1,a:.75})}
// 눈가루
function splSnow(x,y,z,dx,dz,p){const C=splCol('snow'),K=splK(x,y,z),q=Math.sqrt(p),S=K*(.55+.45*q);
  for(let i=0;i<splN(30+70*p);i++){const a=Math.random()*6.283,v=S*q;fx(x,y+.04,z,i%7?'dot':'snow',{c:pickOf(C),vx:(dx*rnd(0,2)+Math.cos(a)*rnd(.3,1.7))*v,vz:(dz*rnd(0,2)+Math.sin(a)*rnd(.3,1.7))*v,vy:rnd(1.6,6)*v,g:7*Math.sqrt(K),y:y+.015,s:(i%7?rnd(.06,.15):rnd(.22,.36))*S,l:rnd(.8,1.7)})}
  for(let i=0;i<splN(10+12*p);i++){const a=Math.random()*6.283;fx(x,y+.08,z,'smoke',{c:i%2?'#ffffff':'#dcebfa',vx:(dx*rnd(0,2)+Math.cos(a))*S*q,vz:(dz*rnd(0,2)+Math.sin(a))*S*q,vy:rnd(.4,2)*S*q,k:2.1,g:.3,s:.32*S,e:rnd(1.3,2.3)*S,l:rnd(.8,1.7),a:.62,w:rnd(-.5,.5)})}
  for(let i=0;i<splN(8);i++)fx(x,y+rnd(.1,.7)*S,z,'glint',{c:'#ffffff',d:rnd(0,.5),j:.9*S,s:rnd(.12,.28)*S,e:0,l:.7,add:.7,x:12});
  const R=(.14+.14*p)*Math.min(K,1.8);fx(x,y+.02,z,'dot',{c:'#a9c4e0',s:R*1.5,l:9,m:3,x:1,a:.6,r:0});fx(x,y+.025,z,'ring',{c:'#ffffff',s:R*1.7,e:R*2,l:9,m:4,x:1,a:.9})}
// 잔디: 잘린 풀잎과 흙. tear이면 뜯긴 잔디 조각도
function splGrass(x,y,z,dx,dz,p,k,tear){const C=splCol(k),K=splK(x,y,z),q=Math.sqrt(p),S=K*(.6+.4*q);
  for(let i=0;i<splN((k=='rough'?26:16)+34*p);i++){const a=Math.random()*6.283,v=S*q;fx(x,y+.03,z,i%5?'streak':'leaf',{c:pickOf(C),vx:(dx*rnd(.2,3.6)+Math.cos(a)*rnd(.3,1.9))*v,vz:(dz*rnd(.2,3.6)+Math.sin(a)*rnd(.3,1.9))*v,vy:rnd(1.6,5.4)*v,g:7.5*Math.sqrt(K),s:(i%5?rnd(.08,.13):rnd(.24,.36))*S,l:rnd(.5,1.15),m:i%5?1:2,x:i%5?4:0,w:rnd(-7,7),y:i%5?undefined:y+.02})}
  for(let i=0;i<splN(3+6*p);i++)fx(x,y+.05,z,'smoke',{c:hx(C[0],'#ffffff',.35),vx:dx*rnd(.2,1.4)*S*q,vz:dz*rnd(.2,1.4)*S*q,vy:rnd(.3,1)*S*q,k:2.4,s:.18*S,e:rnd(.7,1.3)*S,l:rnd(.5,1),a:.34,j:.1});
  if(tear){for(let i=0;i<splN(16+14*p);i++){const v=S*q*rnd(.5,1.2),b=rnd(-.5,.5);fx(x,y+.04,z,'dot',{c:pickOf(['#6b4a2c','#8a6238','#4f3822',C[1]]),vx:(dx*2.4-dz*b)*v,vz:(dz*2.4+dx*b)*v,vy:rnd(1.2,3.8)*v,g:9*Math.sqrt(K),y:y+.015,s:rnd(.06,.16)*S,l:rnd(.8,1.5)})}
    for(let i=0;i<3;i++)fx(x+dx*i*.07,y+.018,z+dz*i*.07,'dot',{c:'#6b4a2c',s:.13-.02*i,l:12,m:3,x:1,a:.6,r:0})}}
// 물: 왕관 물방울 → 가운데 물기둥 → 겹겹이 퍼지는 물결. 용암·구름 바다는 그에 맞게
function splWater(x,z,dx,dz,p){const C=W.H.C,y=.05,lava=C.lava,cl=C.cloud,K=splK(x,y,z,12,3.8),S=K*(.7+.5*p),G=8.5*Math.sqrt(S);
  const c=lava?['#ffb02e','#ff7a1a','#ffe27a']:cl?['#ffffff','#f2f6ff','#dfe9ff']:['#ffffff','#dff6ff','#a8e2f5'],ad=lava?.55:0;
  if(cl){for(let i=0;i<splN(46);i++){const a=Math.random()*6.283,v=rnd(.6,2.6)*S;fx(x,y,z,'smoke',{c:pickOf(c),vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(.6,3.4)*S,k:1.5,g:.8,s:.4*S,e:rnd(1.3,2.5)*S,l:rnd(1.3,2.5),a:.7,w:rnd(-.4,.4)})}for(let i=0;i<4;i++)fx(x,y+.05,z,'ring',{c:'#ffffff',d:i*.22,s:.3*S,e:(3+i)*S,l:1.7,m:4,x:1,a:.55});return}
  // 왕관
  const n=splN(44);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.05,.05),v=rnd(1.5,2.3)*S,u=rnd(3,4.4)*S;fx(x+Math.cos(a)*.12*S,y,z+Math.sin(a)*.12*S,i%2?'drop':'dot',{c:pickOf(c),vx:Math.cos(a)*v+dx*.7*S,vz:Math.sin(a)*v+dz*.7*S,vy:u*.72,g:G,s:(i%2?rnd(.12,.24):rnd(.08,.17))*S,l:rnd(.7,1.05),r:0,add:ad});if(i%2)fx(x+Math.cos(a)*.1*S,y,z+Math.sin(a)*.1*S,'streak',{c:c[1],vx:Math.cos(a)*v*.8,vz:Math.sin(a)*v*.8,vy:u*.66,g:G,s:.13*S,l:.5,m:1,x:3.4,a:.75,r:0,add:ad})}
  // 물기둥
  fxAt(.13,()=>{for(let i=0;i<splN(70);i++){const a=Math.random()*6.283,h=Math.random(),v=(1-h)*.75*S;fx(x+Math.cos(a)*.06*S,y,z+Math.sin(a)*.06*S,i%3?'dot':'drop',{c:pickOf(c),vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:(2.2+h*4.6)*S*.82,g:G,s:(i%3?rnd(.09,.2):rnd(.2,.38))*S,l:rnd(.8,1.5),r:0,add:ad})}
    for(let i=0;i<splN(8);i++)fx(x,y+.1,z,'streak',{c:c[0],vx:rnd(-.3,.3)*S,vz:rnd(-.3,.3)*S,vy:rnd(3,5.4)*S*.82,g:G,s:.22*S,l:.75,m:1,x:3.6,a:.8,r:0,add:ad});
    for(let i=0;i<splN(12);i++)fx(x,y+rnd(.1,1)*S,z,'smoke',{c:lava?'#6a4a44':'#f2fbff',vx:rnd(-1,1)*S,vz:rnd(-1,1)*S,vy:rnd(.4,1.8)*S,k:1.6,g:lava?-.4:.6,s:.3*S,e:rnd(1,1.9)*S,l:rnd(.9,1.7)*(lava?1.6:1),a:lava?.5:.4})});
  if(lava){fx(x,y+.4,z,'glow',{c:'#ff8a2a',s:5*S,e:2*S,l:.9,a:.8,add:.8});for(let i=0;i<splN(22);i++)fx(x,y+.1,z,'flame',{c:pickOf(c),j:.7*S,vy:rnd(.8,2.2)*S,s:rnd(.4,.8)*S,e:.05,l:rnd(.5,1),add:.5,d:rnd(0,.4)})}
  // 물결과 거품
  for(let i=0;i<7;i++)fx(x,y+.01*i,z,'ring',{c:i%2?c[1]:c[0],d:i*.2,s:.15*S,e:(2.4+i*.75)*S,l:1.9+i*.12,m:4,x:1,a:.9-i*.09,add:ad,r:0});
  for(let i=0;i<splN(16);i++){const a=Math.random()*6.283,r=rnd(.1,.9)*S;fx(x+Math.cos(a)*r,y+.02,z+Math.sin(a)*r,lava?'dot':'bubble',{c:c[0],vx:Math.cos(a)*.25*S,vz:Math.sin(a)*.25*S,d:rnd(.3,.9),s:rnd(.08,.2)*S,l:rnd(.9,2.2),m:3,x:1,a:.9,add:ad,r:0})}
  // 튀어 오른 물방울이 떨어지며 만드는 작은 물결
  for(let i=0;i<splN(14);i++){const a=Math.random()*6.283,r=rnd(.8,2.4)*S;fx(x+Math.cos(a)*r,y+.02,z+Math.sin(a)*r,'ring',{c:c[0],d:rnd(.6,1.4),s:.03*S,e:rnd(.35,.7)*S,l:.8,m:4,x:1,a:.7,add:ad})}}
// 칠 때
function splHit(s,b,lie){const dx=Math.sin(s.a),dz=-Math.cos(s.a),y=Math.max(0,W.H.H(b.x,b.z)),p=clamp(.5+s.v/75,.6,1.25);if(s.putt)return;
  if(lie=='bunker'||lie=='sand'){splSand(b.x,y,b.z,dx,dz,p*1.15,.95);fxAt(.05,()=>splSand(b.x+dx*.22,y,b.z+dz*.22,dx,dz,p*.7,1.1));return}
  if(lie=='rough'&&W.H.th=='desert')return splSand(b.x,y,b.z,dx,dz,p*.8,.9,'dune');if(lie=='rough'&&W.H.C.white)return splSnow(b.x,y,b.z,dx,dz,p);splGrass(b.x,y,b.z,dx,dz,lie=='tee'?p*.5:p,lie=='rough'?'rough':'fair',lie!='tee'&&s.c>1)}
// 떨어질 때
function splLand(x,y,z,dx,dz,vn,sf){const p=clamp(vn/9,.3,1.3);if(vn<1.2)return;if(sf=='bunker'||sf=='sand')return splSand(x,y,z,dx*.7,dz*.7,p*1.1,1.05);if(vn<2)return;const k=splKind(x,z);if(k=='dune')return splSand(x,y,z,dx*.7,dz*.7,p*.9,1,'dune');if(k=='snow')return splSnow(x,y,z,dx,dz,p);splGrass(x,y,z,dx*.8,dz*.8,p*.8,k=='green'?'green':k=='rough'?'rough':'fair',false);
  if(vn>4)fx(x,y+.018,z,'dot',{c:hx(splCol('fair')[1],'#2a3a14',.4),s:.16*Math.min(splK(x,y,z),2),l:8,m:3,x:1,a:.5,r:0})}
// 구를 때: 간 거리마다 튀는 것과 자국
function splRoll(o,putt){const L=Math.hypot(o.x-o.x0,o.z-o.z0);if(L<1e-4||L>6)return;const k=splKind(o.x,o.z),y=Math.max(0,W.H.H(o.x,o.z)),K=splK(o.x,y,o.z,9,3.2),dx=(o.x-o.x0)/L,dz=(o.z-o.z0)/L;if(k=='water')return;
  splTrack(o.x,y,o.z,k,K);SPL.ac+=L;const st=(putt?.5:.16)*K,C=splCol(k),v=clamp(L*60,0,12)*.2+.9;let n=0;
  while(SPL.ac>st&&n++<6){SPL.ac-=st;const u=Math.random(),x=lerp(o.x0,o.x,u),z=lerp(o.z0,o.z,u),yy=Math.max(0,W.H.H(x,z));
    if(putt){if(L>.012)fx(x,yy+.02,z,'dot',{c:'#f4fbff',vx:dx*.5+rnd(-.5,.5),vz:dz*.5+rnd(-.5,.5),vy:rnd(.3,.7),g:5,s:.035*K,l:.35,a:.8});continue}
    for(const s of[-1,1]){const sx=-dz*s,sz=dx*s,w=rnd(.4,1.1)*v*Math.sqrt(K);
      if(k=='sand'||k=='snow'||k=='dune'){for(let i=0;i<splN(3);i++)fx(x+sx*.04*K,yy+.02,z+sz*.04*K,'dot',{c:pickOf(C),vx:sx*w+dx*v*.5,vz:sz*w+dz*v*.5,vy:rnd(.5,1.6)*v*.8,g:8,y:yy+.012,s:rnd(.06,.14)*K,l:rnd(.45,1)});if(Math.random()<.5)fx(x,yy+.05,z,'smoke',{c:C[i2(2)],vx:sx*w*.4,vz:sz*w*.4,vy:.4,k:2,s:.14*K,e:.75*K,l:.8,a:.5})}
      else for(let i=0;i<(k=='rough'?3:2);i++)fx(x+sx*.03*K,yy+.02,z+sz*.03*K,i%2?'leaf':'streak',{c:pickOf(C),vx:sx*w*.8+dx*v*.7,vz:sz*w*.8+dz*v*.7,vy:rnd(.6,1.7)*v*.7,g:6.5,s:(i%2?.17:.08)*K,l:rnd(.4,.75),m:i%2?2:1,x:i%2?0:4,w:rnd(-8,8)})}
    if(k=='fair'||k=='green')if(Math.random()<.4)fx(x,yy+.03,z,'dot',{c:'#f4fbff',vy:rnd(.5,1.2),sp:.9,g:6,s:.05*K,l:.4,a:.85})}}
const i2=n=>Math.random()*n|0;
// 자국: 모래·눈은 파인 고랑과 밝은 둑, 잔디는 눌려 반짝이는 줄
function splTrack(x,y,z,k,K){const T0=SPL.tr,q=T0[T0.length-1],w=.06*Math.min(K,3);if(q&&q.k==k&&Math.hypot(q.x-x,q.z-z)<.05*K)return;if(q&&Math.hypot(q.x-x,q.z-z)>7)q.end=1;T0.push({x,y,z,k,w,t:W.t});if(T0.length>SPL.N)T0.shift()}
function splInit(){const N=SPL.N,g=new T.BufferGeometry(),ix=[];SPL.p=new T.BufferAttribute(new Float32Array(N*6),3);SPL.q=new T.BufferAttribute(new Float32Array(N*8),4);SPL.p.setUsage(T.DynamicDrawUsage);SPL.q.setUsage(T.DynamicDrawUsage);for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',SPL.p);g.setAttribute('q',SPL.q);g.setIndex(ix);
  SPL.u={dk:{value:new T.Color()},lt:{value:new T.Color()},sdk:{value:new T.Color()},slt:{value:new T.Color()}};
  SPL.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:SPL.u,vertexShader:'attribute vec4 q;varying vec4 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec4 v;uniform vec3 dk,lt,sdk,slt;void main(){float u=abs(v.x),soft=step(.5,v.z);float e=1.-smoothstep(.82,1.,u);
    float groove=1.-smoothstep(.25,.6,u),rim=smoothstep(.45,.7,u)*(1.-smoothstep(.8,1.,u));vec3 c=mix(slt,sdk,groove);c=mix(c,sdk*1.12,step(0.,v.x)*groove*.35);float a=max(groove*.72,rim*.85);
    vec3 g=mix(dk,lt,smoothstep(-.35,.35,v.x));float ga=(1.-smoothstep(.45,.95,u))*.6;
    gl_FragColor=vec4(mix(g,c,soft),mix(ga,a,soft)*v.y*e);if(gl_FragColor.a<.01)discard;
    #include <encodings_fragment>
   }`}));SPL.m.frustumCulled=false;SPL.m.visible=false;SPL.m.renderOrder=1;W.scene.add(SPL.m)}
function splTick(){const R=SPL.tr,L=9;if(!SPL.m)return;if(SPL.th!=W.H){SPL.th=W.H;R.length=0;if(W.H){const s=splCol('sand'),f=splCol('fair'),sn=W.H.C.white;SPL.u.dk.value.set(f[1]);SPL.u.lt.value.set(hx(f[0],'#ffffff',.25));SPL.sand=[s[2],s[1]];{const d=splCol('dune');SPL.dune=[d[2],d[1]]}SPL.snow=['#9fbbd8','#ffffff'];}}
  while(R.length&&W.t-R[0].t>L)R.shift();const n=R.length;SPL.m.visible=n>1;if(n<2)return;const l=R[n-1].k=='snow'||!R.some(q=>q.k=='sand')&&W.H.C.white?SPL.snow:R[n-1].k=='dune'?SPL.dune:SPL.sand;SPL.u.sdk.value.set(l[0]);SPL.u.slt.value.set(l[1]);
  const P=SPL.p.array,Q=SPL.q.array;for(let i=0;i<n;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(n-1,i+1)],p=R[i];let dx=b.x-a.x,dz=b.z-a.z;const D=Math.hypot(dx,dz)||1;dx/=D;dz/=D;const s=p.k=='sand'||p.k=='snow'||p.k=='dune',w=p.w*(s?2.1:1.25),j=i*6,k=i*8,f=Math.min(1,(L-(W.t-p.t))/2.5)*Math.min(1,i/3)*(p.end||i&&R[i-1].end?0:1);
    for(const[e,o]of[[-1,0],[1,3]]){const X=p.x-dz*w*e,Z=p.z+dx*w*e;P[j+o]=X;P[j+o+1]=Math.max(0,W.H.H(X,Z))+.016;P[j+o+2]=Z}
    Q[k]=-1;Q[k+4]=1;Q[k+1]=Q[k+5]=f;Q[k+2]=Q[k+6]=s?1:0;Q[k+3]=Q[k+7]=0}
  SPL.m.geometry.setDrawRange(0,(n-1)*6);SPL.p.needsUpdate=SPL.q.needsUpdate=true}
