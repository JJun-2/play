// 3면 그림(js/skin)의 외곽 치수로 몸을 만들고 그림을 그대로 입힘. 뼈대와 동작은 rig.js
'use strict';
const SKINS=window.SKINS=window.SKINS||{},BODY=window.BODY=window.BODY||{},skinT={},skinWait={};
// 그림은 필요할 때 script로 불러옴 (파일을 바로 열어도 동작하게)
function skinTex(n){if(skinT[n])return skinT[n];const t=skinT[n]=new T.Texture();t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.ready=false;t.cbs=[];
  const go=()=>{const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true;t.ready=true;for(const f of t.cbs.splice(0))f()};i.onerror=()=>t.cbs.length=0;i.src=SKINS[n];delete SKINS[n]};
  if(SKINS[n])go();else{const s=document.createElement('script');s.src='js/skin/'+n+'.js?v=3';s.onload=go;document.head.append(s)}return t}
const skinReady=n=>new Promise(r=>{const t=skinTex(n);t.ready?r():t.cbs.push(r)});
// 앞·뒤 그림과 옆 그림을 표면 방향에 따라 섞고, 살색은 캐릭터 피부색으로 바꿈
const skinMats={};
function skinMat(n,tone){const id=n+(tone||'');if(skinMats[id])return skinMats[id];const m=new T.MeshToonMaterial({map:skinTex(n),gradientMap:ramp,side:T.DoubleSide,color:0xffffff}),c=new T.Vector3(1,1,1);if(tone)c.set(...tone);
  m.onBeforeCompile=s=>{s.uniforms.uTone={value:c};s.vertexShader='attribute vec3 side;varying vec3 vSide,vN0,vV0;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvSide=side;vN0=normal;vV0=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;').replace('#include <skinning_vertex>','#include <skinning_vertex>\n#ifdef USE_SKINNING\nif(side.z>1.5)vV0=(inverse(bindMatrixInverse*boneMatX*bindMatrix)*vec4(vV0,1.)).xyz;\n#endif');s.fragmentShader='varying vec3 vSide,vN0,vV0;uniform vec3 uTone;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tA=texture2D(map,vUv),tB=texture2D(map,vSide.xy);float bw=vSide.z;if(bw>1.5){vec3 nn=normalize(vN0),vv=normalize(vec3(vV0.x,0.,vV0.z));float tv=abs(vv.x)/max(abs(vv.z),1e-3),a=pow(abs(nn.z)+.02,9.),b=pow((abs(nn.x)+.02)*.42,9.);bw=mix(b/(a+b+1e-12),1.,smoothstep(2.4,2.9,tv));}vec4 tC=mix(tA,tB,bw);float sk=clamp((1.-tC.a)*2.,0.,1.);diffuseColor.rgb*=tC.rgb*mix(vec3(1.),uTone,sk);')};
  m.customProgramCacheKey=()=>'skin';return skinMats[id]=m}
// 머리: 5방향 그림(반대쪽은 좌우를 뒤집음) 가운데 보는 각도에 가장 가까운 것을 골라 비추고, 그림의 빈 곳은 잘라 냄
// 머리 그림이 고른 방향으로 살짝 돌아가는 만큼 q도 돌림
const snV=new T.Vector3(),snM=new T.Matrix4(),snA=new T.Matrix4(),snB=new T.Matrix4();
function snapHead(q,head,cam,ax){snV.setFromMatrixPosition(cam.matrixWorld);head.worldToLocal(snV);const hf=Math.atan2(-snV.x,snV.z-ax)/.785398+8,fr=hf-Math.floor(hf),tt=fr<.5?fr*.12:1-(1-fr)*.12,ra=(tt-fr)*.785398;q.updateWorldMatrix(true,false);snM.makeTranslation(0,0,ax).multiply(snA.makeRotationY(ra)).multiply(snB.makeTranslation(0,0,-ax));snA.copy(head.matrixWorld).invert().multiply(q.matrixWorld);q.matrixWorld.copy(head.matrixWorld).multiply(snM).multiply(snA)}
function headMat(n,long,ax){const m=new T.MeshToonMaterial({map:skinTex(n+'H'),gradientMap:ramp,side:T.DoubleSide}),ch=m.userData.ch={value:new T.Matrix4()},clip=m.userData.clip={value:9};
  m.onBeforeCompile=s=>{s.uniforms.uClip=clip;{const h=BODY[n].h5;s.uniforms.uTp={value:new T.Vector2(headGeo[n]?headGeo[n].top:.2,22/h.H)}}s.uniforms.uCh=ch;s.uniforms.uAx={value:ax};s.vertexShader='varying float vY;attribute vec4 h0,h1,h2,h3;attribute float hw;attribute vec4 e0,e1;uniform mat4 uCh;uniform float uAx;uniform vec2 uTp;varying vec2 vA,vB,vC,vD;varying float vW,vF;\nfloat hE(float i){i=mod(i,8.);return i<3.5?(i<.5?e0.x:i<1.5?e0.y:i<2.5?e0.z:e0.w):(i<4.5?e1.x:i<5.5?e1.y:i<6.5?e1.z:e1.w);}\nvec2 hUv(float i){i=mod(i,8.);return i<.5?h0.xy:i<1.5?h0.zw:i<2.5?h1.xy:i<3.5?h1.zw:i<4.5?h2.xy:i<5.5?h2.zw:i<6.5?h3.xy:h3.zw;}\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvec3 cv=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;float hf=atan(-cv.x,cv.z-uAx)/.785398+8.;float fr=fract(hf),k0=floor(hf);vW=smoothstep(.499,.501,fr);float tt=mix(fr*.12,1.-(1.-fr)*.12,vW),ra=(tt-fr)*.785398;vA=hUv(k0);vB=hUv(k0+1.);vA.x-=hE(k0)*smoothstep(.2,.4,tt);vB.x-=hE(k0+1.)*smoothstep(.2,.4,1.-tt);vC=hUv(k0+4.);vD=hUv(k0+5.);vC.x-=hE(k0+4.);vD.x-=hE(k0+5.);{float el=clamp((cv.y-uTp.x)/length(vec2(cv.x,cv.z-uAx))*2.2,0.,1.),s_=uTp.y*el*smoothstep(uTp.x-.09,uTp.x-.01,position.y);vA.y-=s_;vB.y-=s_;vC.y-=s_*1.6;vD.y-=s_*1.6;}vF=dot(normal.xz,normalize(vec2(cv.x,cv.z-uAx)));vec3 hp=position;{float c_=cos(ra),s_=sin(ra),z_=hp.z-uAx;hp=vec3(hp.x*c_+z_*s_,hp.y,-hp.x*s_+z_*c_+uAx);}').replace('#include <project_vertex>','#include <project_vertex>\nif(hw>0.){vec4 b_=projectionMatrix*(mvPosition+vec4(0.,0.,.17*smoothstep(0.,.12,hw),0.));gl_Position.z=b_.z/b_.w*gl_Position.w;}').replace('#include <begin_vertex>','vY=position.y;vec3 transformed=mix(hp,(uCh*vec4(hp,1.)).xyz,hw);');
    s.fragmentShader='uniform float uClip;varying float vY;varying vec2 vA,vB,vC,vD;varying float vW,vF;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 hc=mix(texture2D(map,vF<0.?vC:vA),texture2D(map,vF<0.?vD:vB),vW);if(hc.a<.5||vY>uClip)discard;diffuseColor.rgb*=hc.rgb;')};
  m.customProgramCacheKey=()=>'head5';return m}
