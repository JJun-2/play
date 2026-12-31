// 입체 머리카락: 두피 덮개(cap) 하나와 끝이 뾰족한 가닥(locks)으로 만듦. 좌표는 머리 그림 단위(x 오른쪽, y 아래, z 앞), 축은 머리 가운데
window.HAIR3D=window.HAIR3D||{};
const hairGeo={},hairTexs={};
function hairTex(k){if(hairTexs[k])return hairTexs[k];const mh=HAIR3D[k].mesh;if(mh){const im=new Image(),t=new T.Texture(im);im.onload=()=>{t.needsUpdate=true};im.src=mh.t;t.anisotropy=8;return hairTexs[k]=t}const C=HAIR3D[k].colors,c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,C.base);q.addColorStop(.52,C.base);q.addColorStop(.82,C.dark);q.addColorStop(1,C.dark);g.fillStyle=q;g.fillRect(0,0,512,512);
  // 결: 부드러운 세로 머리카락 선과 옅은 밝은 결 (4개 컬럼)
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';
  for(let v=0;v<4;v++){
    for(let i=0;i<3;i++){const x=v*128+18+i*34+rnd()*14,a=70+rnd()*170,b=a+110+rnd()*170;g.strokeStyle=C.dark;g.globalAlpha=.42;g.lineWidth=1.8+rnd()*1.2;g.beginPath();g.moveTo(x,a);g.quadraticCurveTo(x+10-rnd()*20,(a+b)/2,x+8-rnd()*16,Math.min(504,b));g.stroke()}
    for(let i=0;i<2;i++){const x=v*128+32+i*46+rnd()*16,a=90+rnd()*120,b=a+90+rnd()*110;g.strokeStyle=C.light||C.base;g.globalAlpha=.18;g.lineWidth=2.6;g.beginPath();g.moveTo(x,a);g.quadraticCurveTo(x+8-rnd()*16,(a+b)/2,x+6-rnd()*12,Math.min(440,b));g.stroke()}
  }
  g.globalAlpha=1;const t=new T.CanvasTexture(c);t.anisotropy=4;return hairTexs[k]=t}
function hairShape(h,y,a){const R=h.cap.r;let i=1;while(i<R.length-1&&R[i][0]<y)i++;const A=R[i-1],B=R[i],u=clamp((y-A[0])/(B[0]-A[0]),0,1),m=A.map((v,j)=>lerp(v,B[j],u)),s=Math.abs(Math.sin(a)),c=Math.cos(a),p=h.cap.p||2.2;return 1/Math.pow(Math.pow(s/m[2],p)+Math.pow(Math.abs(c)/(c>0?m[1]:m[3]),p),1/p)}
// 블렌더에서 조각한 머리카락을 불러와 목뼈에 붙임
function hairLoad(k,bn){const h=HAIR3D[k].mesh,d=BODY[k],D=dims(d),z0=d.h5.z0,B=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)},p=B(h.p,Int16Array),m=B(h.m,Int16Array),q=B(h.u,Uint16Array),I=B(h.i,Uint16Array),n=h.n,P=new Float32Array(n*3),N=new Float32Array(n*3),uv=new Float32Array(n*2),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  for(let i=0;i<n;i++){const y=p[i*3+1]/h.sc;P[i*3]=p[i*3]/h.sc*D.U;P[i*3+1]=D.y(y);P[i*3+2]=D.z(z0)+p[i*3+2]/h.sc*D.U;N[i*3]=m[i*3]/32000;N[i*3+1]=-m[i*3+1]/32000;N[i*3+2]=m[i*3+2]/32000;uv[i*2]=q[i*2]/65535;uv[i*2+1]=q[i*2+1]/65535;const w=1-sst(d.chin+14,d.chin+70,y)*.9;si[i*4]=BI.neck;si[i*4+1]=BI.chest;sw[i*4]=w;sw[i*4+1]=1-w}
  const g=new T.BufferGeometry(),J=new Uint16Array(I.length);const v=(i,o)=>o.fromArray(P,i*3),A=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<I.length;i+=3){let[x,y,z]=[I[i],I[i+1],I[i+2]];v(x,A);v(y,b).sub(A);v(z,c).sub(A);b.cross(c);if(b.x*(N[x*3]+N[y*3]+N[z*3])+b.y*(N[x*3+1]+N[y*3+1]+N[z*3+1])+b.z*(N[x*3+2]+N[y*3+2]+N[z*3+2])<0)[y,z]=[z,y];J[i]=x;J[i+1]=y;J[i+2]=z}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.setIndex(new T.BufferAttribute(J,1));return g}