// 다섯 방향에서 본 폭을 모두 만족하는 단면을 줄마다 만들어 쌓음
const HN=44;
function buildHead5(k){if(headGeo[k])return headGeo[k];const d=BODY[k],h=d.h5,D=dims(d),{U,y,z}=D,J=joints(d),Z0=z(h.z0)-J.neck[2],P=[],I=[],A=[[],[],[],[]],Ed=[[],[]],Wt=[],tw=h.W.reduce((a,b)=>a+b),off=h.W.map((w,i)=>h.W.slice(0,i).reduce((a,b)=>a+b,0)),cs=[0,1,2,3,4].map(v=>[Math.cos(v*PI/4),Math.sin(v*PI/4)]);
  const V8=[0,1,2,3,4,5,6,7].map(q=>{const m=q>4?-1:1,v=q>4?8-q:q;return[v,cs[v][0]*m,cs[v][1]]});
  const ring=j=>{const pl=[];for(const[v,c,s]of V8){const[l,r]=h.ex[v][j];pl.push([c,s,r],[-c,-s,-l])}const e0=h.ex[0][j],e2=h.ex[2][j],ox=(e0[0]+e0[1])/2,oz=(e2[0]+e2[1])/2,R=[];for(let i=0;i<HN;i++){const a=i/HN*2*PI,dx=Math.cos(a),dz=Math.sin(a);let r=1e9;for(const[c,s,t]of pl){const q=c*dx+s*dz;if(q>1e-3)r=Math.min(r,(t-ox*c-oz*s)/q)}R.push(Math.max(2,r))}
    return R.map((_,i)=>{const r=(R[i]*2+R[(i+1)%HN]+R[(i+HN-1)%HN])/4,a=i/HN*2*PI;return[ox+r*Math.cos(a),oz+r*Math.sin(a)]})};
  const put=(L,Y,ty,j,w)=>{const uv=V8.map(([v,c,s])=>{let lo=1e9,hi=-1e9;const S=L.map(p=>{const t=p[0]*c+p[1]*s;lo=Math.min(lo,t);hi=Math.max(hi,t);return t}),[l,r]=h.ex[v][j];return S.map(t=>{const f=(t-lo)/Math.max(1e-4,hi-lo)*2-1;return[(off[v]+h.ax[v]+2*lerp(l,r,(t-lo)/Math.max(1e-4,hi-lo)))/tw,1-(ty-h.y0)*2/h.H,Math.sign(f)*Math.pow(Math.abs(f),5)*Math.min(15,(r-l)*.4)/tw]})});
    for(let i=0;i<=HN;i++){const p=L[i%HN];P.push(p[0]*U,y(Y)-J.neck[1],p[1]*U+Z0);Wt.push(w);for(let q=0;q<8;q++){const t=uv[q][i%HN];A[q>>1].push(t[0],t[1]);Ed[q>>2].push(t[2])}}};
  const n=h.long?h.ys.filter(v=>v<=h.chin+5.5).length:h.ys.length,shr=(L,f,dz=0)=>{const cx=L.reduce((a,p)=>a+p[0],0)/HN,cz=L.reduce((a,p)=>a+p[1],0)/HN;return L.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f+dz])};let rows=0;
  put(shr(ring(0),.3),h.ys[0]-.8,h.ys[0]+.5,0,0);rows++;for(let j=0;j<n;j++){put(ring(j),h.ys[j],h.ys[j],j,0);rows++}
  const cut={y:h.ys[n-1],s:cs.map(([c,s],v)=>{const t=ring(n-1).map(p=>p[0]*c+p[1]*s);return new T.Vector4(Math.min(...t),Math.max(...t),h.ex[v][n-1][0],h.ex[v][n-1][1])})};
  if(!h.long){const L=ring(n-1);for(const[f,dy]of[[.90,.6],[.62,-3],[.1,-5]]){put(shr(L,f,-dy*.5),h.ys[n-1]+dy,h.long?Math.min(h.chin-9,h.ys[n-1]-2):h.ys[n-1]-2,n-1,0);rows++}}
  for(let j=0;j<rows-1;j++)for(let i=0;i<HN;i++){const a=j*(HN+1)+i,b=a+1,c=a+HN+1,e=c+1;I.push(a,b,c,b,e,c)}
  const g=new T.BufferGeometry(),at=(m,a,s)=>g.setAttribute(m,new T.Float32BufferAttribute(a,s));at('position',P,3);at('uv',P.filter((_,i)=>i%3<2),2);A.forEach((a,i)=>at('h'+i,a,4));at('hw',Wt,1);Ed.forEach((a,i)=>at('e'+i,a,4));g.setIndex(I);g.computeVertexNormals();
  {const N=g.attributes.normal;for(let j=0;j<rows;j++){const a=j*(HN+1),b=a+HN,v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}
  // 모자·안경 자리: 묶은 머리를 뺀 머리통 크기
  const up=h.ys.map((q,j)=>j).filter(j=>h.ys[j]<h.chin),w0=j=>h.ex[4][j][1]-h.ex[4][j][0],mw=Math.max(...up.map(w0)),tj=up.find(j=>w0(j)>mw*.62),top=y(h.ys[tj]-8)-J.neck[1],bot=y(h.chin)-J.neck[1],rx=mw/2*U*.96,fz=Math.max(...up.map(j=>h.ex[2][j][1]))*U+Z0,rz=Math.max(rx*1.08,.1);
  const bj=up.reduce((a,j)=>Math.abs(y(h.ys[j])-J.neck[1]-lerp(top,bot,.36))<Math.abs(y(h.ys[a])-J.neck[1]-lerp(top,bot,.36))?j:a),frx=(h.ex[4][bj][1]-h.ex[4][bj][0])/2*U,frz=Math.min((h.ex[2][bj][1]-h.ex[2][bj][0])/2*U,frx*1.14),fit={top,brim:lerp(top,bot,.36),eye:lerp(top,bot,.585),fz:h.ex[2][up.reduce((a,j)=>{const q=Y=>Math.abs(y(h.ys[Y])-J.neck[1]-lerp(top,bot,.585));return q(j)<q(a)?j:a})][1]*U+Z0+.012,g:(top-bot)*3,rx:frx,rz:frz,oz:h.ex[2][bj][1]*U+Z0-frz};
  return headGeo[k]={g,J,fit,top,bot,cy:lerp(bot,top,.47),cz:fz-rz-.012,rx,rz,face:fz-.014,five:1,cut,long:h.long,ax:Z0}}
const cardG={};
function cardGeo(k){if(cardG[k])return cardG[k];const d=BODY[k],h=d.h5,D=dims(d),J=joints(d),hw=Math.max(...h.W.map((w,i)=>Math.max(h.ax[i],w-h.ax[i])))/2,y0=buildHead5(k).cut.y-14,y1=h.ys[h.ys.length-1]+1,P=[],U=[],N=[],W=[],I=[],n=44,C=8;for(let j=0;j<=n;j++){const Y=lerp(y0,y1,j/n);for(let c=0;c<=C;c++){const s=c/C*2-1;P.push(s*hw*D.U,D.y(Y)-J.neck[1],0);U.push(s*hw*2,1-(Y-h.y0)*2/h.H);N.push(0,0,1);W.push(sst(y0+15,y0+58,Y));if(j<n&&c<C){const a=j*(C+1)+c,b=a+C+1;I.push(a,b,a+1,a+1,b,b+1)}}}
  const g=new T.BufferGeometry(),at=(m,a,s)=>g.setAttribute(m,new T.Float32BufferAttribute(a,s));at('position',P,3);at('uv',U,2);at('normal',N,3);at('hw',W,1);g.setIndex(I);return cardG[k]=g}
function cardMat(n,ax){const h=BODY[n].h5,yq=buildHead5(n).cut.y,B0=(1-(yq-1.5-h.y0)*2/h.H).toFixed(5),B1=(1-(yq+.3-h.y0)*2/h.H).toFixed(5),tw=h.W.reduce((a,b)=>a+b);let o=0;const V=h.W.map((w,i)=>{const v=new T.Vector3((o+h.ax[i])/tw,(o+2)/tw,(o+w-2)/tw);o+=w;return v}),m=new T.MeshToonMaterial({map:skinTex(n+'H'),gradientMap:ramp,side:T.DoubleSide}),ch=m.userData.ch={value:new T.Matrix4()};
  m.onBeforeCompile=s=>{s.uniforms.uCh=ch;s.uniforms.uAx={value:ax};s.uniforms.uV={value:V};s.uniforms.uS={value:buildHead5(n).cut.s};s.vertexShader='attribute float hw;uniform mat4 uCh;uniform float uAx;uniform vec3 uV[5];uniform vec4 uS[5];varying vec4 vA,vB;varying float vW;\nvec4 cU(float i,float x,float ra){i=mod(i,8.);float g=1.;if(i>4.5){i=8.-i;g=-1.;}vec3 v=i<.5?uV[0]:i<1.5?uV[1]:i<2.5?uV[2]:i<3.5?uV[3]:uV[4];vec4 q=i<.5?uS[0]:i<1.5?uS[1]:i<2.5?uS[2]:i<3.5?uS[3]:uS[4];float t=x*.5;{float md=g*(q.x+q.y)*.5,hf_=(q.y-q.x)*.5,nn=clamp((t-md)/hf_,-1.,1.);t+=(1.-hw)*hf_*(sin(asin(nn)+ra)-nn)*step(abs(nn),.999);}t*=g;t=mix(q.z+(t-q.x)/(q.y-q.x)*(q.w-q.z),t,hw);return vec4(v.x+t*2./'+tw.toFixed(1)+',v.y,v.z,0.);}\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvec3 cv=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;float ph=atan(-cv.x,cv.z-uAx),hf=ph/.785398+8.;float fr=fract(hf);vA=cU(floor(hf),uv.x,-.3*fr*.88*.785398);vB=cU(floor(hf)+1.,uv.x,.3*(1.-fr)*.88*.785398);vA.w=vB.w=uv.y;vW=smoothstep(.499,.501,fract(hf));vec3 hp=vec3(cos(ph)*position.x,position.y,uAx+sin(ph)*position.x);').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(-sin(ph)*.7+.2,.35,cos(ph)*.7+.2);').replace('#include <begin_vertex>','vec3 transformed=mix(hp,(uCh*vec4(hp,1.)).xyz,hw);').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 b_=projectionMatrix*(mvPosition+vec4(0.,0.,.18*(1.-smoothstep('+B1+','+B0+',uv.y)),0.));gl_Position.z=b_.z/b_.w*gl_Position.w;}');
    s.fragmentShader='varying vec4 vA,vB;varying float vW;\nvec4 cS(vec4 v){vec4 c=texture2D(map,v.xw);if(v.x<v.y||v.x>v.z)c.a=0.;return c;}\n'.replace('texture2D(map','texture2D(cM')+s.fragmentShader.replace('#include <map_fragment>','vec4 hc=mix(cS(vA),cS(vB),vW);if(hc.a<.5)discard;diffuseColor.rgb*=hc.rgb;');s.fragmentShader='uniform sampler2D cM;\n'+s.fragmentShader;s.uniforms.cM={value:m.map}};
  m.customProgramCacheKey=()=>'card'+n;return m}