function hairBuild(k,bn){const id=k+bn;if(hairGeo[id])return hairGeo[id];if(HAIR3D[k].mesh)return hairGeo[id]=hairLoad(k,bn);const h=HAIR3D[k],d=BODY[k],D=dims(d),z0=d.h5.z0,P=[],N=[],uv=[],col=[],si=[],sw=[],HP=[],LF=[],I=[],V3=T.Vector3,Cb=new T.Color(h.colors.base),toW=(x,y,z)=>[x*D.U,D.y(y),D.z(z0)+z*D.U],
  put=(p,n,u,v,c,lf=0)=>{P.push(...toW(p.x,p.y,p.z));N.push(n.x,-n.y,n.z);uv.push(u,v);col.push(c.r,c.g,c.b);HP.push(p.x,p.y,p.z);LF.push(lf);const w=1-sst(d.chin+14,d.chin+70,p.y)*.9;si.push(BI.neck,BI.chest,0,0);sw.push(w,1-w,0,0);return P.length/3-1};
  const one=new T.Color(1,1,1),mul=c=>c?(typeof c=='number'?new T.Color(c,c,c):(q=>new T.Color(q.r/Cb.r,q.g/Cb.g,q.b/Cb.b))(new T.Color(c))):one;
  // 덮개: 정수리에서 가장자리 곡선까지 (가르마 홈 지원)
  {const E=h.cap.edge,ed=a=>{let g=Math.abs(a)*180/PI,L=a<0&&h.cap.edgeL||E,i=1;while(i<L.length-1&&L[i][0]<g)i++;const A=L[i-1],B=L[i];return lerp(A[1],B[1],smooth(clamp((g-A[0])/(B[0]-A[0]),0,1)))},
    M=h.cap.m||52,Q=h.cap.q||18,y0=h.cap.r[0][0],pt=h.cap.part,
    at=(a,u)=>{const y=lerp(y0,ed(a),Math.pow(u,1.35));let r=hairShape(h,y,a)*(u>.93?1-.10*(u-.93)/.07:1);
      if(pt){const pw=pt.w||.30,fa=Math.abs(a),g=Math.exp(-fa*fa/(pw*pw)),yu=clamp((y-y0)/Math.max(1,(pt.y1||48)-y0),0,1),fy=Math.sin(Math.min(1,yu)*PI*.92)*smooth(clamp(u/.28,0,1));r-=pt.d*g*fy*(pt.f||1)}
      return new V3(Math.sin(a)*r,y,Math.cos(a)*r)},b=P.length/3;
    for(let j=0;j<=Q;j++)for(let i=0;i<=M;i++){const a=(i/M-.5)*2*PI,u=j/Q,p=at(a,u),e=.012,tx=at(a+e,Math.max(u,.02)).sub(at(a-e,Math.max(u,.02))),ty=at(a,Math.min(1,u+e)).sub(at(a,Math.max(0,u-e))),n=tx.cross(ty).normalize(),o=new V3(Math.sin(a),-.55,Math.cos(a));if(n.dot(o)<0)n.negate();if(j==0)n.set(Math.sin(a)*.12,-1,Math.cos(a)*.12).normalize();put(p,n,(i/M*8)%1*.999,1-u*.48,one,0)}
    for(let j=0;j<Q;j++)for(let i=0;i<M;i++){const o=b+j*(M+1)+i,q=o+M+1;I.push(o,q,o+1,o+1,q,q+1)}}
  // 가닥
  h.locks.forEach((L,li)=>{const cv=new T.CatmullRomCurve3(L.p.map(q=>new V3(...q)),false,'centripetal'),S=L.seg||13,K=L.k||8,W=L.w,H=L.t||W.map(v=>v*.45),c=mul(L.c),b=P.length/3,pick=(A,u)=>{const q=u*(A.length-1),i=Math.min(A.length-2,Math.floor(q)),f=q-i;return lerp(A[i],A[i+1],f*f*(3-2*f)*.5+f*.5)};
    for(let j=0;j<=S;j++){const u=j/S,p=cv.getPoint(u),t=cv.getTangent(u),o=new V3(p.x,(p.y-(h.mid||70))*.35,p.z);if(L.o)o.set(...L.o);o.addScaledVector(t,-o.dot(t)).normalize();const s=new V3().crossVectors(t,o).normalize();if(L.tw){const q=L.tw*u;o.applyAxisAngle(t,q);s.applyAxisAngle(t,q)}
      const w=Math.max(.14,pick(W,u)),e=Math.max(.11,pick(H,u));
      for(let i=0;i<=K;i++){const a=i/K*2*PI,ca=Math.cos(a),sa=Math.sin(a),k2=sa>0?1:.45,q=p.clone().addScaledVector(s,ca*w).addScaledVector(o,sa*e*k2),m=s.clone().multiplyScalar(ca/w).addScaledVector(o,sa/(e*k2)).normalize().lerp(new V3(p.x,(p.y-70)*.38,p.z).normalize(),sa>0?.48:0).normalize();
        put(q,m,((li%4)+.04+.92*(1-Math.abs(1-i/K*2))*.999)/4,1-Math.min(.995,(L.v0||.24)+u*(1-(L.v0||.24))),c,0)}}
    for(let j=0;j<S;j++)for(let i=0;i<K;i++){const o=b+j*(K+1)+i,q=o+K+1;I.push(o,o+1,q,q,o+1,q+1)}});
  // 잎사귀 핀 (옵션) - 둥근 밑동, 뾰족한 끝, 잎맥 강조
  if(h.leaf){const lf=h.leaf,cp=new V3(...lf.p),fw=new V3(...lf.dir).normalize(),up=new V3(...lf.up).normalize();up.addScaledVector(fw,-up.dot(fw)).normalize();const rt=new V3().crossVectors(fw,up).normalize();
    const len=lf.len||26,mw=lf.w||8.6,th=lf.th||1.6,SU=8,SV=4,
      atL=(u,v,side)=>{const t=u-.48,arch=Math.sin(u*PI),prof=Math.pow(Math.max(0,Math.sin(Math.pow(u,0.72)*PI)),0.82),z=t*len,x=v*mw*prof,cup=Math.abs(v)*1.3*prof+arch*(lf.bend||2.2),bk=side>0?th*Math.max(.18,1-Math.abs(v)*.75)*prof:-(th*.45)*prof;return cp.clone().addScaledVector(fw,z).addScaledVector(rt,x).addScaledVector(up,cup+bk)};
    const mkSide=side=>{const b=P.length/3;
      for(let j=0;j<=SU;j++)for(let i=0;i<=SV;i++){const u=j/SU,v=i/SV*2-1,p=atL(u,v,side),du=.04,dv=.05,tu=atL(Math.min(1,u+du),v,side).sub(atL(Math.max(0,u-du),v,side)),tv=atL(u,Math.min(1,v+dv),side).sub(atL(u,Math.max(-1,v-dv),side)),n=tu.cross(tv);if(n.lengthSq()<1e-4)n.copy(up);n.normalize();if(n.dot(up)*(side>0?1:-1)<0)n.negate();const isVein=side>0&&Math.abs(v)<.08&&u>.08&&u<.88;put(p,n,.5,.8,one,isVein?2:1)}
      for(let j=0;j<SU;j++)for(let i=0;i<SV;i++){const o=b+j*(SV+1)+i,q=o+SV+1;I.push(o,o+1,q,q,o+1,q+1)}};
    mkSide(1);mkSide(-1);
  }
  const g=new T.BufferGeometry(),at=(m,a,s)=>g.setAttribute(m,new T.Float32BufferAttribute(a,s));at('position',P,3);at('normal',N,3);at('uv',uv,2);at('color',col,3);at('aHP',HP,3);at('aLeaf',LF,1);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));at('skinWeight',sw,4);
  // 면 방향을 바깥 법선에 맞춤
  for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]],A=new V3(P[a*3],P[a*3+1],P[a*3+2]),x=new V3(P[b*3],P[b*3+1],P[b*3+2]).sub(A),y=new V3(P[c*3],P[c*3+1],P[c*3+2]).sub(A);if(x.cross(y).dot(new V3(N[a*3]+N[b*3]+N[c*3],N[a*3+1]+N[b*3+1]+N[c*3+1],N[a*3+2]+N[b*3+2]+N[c*3+2]))<0){I[i+1]=c;I[i+2]=b}}
  g.setIndex(I);return hairGeo[id]=g}