const line2=new T.MeshBasicMaterial({color:0x4a3730,side:T.BackSide});line2.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0042;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;')};
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 치수(px) → 게임 좌표. 앞 그림 x, 옆 그림 z, 높이 y
function dims(d){const U=d.U,F=d.H+4,o={U,y:p=>(F-p)*U,x:p=>(p-d.cx)*U,z:p=>(p-d.cz)*U,tw:d.W[0]+d.W[1]+d.W[2],th:d.H+8,o1:d.W[0],o2:d.W[0]+d.W[1]};
  o.uF=(x,y)=>[(x/U+d.cx)/o.tw,1-(F-y/U)/o.th];o.uB=(x,y)=>[(o.o2+d.cb-x/U)/o.tw,1-(F-y/U)/o.th];o.uS=(z,y)=>[(o.o1+d.cz+z/U)/o.tw,1-(F-y/U)/o.th];return o}
// 가로 단면을 쌓아 만드는 관. sec: {c,a,b,U,V}: 중심, 반폭(ax 방향), 반두께
class Skin{constructor(){this.p=[];this.u=[];this.s=[];this.si=[];this.sw=[];this.i=[]}
  add(p,u,s,w){this.p.push(p.x,p.y,p.z);this.u.push(...u);this.s.push(...s);w=w.filter(q=>q[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);let t=w.reduce((a,q)=>a+q[1],0)||1;while(w.length<4)w.push([0,0]);for(const q of w){this.si.push(q[0]);this.sw.push(q[1]/t)}return this.p.length/3-1}
  // rows: 단면 목록, uv(row,sn,ang,front,pt) → [uvA, side], wt(pt,row) → 가중치. 앞 반쪽과 뒤 반쪽을 따로 만들어 경계에서 그림을 바꿈
  tube(rows,N,uv,wt,pw=2,flip=false){for(const f of[1,-1]){const id=[];for(const r of rows){const L=[];for(let k=0;k<=N;k++){const t=-PI/2+PI*k/N,sn=Math.sin(t),cs=Math.max(0,Math.cos(t)),X=Math.sign(sn)*Math.pow(Math.abs(sn),2/pw),Z=Math.pow(cs,2/pw)*f,p=r.c.clone().addScaledVector(r.ax,X*r.a).addScaledVector(r.az,Z*(f>0?r.b:(r.b2||r.b)));const[a,b]=uv(r,X,t/(PI/2),f,p);L.push(this.add(p,a,b,wt(p,r)))}id.push(L)}
      for(let j=0;j<rows.length-1;j++)for(let k=0;k<N;k++){const a=id[j][k],b=id[j][k+1],c=id[j+1][k],d=id[j+1][k+1];if((f>0)!=flip)this.i.push(a,c,b,b,c,d);else this.i.push(a,b,c,b,d,c)}}return this}
  geo(){const g=new T.BufferGeometry(),A=(n,a,s,C=Float32Array)=>g.setAttribute(n,new T.BufferAttribute(new C(a),s));A('position',this.p,3);A('uv',this.u,2);A('side',this.s,3);A('skinIndex',this.si,4,Uint16Array);A('skinWeight',this.sw,4);g.setIndex(this.i);g.computeVertexNormals();
    // 앞뒤 경계의 겹친 점은 법선을 합쳐 이음매를 없앰
    const n=g.attributes.normal,m=new Map(),key=i=>Math.round(this.p[i*3]*4e3)+','+Math.round(this.p[i*3+1]*4e3)+','+Math.round(this.p[i*3+2]*4e3);for(let i=0;i<n.count;i++){const k=key(i),v=m.get(k)||m.set(k,new T.Vector3()).get(k);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}
    for(let i=0;i<n.count;i++){const v=m.get(key(i)),l=v.length()||1;n.setXYZ(i,v.x/l,v.y/l,v.z/l)}g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.2);return g}}
const X1=()=>new T.Vector3(1,0,0),Z1=()=>new T.Vector3(0,0,1),none3=[0,0,0];
// 그림을 바로 비추면 옆이 늘어나므로 각도와 섞어 옆까지 고르게 펼침
const seam=(D,f,x,y,a)=>[...(f>0?D.uB:D.uF)(x,y),.5*sst(.62,1,Math.abs(a))];
const spread=(X,a)=>(X*.62+a*.38);
const bodyGeo={},headGeo={};
function joints(d){const D=dims(d),{U,y,x,z}=D,H=d.H*U,J={},ar=d.arm[1].map((q,i)=>{const r=d.arm[0][i];return[(x(q[0])-x(r[0]))/2,(y(q[1])+y(r[1]))/2,(q[2]+r[2])/2*U]}),tz=d.torso[Math.min(d.torso.length-1,8)],sz=(z(tz[3])+z(tz[4]))/2-.005;
  const at=t=>{const f=t*(ar.length-1),i=Math.min(ar.length-2,f|0),u=f-i;return ar[i].map((v,k)=>lerp(v,ar[i+1][k],u))};const S=at(0),E=at(.52),W=at(.94);
  J.sh=[S[0],S[1],sz];J.el=[E[0],E[1],sz-.008];J.wr=[W[0],W[1],sz+.012];J.chin=y(d.chin);J.neck=[0,J.chin-.045,sz+.012];J.pelvis=[0,H*.525,0];J.spine=[0,H*.60,0];J.chest=[0,H*.685,sz*.6];
  const L=d.leg[1],l0=L[0],l1=L[L.length-1],lx=(r)=>(x(r[1])+x(r[2]))/2,m=(r,s)=>{const q=d.leg[0].reduce((a,b)=>Math.abs(b[0]-r[0])<Math.abs(a[0]-r[0])?b:a);return(lx(r)-lx(q))/2};
  const foot=m(l1),hx=Math.min(.105,Math.max(.075,m(l0)*.98)),lz=r=>(z(r[3])+z(r[4]))/2;J.hip=[hx,H*.505,0];J.ank=[foot,.085,lz(l1)*.7-.005];const kr=L.reduce((a,b)=>Math.abs(b[0]-(d.H*.735))<Math.abs(a[0]-d.H*.735)?b:a);J.knee=[d.skirt&&kr[0]>d.H*.8?lerp(hx,foot,.5):m(kr),H*.275,.012];J.sz=sz;J.H=H;J.arR=ar;return J}