function hairMeshes(k,bn,rig,clip){if(HAIR3D[k].mesh){const g=hairBuild(k,bn),c2=(m,line)=>{m.onBeforeCompile=s=>{s.uniforms.uClip=clip;s.vertexShader='varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>','vY=position.y;vec3 transformed=position'+(line?'+normal*.0024':'')+';').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;');if(line)s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.z-=.003;gl_Position=projectionMatrix*mvPosition;');s.fragmentShader='uniform float uClip;\nvarying float vY;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vY>uClip)discard;\n#include <map_fragment>')};m.customProgramCacheKey=()=>'hairM1'+!!line;return m};
    return[[g,c2(new T.MeshToonMaterial({map:hairTex(k),gradientMap:ramp,side:T.DoubleSide,color:SUNFIX}))],[g,c2(new T.MeshBasicMaterial({color:HAIR3D[k].colors.ink||0x4a3730,side:T.BackSide}),1)]]}
  const h=HAIR3D[k],g=hairBuild(k,bn),hl=h.hl||{c:'#f9a45f',y0:54,y1:76,on:0},lf=h.leaf||{},uHL=new T.Color(hl.c||'#f9a45f'),uLeaf=new T.Color(lf.color||'#6fae3f'),uLeafE=new T.Color(lf.edge||'#3f7a2a'),
  cut=(m,line)=>{m.onBeforeCompile=s=>{s.uniforms.uClip=clip;s.uniforms.uHL= {value:uHL};s.uniforms.uHLOn={value:hl.on?1:0};s.uniforms.uHLY={value:new T.Vector2(hl.y0||54,hl.y1||76)};s.uniforms.uLeaf={value:uLeaf};s.uniforms.uLeafE={value:uLeafE};
    s.vertexShader='attribute vec3 aHP;\nattribute float aLeaf;\nvarying float vY;\nvarying vec3 vHP;\nvarying float vLeaf;\n'+s.vertexShader.replace('#include <begin_vertex>','vY=position.y;vHP=aHP;vLeaf=aLeaf;float olW=aLeaf>0.5?.0017:.0025;vec3 transformed=position'+(line?'+normal*olW':'')+';').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;');
    if(line)s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.z-=.004;gl_Position=projectionMatrix*mvPosition;');
    const fragHead='uniform float uClip;\nuniform vec3 uHL;\nuniform float uHLOn;\nuniform vec2 uHLY;\nuniform vec3 uLeaf;\nuniform vec3 uLeafE;\nvarying float vY;\nvarying vec3 vHP;\nvarying float vLeaf;\n';
    const hlCode=line?'if(vLeaf>0.5)diffuseColor.rgb=uLeafE;':`if(vLeaf>0.5){diffuseColor.rgb=vLeaf>1.5?uLeafE:uLeaf;}else{
      if(!gl_FrontFacing)diffuseColor.rgb*=.78;
      else if(uHLOn>0.5){
        float ang=atan(vHP.x,vHP.z);
        float w1=sin(ang*10.0+.3)*.5+.5;
        float w2=sin(ang*23.0-1.2)*.5+.5;
        float w3=sin(ang*41.0+2.1)*.5+.5;
        float notch=sin(ang*17.0+0.9)*.5+.5;
        float yMid=mix(uHLY.x,uHLY.y,.5)+sin(ang*3.0+.4)*2.0;
        float hSpan=mix(2.6,8.2,w1*0.6+w2*0.4);
        float yc=yMid+(w2-.5)*5.0;
        float dist=abs(vHP.y-yc)/hSpan;
        float gap=smoothstep(.38,.46,w3*.55+notch*.45);
        float frontFade=smoothstep(.20,.50,abs(ang));
        float band=(1.0-smoothstep(.72,1.0,dist))*gap*frontFade;
        float spark=smoothstep(.78,.86,sin(ang*29.0+1.4)*.5+.5)*smoothstep(.55,.92,1.0-abs(vHP.y-(uHLY.y+3.0))/3.6)*frontFade;
        float m=clamp(max(band,spark*.8),0.0,1.0);
        diffuseColor.rgb=mix(diffuseColor.rgb,uHL,m*.90);
      }}`;
    s.fragmentShader=fragHead+s.fragmentShader.replace('#include <map_fragment>','if(vY>uClip)discard;\n#include <map_fragment>\n'+hlCode)};m.customProgramCacheKey=()=>'hairL2'+!!line;return m};
  return[cut(new T.MeshToonMaterial({map:hairTex(k),vertexColors:true,gradientMap:ramp,side:T.DoubleSide})),cut(new T.MeshBasicMaterial({color:HAIR3D[k].colors.ink||0x4a3730,side:T.BackSide}),1)].map((m,i)=>[g,m])}