// 옷깃이 시작하는 줄(ct) 위는 그림이 아니라 억지로 채운 띠이므로 잘라 냄
function trimTop(d){const T=d.torso,i=Math.max(1,T.findIndex(r=>r[0]>d.ct)),a=T[i-1],b=T[i],u=clamp((d.ct-a[0])/(b[0]-a[0]),0,1);const o=a.map((v,k)=>lerp(v,b[k],u));o[4]=Math.min(o[4],T[i+1][4]+1);return[o,...T.slice(i)]}
function buildBody(n){if(bodyGeo[n])return bodyGeo[n];const d=BODY[n],D=dims(d),{U,x,y,z}=D,J=joints(d),S=new Skin(),I=BI,V=(a,b,c)=>new T.Vector3(a,b,c),H=J.H;
  // 몸통과 치마
  const hipY=J.hip[1],hemY=y(d.torso[d.torso.length-1][0]),T0=trimTop(d),rows=T0.map(r=>({r,y:y(r[0]),c:V((x(r[1])+x(r[2]))/2,y(r[0]),(z(r[3])+z(r[4]))/2),a:(r[2]-r[1])/2*U,b:(r[4]-r[3])/2*U*.97,ux:(x(r[5])+x(r[6]))/2,ua:(r[6]-r[5])/2*U,ax:X1(),az:Z1()}));
  const wT=p=>{const Y=p.y;if(Y>J.chest[1]){const s=sst(J.sh[0]*.62,J.sh[0]*1.12,Math.abs(p.x))*sst(J.sh[1]-.16,J.sh[1]-.02,Y)*.5,k=sst(J.neck[1]-.02,J.neck[1]+.05,Y)*.45;return[[I.chest,1-s-k],[p.x>0?I.armL:I.armR,s],[I.neck,k]]}
    if(Y>J.spine[1]){const k=sst(J.spine[1],J.chest[1],Y);return[[I.spine,1-k],[I.chest,k]]}if(Y>J.pelvis[1]){const k=sst(J.pelvis[1],J.spine[1],Y);return[[I.pelvis,1-k],[I.spine,k]]}
    // 골반 아래: 두 허벅지를 따라감. 긴 치마는 정강이도 조금
    const f=d.skirt?sst(hipY+.05,hipY-.16,Y)*.8:sst(hipY+.07,hipY-.10,Y)*.85,q=sst(-.075,.075,p.x),sh=d.skirt?sst(J.knee[1]+.1,J.knee[1]-.25,Y)*.62:0;return[[I.pelvis,1-f],[I.thighL,f*q*(1-sh)],[I.thighR,f*(1-q)*(1-sh)],[I.shinL,f*q*sh],[I.shinR,f*(1-q)*sh]]};
  const inset=4.5*U,uvT=(r,X,a,f,p)=>{const q=r.ux+spread(X,a)*Math.max(.01,r.ua*(d.skirt&&p.y<J.pelvis[1]?.90:1)-inset);return[(f>0?D.uF:D.uB)(q,p.y),seam(D,f,q,p.y,a)]};
  // 맨 위와 맨 아래 구멍은 안쪽으로 오므려 막음
  const top=rows[0],cap={...top,c:top.c.clone().add(V(0,.005,0)),a:top.a*.80,b:top.b*.82},cap2={...top,c:top.c.clone().add(V(0,-.012,0)),a:top.a*.4,b:top.b*.4};S.tube([cap2,cap,...rows],14,(r,X,a,f,p)=>uvT(r==cap||r==cap2?top:r,X,a,f,{y:Math.min(p.y,top.y)}),wT,2.5);
  if(d.skirt){const l=rows[rows.length-1],inn=[{...l,a:l.a*.985,b:l.b*.985},{...l,c:l.c.clone().add(V(0,.12,0)),a:l.a*.8,b:l.b*.8}];S.tube(inn,14,(r,X,a,f)=>[(f>0?D.uF:D.uB)(l.ux+spread(X,a)*(l.ua-inset)*.9,l.y+.012),none3],wT,2.5,true)}
  // 팔: 그림 속 비스듬한 방향 그대로
  for(const s of[-1,1]){const A=d.arm[s<0?0:1],P=A.map(q=>V(x(q[0]),y(q[1]),0)),a0=P[0],a1=P[P.length-1],dir=a1.clone().sub(a0).normalize(),out=V(-dir.y*1,dir.x,0).multiplyScalar(1);if(out.x<0)out.multiplyScalar(-1);
    const K=s<0?['armR','foreR','handR']:['armL','foreL','handL'],end=.95,row=P.map((c,i)=>{const t=i/(P.length-1);return{t,c:c.clone().setZ(lerp(J.sz,J.sz+(t>.52?.012*(t-.52)/.48:-.008*t/.52),1)),a:A[i][2]*U*.97,ax:out,az:Z1(),r0:c}}).filter(r=>r.t<=end+.001);for(const r of row)r.b=r.a*(r.t<.3?1.02:.95);
    const f=row[0],caps=[1.35,1.05,.72,.36].map(h=>({...f,c:f.c.clone().addScaledVector(dir,-f.a*Math.sin(h)),a:f.a*Math.cos(h),b:f.b*Math.cos(h),cap:1})),l=row[row.length-1],e={...l,c:l.c.clone().addScaledVector(dir,-.004),a:l.a*.5,b:l.b*.5,cap:2};
    S.tube([...caps,...row,e],9,(r,X,a,fr)=>{const q=(r.cap==2?l:r.cap?f:r).c.clone().addScaledVector(out,spread(X,a)*Math.max(.004,r.a-inset*1.35));return[(fr>0?D.uF:D.uB)(q.x,q.y),seam(D,fr,q.x,q.y,a)]},(p,r)=>{const t=r.cap==1?0:r.t,k=sst(.46,.58,t),c=r.cap==1?.24:(1-sst(0,.17,t))*.24;return[[I.chest,c],[I[K[0]],(1-k)*(1-c)],[I[K[1]],k]]},2)}
  // 다리
  for(const s of[-1,1]){const L=d.leg[s<0?0:1],K=s<0?['thighR','shinR','footR']:['thighL','shinL','footL'],R=L.map(r=>({y:y(r[0]),c:V((x(r[1])+x(r[2]))/2,y(r[0]),(z(r[3])+z(r[4]))/2),a:(r[2]-r[1])/2*U*.99,b:(r[4]-r[3])/2*U*.94,ax:X1(),az:Z1()})),f=R[0],up=[];
    for(const h of[hipY+.02,(hipY+.02+f.y)/2])if(h>f.y+.02){const k=(h-f.y)/(hipY+.02-f.y);up.push({y:h,uy:f.y-.008,c:V(lerp(f.c.x,s*J.hip[0],k),h,lerp(f.c.z,0,k)),a:f.a*(d.skirt?lerp(.97,.72,k):.96),b:f.b*(d.skirt?lerp(.97,.72,k):.92),ax:X1(),az:Z1()})}
    const l=R[R.length-1],e={...l,c:l.c.clone().add(V(0,-.02,0)),a:l.a*.6,b:l.b*.6,uy:l.y};
    S.tube([...up,...R,e],10,(r,X,a,fr,p)=>{const q=(up.includes(r)?f.c.x:r.c.x)+spread(X,a)*Math.max(.01,r.a-inset);return[(fr>0?D.uF:D.uB)(q,r.uy||r.y),seam(D,fr,q,r.uy||r.y,a)]},p=>{const k=sst(J.knee[1]+.07,J.knee[1]-.07,p.y),h=sst(hipY-.09,hipY+.06,p.y)*.55,a=sst(.13,.07,p.y);return[[I.pelvis,h],[I[K[0]],(1-k)*(1-h)],[I[K[1]],k*(1-a)],[I[K[2]],k*a]]},2.15);
    // 신발: 옆모습을 앞뒤로 훑어 만듦
    const sh=d.shoe,n=sh.length,fw=d.foot[s<0?0:1],cxF=J.ank[0]*s,W=Math.min(.060,(fw[1]-fw[0])/2*U*.82),z0=z(sh[0][0]),z1=z(sh[n-1][0]),tp=q=>Math.min(y(q[1]),.135),Rr=sh.map((q,i)=>{const t=i/(n-1),w=W*(t<.12?.62+t*2.4:t<.62?.9+.1*Math.sin((t-.12)/.5*PI/2)-.10*Math.sin(clamp((t-.12)/.4,0,1)*PI):1-.55*Math.pow((t-.62)/.38,2.2)),a=y(q[2]),b=tp(q);return{q,z:z(q[0]),c:V(cxF+s*.006*t,(a+b)/2,z(q[0])),a:w,b:Math.max(.008,(b-a)/2),ax:X1(),az:V(0,1,0),lo:a,hi:b}});
    const e0={...Rr[0],c:Rr[0].c.clone().add(V(0,0,-.006)),a:Rr[0].a*.5,b:Rr[0].b*.6},e1={...Rr[n-1],c:Rr[n-1].c.clone().add(V(0,0,.008)),a:Rr[n-1].a*.5,b:Rr[n-1].b*.55};
    S.tube([e0,...Rr,e1],8,(r,X,a,fr,p)=>[D.uS(clamp(p.z,z0+.01,z1-.012),clamp(p.y,r.lo+.006,r.hi-.012)),none3],p=>[[I[K[2]],1]],2.9,true)}
  return bodyGeo[n]={g:S.geo(),J}}
function buildHead(k){if(headGeo[k])return headGeo[k];const d=BODY[k],D=dims(d),{U,x,y,z}=D,J=joints(d),S=new Skin(),V=(a,b,c)=>new T.Vector3(a,b-J.neck[1],c-J.neck[2]),R=d.head.map(h=>({y:y(h[0]),c:V((x(h[1])+x(h[2]))/2,y(h[0]),(z(h[3])+z(h[7]))/2),a:(h[2]-h[1])/2*U,b:(h[7]-h[3])/2*U,nb:(h[4]-h[7])*U,ax:X1(),az:Z1()})),nT=8,Rt=R[nT],l=R[R.length-1],ins=5*U;for(let i=0;i<nT;i++){const k=(i+.7)/(nT+.7),q=Math.sqrt(1-(1-k)*(1-k));R[i].a=Rt.a*q*.985;R[i].b=Rt.b*q*.985;R[i].nb=0;R[i].c.x=Rt.c.x;R[i].c.z=Rt.c.z}const f=R[0];
  const cap=[{...f,c:f.c.clone().add(new T.Vector3(0,.004,0)),a:f.a*.5,b:f.b*.5}],bot=[[-.009,-.002,.95],[-.017,-.007,.80],[-.021,-.02,.42]].map(([dy,dz,q])=>({...l,c:l.c.clone().add(new T.Vector3(0,dy,dz)),a:l.a*q,b:l.b*q}));
  const ny=J.neck[1],nz=J.neck[2];S.tube([...cap,...R,...bot],24,(r,X,a,fr,p)=>{const Y=clamp(p.y+ny,l.y-.012,f.y-.012),q=r.c.x+X*Math.max(.006,r.a-ins);const zc=r.c.z+nz,zz=zc+(p.z+nz-zc)*Math.max(0,1-ins/r.b);if(fr>0&&r.nb){const g=Math.exp(-Math.pow(X*r.a/.026,2))*r.nb;p.z+=g;return[(fr>0?D.uF:D.uB)(q,Y),[...D.uS(zz+g,Y),2]]}return[(fr>0?D.uF:D.uB)(q,Y),[...D.uS(zz,Y),2]]},()=>[[0,1]],2.15);
  const g=S.geo(),top=f.y-ny,mid=R[Math.round(R.length*.45)];return headGeo[k]={g,J,top,bot:l.y-ny,cy:lerp(l.y-ny,top,.47),cz:mid.c.z,rx:mid.a,rz:mid.b,face:l.c.z+l.b}}
// 손: 클럽을 쥔 모양과 편 모양
const handGeo={};
function handParts(col,s,open){const P=[],F=(p,r)=>P.push([strand2(p,r),col]);P.push([G.sph(.034,14,10),col,[0,-.032,.002],[.62,1.12,1.02]]);
  if(open){for(let i=0;i<4;i++){const q=(i-1.5)*.0165;F([[0,-.05,q],[s*.003,-.082,q*1.15],[s*.008,-.112+Math.abs(i-1.4)*.006,q*1.2]],.0088)}F([[0,-.02,.022],[-s*.008,-.042,.043],[-s*.012,-.066,.05]],.0098)}
  else{for(let i=0;i<4;i++){const q=(i-1.5)*.0165;F([[s*.008,-.052,q],[s*.004,-.074,q],[-s*.018,-.079,q],[-s*.034,-.064,q],[-s*.03,-.05,q]],.0092)}F([[0,-.022,.024],[-s*.018,-.04,.034],[-s*.034,-.058,.024]],.0102)}return P}
const strand2=(p,r)=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),t=new T.TubeGeometry(c,8,r,7,false),e=c.getPoint(1),b=new T.SphereGeometry(r,7,6);b.translate(e.x,e.y,e.z);const A=t.toNonIndexed(),B=b.toNonIndexed(),g=new T.BufferGeometry();for(const n of['position','normal']){const a=A.attributes[n].array,q=B.attributes[n].array,o=new Float32Array(a.length+q.length);o.set(a);o.set(q,a.length);g.setAttribute(n,new T.BufferAttribute(o,3))}return g};
const toneOf=(c,ref)=>{const a=new T.Color(c),b=new T.Color(ref);return[a.r/b.r,a.g/b.g,a.b/b.b].map(v=>clamp(v,.3,1.4))};
const SKW=k=>({musoe:'shoulder',gangto:'shoulder',kai:'side',raon:'side'}[k]||'rest');

// 턱이 옷깃에 너무 붙은 캐릭터는 머리를 조금 올림
const LIFT={sera:.022};
// 캐릭터: +z를 바라보고, +x가 공을 보내는 방향. 키 약 1.86
function makeChar(eq){
  const e={...EQ0,...eq},k=has(CHARS,e.char)&&BODY[e.char]?e.char:'haneul',m=!!CHARS[k].man,ok=has(OUTFITS,e.outfit)?e.outfit:'basic',set=has(CLUBSETS,e.club)?e.club:'wood',on=ok+(m?'_m':'_f'),bn=ok!='basic'&&BODY[on]?on:k,c=CHARS[k];
  const{g:bg,J}=buildBody(bn),hd=BODY[k].h5?buildHead5(k):buildHead(k),g=new T.Group(),club=new T.Group(),rig=makeRig(J,club);g.add(rig.root);const{B}=rig,tone=bn!=k&&BODY[bn].skin?toneOf(BODY[k].skin||c.skin,BODY[bn].skin):null;
  const body=new T.SkinnedMesh(bg,skinMat(bn,tone)),ln=new T.SkinnedMesh(bg,line2);for(const q of[body,ln]){q.frustumCulled=false;rig.root.add(q);q.bind(rig.skel,new T.Matrix4())}body.castShadow=true;
  // 머리와 목은 머리뼈에
  const head=new T.Group(),neckG=new T.Group();B.neck.add(head,neckG);head.position.y=LIFT[k]||0;const hm=new T.Mesh(hd.g,hd.five?headMat(k,hd.long,hd.ax):skinMat(k));hm.castShadow=true;if(!hd.five)hm.add(new T.Mesh(hd.g,line2));head.add(hm);
  // 긴 머리: 턱 아래는 보는 쪽을 향하는 판에 같은 방향의 그림을 비춤. 아래로 갈수록 고개가 아니라 등을 따라감
  if(hd.long){const m0=new T.Matrix4().makeTranslation(J.neck[0]-J.chest[0],J.neck[1]-J.chest[1],J.neck[2]-J.chest[2]),hc=new T.Mesh(cardGeo(k),cardMat(k,hd.ax)),ch=hc.material.userData.ch;hc.frustumCulled=false;hc.onBeforeRender=()=>{ch.value.copy(hc.matrixWorld).invert().multiply(B.chest.matrixWorld).multiply(m0)};head.add(hc)}
  const col=BODY[k].skin||c.skin,nr=m?.054:.044;
  // 목: 옷깃 안쪽에서 머리 속까지 이어지는 살색 기둥. 앞면은 몸 그림의 목과 같은 자리에서 이어짐
  {const D=dims(BODY[bn]),r=trimTop(BODY[bn])[0],hx=(m?.0285:.0225)*BODY[bn].H*D.U,hz=hx*.94,zf=D.z(r[4])-J.neck[2]-.003,yt=D.y(r[0])-J.neck[1],yc=J.chin-J.neck[1]+(LIFT[k]||0),nc=new T.Color(BODY[bn].skin),fc=new T.Color(BODY[bn].nk),fr=[fc.r/nc.r,fc.g/nc.g,fc.b/nc.b];if(tone)nc.setRGB(nc.r*tone[0],nc.g*tone[1],nc.b*tone[2]);
    // 아래는 옷깃 안 살색 그대로, 턱 밑으로 갈수록 천천히 그늘짐. 가운데가 살짝 가늘고 위로는 머리 속까지
    const N=28,M2=12,P=[],C=[],I=[];for(let j=0;j<=M2;j++){const u=j/M2,Y=lerp(yt-.045,yc+.010,u),v=clamp((Y-yt)/Math.max(.01,yc-yt),-1,1.6),q=(v<0?1+.10*v*v:1-.05*Math.sin(Math.min(1,v)*PI))*(v>1?1-.25*(v-1):1),sh=lerp(1,.90,sst(.1,1,v)),zz=zf-hz-.010*Math.max(0,v)-(v<0?.016*v*v:0);
      for(let i=0;i<=N;i++){const w=i/N*2*PI;P.push(Math.sin(w)*hx*q,Y,zz+Math.cos(w)*hz*q);{const f=sst(-.2,.55,Math.cos(w));C.push(...fr.map(v=>lerp(.95,v*sh,f)))};if(j<M2&&i<N){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}}}
    const G5=new T.BufferGeometry();G5.setAttribute('position',new T.Float32BufferAttribute(P,3));G5.setAttribute('color',new T.Float32BufferAttribute(C,3));G5.setIndex(I);G5.computeVertexNormals();const nm=new T.Mesh(G5,new T.MeshToonMaterial({color:nc,vertexColors:true,gradientMap:ramp,side:T.DoubleSide}));nm.add(new T.Mesh(G5,line2));neckG.add(nm)}
  // 안경과 모자: 얼굴 그림이 방향을 바꾸는 만큼 같이 돌려 눈·이마에 붙어 있게 함
  {const ex=headExtra(e),F=hd.fit,put=(L,p,s)=>{if(!L.length)return;const o=mesh(L);o.position.set(...p);o.scale.set(...s);o.traverse(q=>{if(q.isMesh){q.frustumCulled=false;q.onBeforeRender=(_,__,cam)=>snapHead(q,head,cam,hd.ax)}});head.add(o)};
    put(ex.glass,[0,F.eye-.008*F.g,F.fz-.158*F.g],[F.g,F.g,F.g]);
    if(ex.hat.length){const sx=F.rx*1.05/.172,sz=F.rz*1.05/.172,sy=(F.top-F.brim)*1.12/.165,crown=e.hat=='crown';put(ex.hat,[0,F.brim-.052*sy-(crown?.02:0),F.oz+.015*sz],[sx,sy,sz]);if('cap straw beanie witch'.includes(e.hat))hm.material.userData.clip.value=F.brim+.012}}
  const be=bodyExtra(e,J,m);if(be.length){const q=mesh(be,true,toon2);q.position.set(0,-J.chest[1],-J.chest[2]);B.chest.add(q)}
  // 손: 왼손은 장갑
  const hands={};for(const[s,n,q]of[[-1,'handR',col],[1,'handL','#f7f6f1']]){const a=mesh(handParts(q,s,0)),b=mesh(handParts(q,s,1));const sc=m?1.12:.98;for(const h of[a,b]){h.scale.setScalar(sc);h.position.y=.012;B[n].add(h)}hands[n]=[a,b]}
  let kind='',last='',prev=0,min=0,T0=0;const api={g,root:rig.root,head,rig,pose:'idle',t:Math.random()*9,swing:0,get kind(){return kind},
    club(q){if(kind==q)return;kind=q;club.clear();club.add(clubMesh(set,q))},
    update(dt){const t=api.t+=dt,p=api.pose,r=rig;r.root.position.set(0,0,0);r.root.rotation.set(0,0,0);
      if(p!=last){if(last&&!(last=='address'&&p=='swing'))r.cross(p=='idle'||p=='address'?.38:.22);last=p}
      const sw=p=='address'||p=='swing',held=sw||p=='idle'||p=='cool',grip=held;r.cl.visible=held;
      hands.handR[0].visible=grip;hands.handR[1].visible=!grip;const lg=sw||p=='idle'&&SKW(k)=='rest';hands.handL[0].visible=lg;hands.handL[1].visible=!lg;
      if(sw){const s=api.swing;if(s<0&&s<prev||s==0&&p=='address')min=s;if(s<min)min=s;
        if(kind=='p')r.putt(s,t,p=='address'&&!s);
        else if(p=='address')r.swing('back',clamp(-s/2.3,0,1),1,t,s?0:1);
        else if(s<0||s==0&&prev<0)r.swing('down',min<0?clamp(1-s/min,0,1):1,clamp(-min/2.3,.15,1),t,0);
        else r.swing('thru',clamp(s/2.15,0,1),clamp(-min/2.3||1,.15,1),t,0);prev=s}
      else{prev=min=0;if(p=='idle')r.idle(SKW(k),t,m);else r.act(p,t)}
      r.commit(dt)}};
  api.club('w');api.update(0);if(!body.material.map.ready||!hm.material.map.ready){rig.root.visible=false;api.ready=Promise.all([bn,k,...(BODY[k].h5?[k+'H']:[])].map(skinReady)).then(()=>{rig.root.visible=true})}
  return api}

