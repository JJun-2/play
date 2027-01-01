// 화면에 그리는 세계: 지형, 바다, 하늘, 깃대, 입자
'use strict';
const W={t:0};
function initWorld(canvas){W.low=innerWidth<760||matchMedia('(pointer:coarse)').matches;
  const r=W.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});r.debug.checkShaderErrors=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  W.scene=new T.Scene();W.cam=new T.PerspectiveCamera(50,1,.1,2600);
  W.scene.add(W.amb=new T.HemisphereLight(0xffffff,0xd6d8b8,.66));
  const s=W.sun=new T.DirectionalLight(0xfff0d0,.48);s.castShadow=true;s.shadow.mapSize.set(1024,1024);const c=s.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.near=1;c.far=60;s.shadow.bias=-.002;W.scene.add(s,s.target);
  // 하늘
  W.skyU={a:{value:new T.Color()},b:{value:new T.Color()},m:{value:null},g:{value:1},tint:{value:new T.Color()},sh:{value:0},sun:{value:new T.Vector4()},sunC:{value:new T.Color()},rb:{value:0},st:{value:0},fl:{value:0},bz:{value:0},tm:{value:0},nT:{value:noiseTex}};
  W.sky=new T.Mesh(new T.SphereGeometry(2000,24,16),new T.ShaderMaterial({uniforms:W.skyU,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKYGL+'varying vec3 p;void main(){gl_FragColor=vec4(sky(normalize(p)),1.);}'}));W.scene.add(W.sky);
  // 구름
  const cp=[];[[0,0,0,1],[1,-.15,.2,.75],[-1,-.2,0,.7],[.4,.4,-.2,.7],[1.7,-.35,0,.5],[-1.7,-.35,.1,.45]].forEach(([x,y,z,s])=>cp.push([G.sph(s,14,10),y>0?'#ffffff':'#f3f9ff',[x,y,z],[1,.72,1]]));
  const cg=bake(cp);W.clouds=new T.Group();const cm=new T.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true,opacity:.93});const R=rng(5);for(let i=0;i<22;i++){const m=new T.Mesh(cg,cm);const a=i/22*PI*2+R()*.3,d=800+R()*700;m.position.set(Math.cos(a)*d,130+R()*330,Math.sin(a)*d);m.scale.set(45+R()*55,26+R()*26,40);m.lookAt(0,m.position.y,0);W.clouds.add(m)}/* 구름은 하늘 그림에 들어 있음 */W.skyT={};for(const[k,n]of[['beach','skyBeach'],['forest','skyForest'],['snow','skySnow'],['cherry','skyCherry'],['desert','skyDesert'],['volcano','skyVolcano']]){const t=W.skyT[k]=new T.TextureLoader().load(ART[n]);t.minFilter=T.LinearFilter;t.generateMipmaps=false}
  W.floor=new T.Group();W.floor.visible=false;W.scene.add(W.floor);
  // 바다
  W.seaU={h:{value:null},box:{value:new T.Vector4()},deep:{value:new T.Color()},shal:{value:new T.Color()},fogc:{value:new T.Color()},foam:{value:new T.Color('#ffffff')},t:{value:0}};
  W.skyU.tm=W.seaU.t;W.sky.material.uniforms.tm=W.seaU.t;W.sea=gfxSea();W.scene.add(W.sea);
  W.holeG=new T.Group();W.scene.add(W.holeG);
  // 공 둘
  W.balls=[0,1].map(i=>{const m=new T.Mesh(new T.SphereGeometry(.045,32,24),new T.MeshToonMaterial({color:i?0xffe27a:0xffffff,gradientMap:ramp}));m.castShadow=true;m.visible=false;const o=new T.Mesh(m.geometry,new T.MeshBasicMaterial({color:0x5a4034,side:T.BackSide}));o.scale.setScalar(1.11);m.add(o);m.sh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.sh.visible=false;W.scene.add(m.sh);W.scene.add(m);return m});
  const bc=document.createElement('canvas');bc.width=bc.height=64;const bx=bc.getContext('2d'),gr=bx.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(20,40,50,.55)');gr.addColorStop(1,'rgba(20,40,50,0)');bx.fillStyle=gr;bx.fillRect(0,0,64,64);
  W.shTex=new T.CanvasTexture(bc);W.balls.forEach(m=>m.sh.material.map=W.shTex);W.blob=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:W.shTex,transparent:true,depthWrite:false}));W.blob.visible=false;W.scene.add(W.blob);for(const[x,s]of[[0,1.5],[1.05,1.05]]){const m=W.blob.clone();m.visible=true;m.position.set(x,.01,0);m.scale.set(s,1,s*.8);W.floor.add(m)}
  // 조준 표시
  const beam=(c,o)=>new T.Mesh(new T.CylinderGeometry(1,1,1,20,1,true).translate(0,.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:new T.Color(c)},o:{value:o}},vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float o;varying float y;void main(){gl_FragColor=vec4(c,o*(1.-y)*(1.-y));}'}));
  W.aim=beam('#ffe14d',.75);W.pinB=beam('#8ffcff',.6);W.aim.visible=W.pinB.visible=false;W.scene.add(W.aim,W.pinB);
  W.rec=beam('#ff8fd0',.7);W.rec.visible=false;W.scene.add(W.rec);
  W.aimLine=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(41*3),3)),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));W.aimLine.frustumCulled=false;W.aimLine.visible=false;W.scene.add(W.aimLine);
  W.putt=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffe14d,size:7,sizeAttenuation:false,transparent:true}));W.putt.frustumCulled=false;W.putt.visible=false;W.scene.add(W.putt);
  // 입자
  const N=W.N=1800,g=new T.BufferGeometry();W.P={i:0,p:new Float32Array(N*3),v:new Float32Array(N*3),c:new Float32Array(N*3),d:new Float32Array(N*4),l:new Float32Array(N),m:new Float32Array(N),g:new Float32Array(N),s:new Float32Array(N)};
  g.setAttribute('position',new T.BufferAttribute(W.P.p,3));g.setAttribute('color',new T.BufferAttribute(W.P.c,3));g.setAttribute('d',new T.BufferAttribute(W.P.d,4));
  W.pts=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:600}},vertexShader:'attribute vec3 color;attribute vec4 d;varying vec3 c;varying vec4 q;uniform float k;void main(){c=color;q=d;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=d.y>0.?clamp(d.x*k/-v.z,1.5,d.z>5.5&&d.z<6.5?520.:130.):0.;gl_Position=projectionMatrix*v;}',
   fragmentShader:`varying vec3 c;varying vec4 q;void main(){vec2 p=gl_PointCoord*2.-1.;if(q.z<4.5){float s=sin(q.w),o=cos(q.w);p=vec2(p.x*o-p.y*s,p.x*s+p.y*o);}float r=length(p),a=q.y;vec3 k=c;
   if(q.z<.5)a*=smoothstep(1.,.55,r);else if(q.z<1.5){float t=atan(p.y,p.x);a*=smoothstep(.04,-.04,r-(.62+.34*cos(t*5.)));}else if(q.z<2.5){a*=smoothstep(1.,.85,length(p*vec2(1.,2.)));k=mix(k,vec3(1.),.35*(p.x+.5));}
   else if(q.z<3.5){a*=smoothstep(1.,.92,r)*(.18+smoothstep(.68,.95,r)*.8+smoothstep(.25,.1,length(p-vec2(-.4,-.4))));}else if(q.z<4.5)a*=step(abs(p.x),.8)*step(abs(p.y),.45);else if(q.z<5.5)a*=.5*smoothstep(.07,.03,abs(p.x));else if(q.z<6.5)a*=.15*smoothstep(1.,.0,r);else{float w=abs(p.x);a*=smoothstep(.10,.05,abs(p.y+.1-(.5+.3*sin(q.w*2.6))*w*(1.25-w)))*step(w,.92);k=mix(k,vec3(.45,.5,.58),smoothstep(.55,.8,w));}
   if(a<.01)discard;gl_FragColor=vec4(k,a);}`}));W.pts.frustumCulled=false;W.scene.add(W.pts);
  fxInit();splInit();gfxInit();landInit();resize();addEventListener('resize',resize)}
function resize(){const w=innerWidth,h=innerHeight;W.r.setPixelRatio(Math.min(devicePixelRatio||1,W.dpr||(W.low?1.5:1.75)));W.r.setSize(w,h,false);W.cam.aspect=w/h;W.cam.fov=w<h?62:50;W.cam.updateProjectionMatrix();W.pts.material.uniforms.k.value=h*W.r.getPixelRatio();gfxSize();gfxPts()}
const _c=()=>W.col||(W.col=new T.Color());
function puff(x,y,z,o={}){const P=W.P,i=P.i=(P.i+1)%W.N,sp=o.sp||0;P.p.set([x+(Math.random()-.5)*(o.j||0),y+(Math.random()-.5)*(o.j||0),z+(Math.random()-.5)*(o.j||0)],i*3);
  P.v.set([(o.vx||0)+(Math.random()-.5)*sp,(o.vy||0)+(Math.random()-.5)*sp,(o.vz||0)+(Math.random()-.5)*sp],i*3);_c().set(o.c||'#fff').toArray(P.c,i*3);P.s[i]=o.s||.2;P.d.set([P.s[i],1,o.shape||0,Math.random()*6],i*4);P.l[i]=P.m[i]=o.l||1;P.g[i]=o.g||0}
function burst(kind,x,y,z){const S={water:[W.H&&W.H.C.lava?'#ff8a2c':'#dff8ff',46,5,.32],sand:['#f2dcaa',22,2.6,.2],tree:['#6ccf4e',22,2.5,.25],grass:['#a9cc55',10,2,.13],snow:['#ffffff',22,2.6,.22]}[kind];for(let i=0;i<S[1];i++)puff(x,y+.1,z,{sp:S[2]*.8,vy:S[2]*(.4+Math.random()*.8),g:9,l:.9,s:S[3],c:S[0]})}

function groundTex(H,x0,z0,w,l,px,detail){const c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(l*px);const g=c.getContext('2d'),p=H.c.pal,o=H.o;
  const q=detail?.35:2,bw=Math.ceil(w/q),bh=Math.ceil(l/q),b=document.createElement('canvas');b.width=bw;b.height=bh;const bg=b.getContext('2d'),im=bg.createImageData(bw,bh),wet=[],sno=H.C.white,C=[p.rough,p.rough2,p.sand,p.rock].map(h=>{const k=new T.Color(h);return[k.r*255,k.g*255,k.b*255]});
  for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){const x=x0+(i+.5)*q,z=z0+(j+.5)*q,y=H.H(x,z),n=noise(x/9,z/9)*.35+noise(x/31,z/31)*.45+.5,s=smooth((1.7+noise(x/7,z/7)*.35-y)/.7),[a,d]=H.grad(x,z,2),st=smooth((Math.hypot(a,d)-.42)*3)*(1-s)*.85,sr=1+.13*Math.sin(y*1.7+noise(x/20,z/20)*2);if(y<1.35&&(o.fws.length||o.dec))wet.push([x,z]);
    for(let k=0;k<3;k++){let v=lerp(C[0][k],C[1][k],clamp(n,0,1));v=lerp(v,C[3][k]*sr,st);v=lerp(v,C[2][k],s);if(y<0)v=lerp(v,C[2][k]*.72,clamp(-y/3,0,1));im.data[(j*bw+i)*4+k]=v}im.data[(j*bw+i)*4+3]=255}
  bg.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);
  g.setTransform(px,0,0,px,-x0*px,-z0*px);g.lineJoin=g.lineCap='round';const inV=(x,z,r)=>x>x0-r&&x<x0+w+r&&z>z0-r&&z<z0+l+r;
  // 붓 자국: 홀마다 한 번 정해 두어 가까운 그림과 먼 그림이 이어지게 함
  if(!H.dabs){const R=rng(H.o.seed*17),D=H.dabs=[],n=Math.min(17000,H.w*H.l/4);for(let i=0;i<n;i++){const x=H.x0+R()*H.w,z=H.z0+R()*H.l,y=H.H(x,z);if(y<-.4)continue;const e=y<1.7,v=noise(x/14,z/14)*.6+(R()-.5)*1.1;D.push([x,z,(.8+R()*1.9)*(e?.8:1),.22+R()*.5,noise(x/22,z/22)*2.4+R()*.7,e?(v>0?'rgba(255,248,222,.3)':mixc(p.sand,'#8a6a4a',.3)):v>.1?mixc(p.rough2,'#f4ecA0'.toLowerCase(),H.C.white?.05:.2+R()*.18):mixc(p.rough,H.C.white?mixc(p.rough,'#7f9cc4',.5):H.th=='desert'?'#94603c':'#33552f',.1+R()*.3),e?.35:.42+R()*.22])}}
  for(const q of H.dabs)if(inV(q[0],q[1],5)){g.globalAlpha=q[6]*.42;g.fillStyle=q[5];g.beginPath();g.ellipse(q[0],q[1],q[2],q[3],q[4],0,7);g.fill()}g.globalAlpha=1;
  // 나무 그늘: 잎 사이로 빛이 새는 모양
  for(const t of H.trees)if(inV(t.x,t.z,9)){const R=rng(t.x*91+t.z*7|0);g.fillStyle=H.C.white?'rgba(92,122,168,.26)':H.th=='desert'?'rgba(110,55,45,.3)':'rgba(26,58,42,.32)';for(let i=0;i<8;i++){g.beginPath();g.ellipse(t.x-1.3*t.s+(R()-.5)*t.r*1.7,t.z+1.1*t.s+(R()-.5)*t.r*1.3,t.r*(.35+R()*.45),t.r*(.25+R()*.3),R()*3,0,7);g.fill()}}
  const band=(k,ex,col,al)=>{k.globalAlpha=al;k.fillStyle=col;fairPath(k,o,ex);k.fill();k.globalAlpha=1};
  // 카트길
  const way=(wd,col,al)=>{if(!H.cart.length)return;g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=wd;g.beginPath();H.cart.forEach((q,i)=>{const n=H.cart[i+1];i?n&&g.quadraticCurveTo(q[0],q[1],(q[0]+n[0])/2,(q[1]+n[1])/2):g.moveTo(q[0],q[1])});g.stroke();g.globalAlpha=1};
  way(3.3,mixc(p.rough,'#5a4a34',.35),.55);way(2.5,mixc(p.sand,'#8d8a86',.72),1);way(2.1,mixc(p.sand,'#b9b6b0',.72),1);
  if(o.fws.length||o.dec){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const k=f.getContext('2d');k.setTransform(px,0,0,px,-x0*px,-z0*px);k.lineJoin=k.lineCap='round';band(k,2.75,mixc(p.rough2,p.fair,.5),.75);band(k,.45,mixc(p.fair,'#4f6b34',.3),.7);band(k,-.15,p.fair,1);
    k.globalCompositeOperation='source-atop';k.save();k.rotate(.32);const f2=H.C.white?p.fair2:mixc(p.fair2,'#2f6a2c',.2);k.fillStyle=f2;for(let z=140;z>-760;z-=17){k.globalAlpha=.68;k.fillRect(-420,z,840,8.5);k.globalAlpha=.22;k.fillRect(-420,z-.7,840,9.9)}k.restore();k.globalAlpha=1;
    for(let i=0;i<H.dabs.length;i+=1){const q=H.dabs[i];if(!inV(q[0],q[1],5))continue;k.globalAlpha=.16;k.fillStyle=i%2?'#eef0a4':'#5d7f38';k.beginPath();k.ellipse(q[0],q[1],q[2]*1.2,q[3]*.7,.32,0,7);k.fill()}k.globalAlpha=1;
    k.globalCompositeOperation='destination-out';for(const q of o.pond){blobPath(k,q);k.fill()}k.beginPath();for(const[x,z]of wet){k.moveTo(x+q*.8,z);k.arc(x,z,q*.8,0,7)}k.fill();g.setTransform(1,0,0,1,0,0);g.drawImage(f,0,0);g.setTransform(px,0,0,px,-x0*px,-z0*px);}
  if(o.dec){const q=o.dec.g;g.fillStyle=mixc(p.rough2,p.green,.5);g.beginPath();g.arc(q[0],q[1],q[2]+1.6,0,7);g.fill();g.fillStyle=p.green;g.beginPath();g.arc(q[0],q[1],q[2],0,7);g.fill()}
  // 그린
  g.fillStyle=mixc(p.rough2,p.green,.45);g.globalAlpha=.8;greenPath(g,o,3.4);g.fill();g.fillStyle=mixc(p.green2,'#56743a',.22);g.globalAlpha=1;greenPath(g,o,2);g.fill();g.save();greenPath(g,o,0);g.clip();g.fillStyle=p.green;g.fillRect(o.gc[0]-40,o.gc[1]-40,80,80);g.translate(o.gc[0],o.gc[1]);g.rotate(.4);g.fillStyle=p.green2;g.globalAlpha=.75;for(let i=-20;i<20;i+=2)g.fillRect(i*2,-40,2,80);g.restore();g.globalAlpha=1;
  // 벙커: 풀이 덮인 턱, 그늘진 안쪽, 밝은 모래
  o.bunk.forEach((q,i)=>{if(!inV(q[0],q[1],Math.max(q[2],q[3])+5))return;const[x,z,a,b]=q,sd=i*2.1+o.seed;g.fillStyle=mixc(p.rough,H.C.white?'#8fa6bd':'#3d5a2c',.4);blobPath(g,q,1,0,0,.3);g.fill();g.fillStyle=mixc(p.rough2,p.fair,.5);blobPath(g,q,1,-.1,-.15,.1);g.fill();g.fillStyle=mixc(p.bunk,'#8f6a42',.45);blobPath(g,q,.96);g.fill();g.save();blobPath(g,q,.95);g.clip();const G=g.createRadialGradient(x+a*.2,z+b*.35,.3,x,z,Math.max(a,b));G.addColorStop(0,mixc(p.bunk,'#ffffff',.35));G.addColorStop(.75,p.bunk);G.addColorStop(1,mixc(p.bunk,'#b98f5c',.35));g.fillStyle=G;blobPath(g,q,.94,.16,.32);g.fill();const R=rng(sd*99|0);for(let k=0;k<26;k++){g.globalAlpha=.3;g.fillStyle=k%2?'#fffaf0':mixc(p.bunk,'#a87f4e',.4);g.beginPath();g.ellipse(x+(R()-.5)*a*1.7,z+(R()-.5)*b*1.7,.5+R()*1.4,.1+R()*.18,.25,0,7);g.fill()}g.restore();g.globalAlpha=1});
  // 티 구역
  const tee=(m,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(-m,0);g.arcTo(-m,-m,0,-m,1.7);g.arcTo(m,-m,m,0,1.7);g.arcTo(m,m,0,m,1.7);g.arcTo(-m,m,-m,0,1.7);g.closePath();g.fill()};tee(4.7,mixc(p.rough,p.fair,.35));tee(4.1,p.green);g.save();g.beginPath();g.rect(-4,-4,8,8);g.clip();g.fillStyle=H.C.white?p.green2:mixc(p.green2,'#3f7a30',.3);g.globalAlpha=.6;for(let i=-4;i<4;i+=2.67)g.fillRect(i,-4,1.33,8);g.restore();g.globalAlpha=1;
  for(const[x,z]of o.tees){g.save();g.translate(x,z);g.scale(.85,.85);tee(4.7,mixc(p.rough,p.fair,.35));tee(4.1,p.green2);g.restore()}
  return c}
let detTex,macTex;
// 가까이서 보이는 풀 붓 자국과, 멀리서 보이는 큰 얼룩
function groundMat(c){if(!detTex){const mk=(n,N,f)=>{const d=document.createElement('canvas');d.width=d.height=n;const g=d.getContext('2d');g.fillStyle='rgb(214,214,214)';g.fillRect(0,0,n,n);g.lineCap='round';const R=rng(3+n);for(let i=0;i<N;i++){const x=R()*n,y=R()*n;f(g,R,(ox,oy)=>[x+ox,y+oy]);}const t=new T.CanvasTexture(d);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
    detTex=mk(512,3600,(g,R,at)=>{const v=165+R()*90|0,h=9+R()*20,b=(R()-.5)*12,w=1.2+R()*2.4;g.strokeStyle=`rgba(${v},${v},${v-6},.8)`;g.lineWidth=w;for(const ox of[0,-512])for(const oy of[0,512]){const[x,y]=at(ox,oy);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+b*.3,y-h*.6,x+b,y-h);g.stroke()}});
    macTex=mk(256,420,(g,R,at)=>{const v=176+R()*76|0,a=5+R()*16,b=3+R()*7,q=R()*3;g.fillStyle=`rgba(${v},${v},${v},.4)`;for(const ox of[0,-256,256])for(const oy of[0,-256,256]){const[x,y]=at(ox,oy);g.beginPath();g.ellipse(x,y,a,b,q,0,7);g.fill()}})}
  const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;const m=new T.MeshLambertMaterial({map:t});m.onBeforeCompile=s=>{s.uniforms.dt={value:detTex};s.uniforms.mt={value:macTex};s.vertexShader='varying vec2 wp;varying float wd;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=position.xz;wd=-mvPosition.z;');s.fragmentShader='varying vec2 wp;varying float wd;uniform sampler2D mt;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mk=texture2D(mt,wp*.027).r*1.19;diffuseColor.rgb*=mix(1.,mk,.38);\n//ART\n');gfxGround(s);groundArt(s,W.H&&W.H.C.white)};m.customProgramCacheKey=()=>'ground';return m}
function gridMesh(H,x0,z0,w,l,nx,nz,mat,lift){const p=new Float32Array(nx*nz*3),n=new Float32Array(nx*nz*3),u=new Float32Array(nx*nz*2),ix=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=x0+w*i/(nx-1),z=z0+l*j/(nz-1),[a,b]=H.grad(x,z,2),L=Math.hypot(a,1,b);p.set([x,H.H(x,z)+lift,z],k*3);n.set([-a/L,1/L,-b/L],k*3);u.set([i/(nx-1),j/(nz-1)],k*2);if(i<nx-1&&j<nz-1)ix.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix);const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}

function buildHole(ck,idx){
  W.holeG.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own)o.geometry.dispose();if(o.userData.keep)return;if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map&&o.material.map!==W.shTex)o.material.map.dispose()});W.holeG.clear();
  // 코스가 바뀌면 지난 코스의 나무·그림을 비움
  if(W.ck!=ck){for(const L of Object.values(W.FP||{}))for(const[g]of L)g.dispose();W.FP={};for(const k in W.PC||{})for(const g of W.PC[k].base?[W.PC[k].base,W.PC[k].fan]:[W.PC[k]])g.dispose();W.PC={};for(const k in FT){FT[k].dispose();delete FT[k]}W.ck=ck}
  const H=W.H=new Hole(ck,idx),G0=W.holeG,p=H.c.pal,C=H.C,th=H.th,tn=C.tn||'#ffffff',S=C.sun||C.moon,U=W.skyU;coursePal(C);
  // 코스 전체 색조: 땅과 나무, 건물에 곱함
  if(!W.toonT){W.toonT=toon.clone();W.toon2T=toon2.clone();gfxProp(W.toonT);gfxProp(W.toon2T)}W.toonT.color.set(tn);W.toon2T.color.set(tn);const tinted=m=>m===toon?W.toonT:m===toon2?W.toon2T:(m.color&&!m.userData.tn&&(m.userData.tn=1,m.color.multiply(new T.Color(tn))),m);
  U.m.value=skyFor(C);U.g.value={beach:.55,volcano:.95,forest:.82,snow:.82,cherry:.82,desert:.82}[C.sky]||1;U.sh.value=C.no*.37%2;{const t=U.tint.value.set(hx(p.sky[0],p.fog,.4)),l=t.r*.3+t.g*.59+t.b*.11;t.multiplyScalar(1/Math.max(.05,l))}if(S){U.sun.value.set(S[0],S[1],S[2],0);U.sunC.value.set(S[3])}else U.sun.value.set(0,0,0,0);U.rb.value=C.rainbow?1:0;W.seaU.foam.value.set(C.lava?'#3a1614':'#ffffff');
W.skyU.a.value.set(p.sky[0]);W.skyU.b.value.set(p.sky[1]);W.scene.fog=new T.Fog(p.fog,...(C.near||[260,1500]));W.seaU.deep.value.set(p.sea);W.seaU.shal.value.set(p.shallow);W.seaU.fogc.value.set(p.fog);
  const px=Math.min(4,2040/Math.max(H.w,H.l)),tex=groundTex(H,H.x0,H.z0,H.w,H.l,px);W.map=tex;
  {const gm0=groundMat(tex);LF.tex=gm0.map;G0.add(gridMesh(H,H.x0,H.z0,H.w,H.l,H.nx,H.nz,tinted(gm0),0))}
  const gr=H.o.gr*1.36+4.5,gx=H.gc.x-gr,gz=H.gc.z-gr,n=W.low?81:97;const gmm=groundMat(groundTex(H,gx,gz,gr*2,gr*2,W.low?20:24,1)),tmm=groundMat(groundTex(H,-9,-9,18,18,36,1));LF.fine=[[gmm.map,gx,gz,gr*2],[tmm.map,-9,-9,18]];const gm=gridMesh(H,gx,gz,gr*2,gr*2,n,n,tinted(gmm),.012);G0.add(gm);
  const tm=gridMesh(H,-9,-9,18,18,31,31,tinted(tmm),.012);G0.add(tm);
  const hd=new Uint8Array(H.nx*H.nz*4);for(let i=0;i<H.nx*H.nz;i++){hd[i*4]=clamp((H.g[i]+5)/5,0,1)*255;hd[i*4+3]=255}const ht=new T.DataTexture(hd,H.nx,H.nz);ht.minFilter=ht.magFilter=T.LinearFilter;ht.needsUpdate=true;if(W.seaU.h.value)W.seaU.h.value.dispose();W.seaU.h.value=ht;W.seaU.box.value.set(H.x0,H.z0,H.w,H.l);
  // 나무
    const dm=new T.Object3D(),FP=W.FP=W.FP||{},keep=(k,f)=>FP[k]||(FP[k]=f());
  const rkS=[];W.inst=[];W.big=[];const many=(parts,l,set,tint,rad)=>{if(l.length)for(const[g,mt]of parts){const m=new T.InstancedMesh(g,tinted(mt),l.length);l.forEach((t,i)=>{set(t);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);if(tint)m.setColorAt(i,tint(t,i))});m.frustumCulled=false;m.userData.keep=true;G0.add(m);if(rad)W.inst.push({m,l,rad,set,dm,off:[]})}};
  const tc=new T.Color(),tint=(t,i)=>{const v=.93+hash2(i,7)*.12;return tc.setRGB(v+.02,v,v-.03)};
  // 대표 건물 자리에 겹치는 나무는 뺌
  const hero=heroSpot(H);if(hero)H.trees=H.trees.filter(t=>Math.hypot(t.x-hero.x,t.z-hero.z)>hero.r+t.r);
  // 그림 숲과 같은 그림이 있는 나무(전나무, 벚나무)는 그림으로 세움
  {const gk=C.tr.some(t=>/palm/.test(t))?'':GROVE[th],ar=C.tr.map(s=>gk=='g_fir'&&/^pine/.test(s)?1:gk=='g_park'&&/^blossom/.test(s)?2:0);H.art=H.trees.filter(t=>ar[t.v]).map(t=>({x:t.x,y:t.y,z:t.z,s:t.s,k:t.k,pk:ar[t.v]==2}));H.artV=ar}
  C.tr.forEach((sp,v)=>H.artV[v]||many(keep('t'+v,()=>treeParts(sp,C,v)),H.trees.filter(t=>t.v==v),t=>{dm.position.set(t.x,t.y-.1,t.z);dm.rotation.set(0,t.a,0);dm.scale.set(t.s,t.s*(.92+t.k*.16),t.s)},tint,3));
  {const R=rng(H.o.seed*31),free=(x,z,m)=>H.H(x,z)>1.75&&(z>-21&&m<3||H.cor(x,z)>=m)&&H.gd(x,z)>=H.o.gr+m&&!(Math.abs(x)<5.6&&Math.abs(z)<5.6)&&!H.o.tees.some(t=>Math.abs(x-t[0])<5&&Math.abs(z-t[1])<5)&&H.cartD(x,z)>2&&H.free2(x,z)>m&&H.sandGap(x,z)>.9,any=(n,m,f)=>{const l=[];for(let i=0;i<n*9&&l.length<n;i++){const x=H.x0+R()*H.w,z=H.z0+R()*H.l;if(free(x,z,m)&&(!f||f(x,z)))l.push([x,z,R(),R()*6.28])}return l};
   const put=(lo,k)=>t=>{dm.position.set(t[0],H.H(t[0],t[1])-.06,t[1]);dm.rotation.set(0,t[3],0);dm.scale.setScalar(lo+t[2]*k)};
   const view=(x,z)=>!(Math.abs(x)<8&&z>-55);many(keep('bush'+th,()=>bushParts(C)),any((th=='desert'||C.white?110:230)*(C.bare?.25:C.bushes||1)|0,6,view),put(.7,1.2),tint,1.9);
   // 티 앞 양옆은 원화처럼 덤불과 고사리로 감쌈
   const near=[];for(let i=0;i<(C.bare?14:C.white?26:46);i++){const s=i%2?-1:1,x=s*(8.5+R()*13),z=9-R()*42;if(free(x,z,2))near.push([x,z,R(),R()*6.28])}many(keep('bush'+th,()=>bushParts(C)),near,put(.5,.9),tint,1.9);
   const flat3=(x,z)=>Math.hypot(...H.grad(x,z,2))<.62;
   for(const[g,mt,sh]of keep('tuft'+th,()=>tufts(C))){const dn=C.bare?.45:1,l=any((W.low?900:2600)*sh*dn,1.5,flat3);for(let i=0;i<900*sh*dn;i++){const x=(R()-.5)*64,z=12-R()*62;if(free(x,z,1.5)&&flat3(x,z)&&(sh>.5||Math.abs(x)>8))l.push([x,z,R()*(Math.abs(x)<8?.4:1),R()*6.28])}many([[g,mt]],l,put(.75,.75),tint,.9)}
   // 들꽃 무리와 러프의 바위
   const flat2=(x,z)=>Math.hypot(...H.grad(x,z,2))<.5;
   if(!C.bare&&!C.white){const fl=C.white?['#dff1ff','#ffffff','#b9d8ff']:th=='desert'?['#ffb347','#ff6f6a','#ffe27a']:th=='volcano'?['#ff8a5a','#ffd27a','#e06a9a']:th=='cherry'?['#ffffff','#ffc2da','#b79cff']:th=='beach'?['#ffffff','#ff7d8e','#ffd84a']:['#ffffff','#ffd84a','#8fa4ff','#ff8fb0'],bed=[];for(let i=0;i<(W.low?9:20);i++){let x,z,n=0;do{x=i<5?(i%2?-1:1)*(9+R()*9):H.x0+R()*H.w;z=i<5?-4-R()*26:H.z0+R()*H.l}while(!free(x,z,3)&&++n<30);if(n<30)for(let j=0;j<(W.low?12:24);j++){const a=R()*6.28,r=Math.sqrt(R())*(2.2+R()*2.4),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r*.7;if(free(X,Z,1.6)&&flat2(X,Z))bed.push([X,Z,R(),R()*6.28])}}
    many(keep('bed'+th,()=>[[cross(1.05,.62),leafMat(bedTex('bed'+th,fl,PAL[C.id].grass))]]),bed,put(.75,.6),tint,.9)}
   {const l=any(W.low?14:34,4,flat2);many(keep('rkr'+th,()=>[[(()=>{const g=new T.IcosahedronGeometry(1,W.low?2:3),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),q=.82+noise(X*1.9+9,Y*1.9+Z*2.1)*.26+noise(X*5+Z*3,Y*5)*.06;a.setXYZ(i,X*q*1.3,Y*q*.72,Z*q)}g.computeVertexNormals();return g})(),paintMat(strataTex('rr'+th,[p.rock,mixc(p.rock,C.white?'#ffffff':'#7f9a5a',.35),mixc(p.rock,'#2f2a35',.25),mixc(p.rock,'#ffffff',.25)]))]]),l,t=>{dm.position.set(t[0],H.H(t[0],t[1])+.04,t[1]);dm.rotation.set(0,t[3],0);dm.scale.setScalar(.3+t[2]*t[2]*1.05)},tint,1.5)}
   // 물가의 바위
   const rk=rkS;for(let i=0;i<5200&&rk.length<120;i++){const x=H.x0+R()*H.w,z=H.z0+R()*H.l,y=H.H(x,z);if(y>-.5&&y<.75&&noise(x/16,z/16)>.02&&H.gd(x,z)>H.o.gr+4)rk.push([x,z,R(),R()*6.28])}
   many(keep('shore'+th,()=>[[(()=>{const g=new T.IcosahedronGeometry(1,W.low?2:4),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),q=.84+noise(X*1.7+4,Y*1.7+Z*2.3)*.2+noise(X*4.1+Z*3,Y*4.3)*.07;a.setXYZ(i,a.getX(i)*q*1.25,a.getY(i)*q*.8,a.getZ(i)*q)}g.computeVertexNormals();return g})(),paintMat(strataTex('sh'+th,[p.rock,mixc(p.rock,'#ffffff',.22),mixc(p.rock,'#2f2a35',.22),mixc(p.rock,'#f0d8b0',.3)]))]]),rk,t=>{dm.position.set(t[0],H.H(t[0],t[1])+.05,t[1]);dm.rotation.set(0,t[3],0);dm.scale.setScalar(.45+t[2]*1.5)},tint)}
  // 건물, 소품, 배
  W.fans=[];W.beams=[];placeProps(H,G0,hero,tinted);teeYard(H,G0,tinted);
  // 소품 둘레에 풀이 자라 땅과 이어지게 함
  {const R=rng(H.o.seed*41),l=[];for(const[x,z,r,k]of H.ps){if(k=='balloon'||l.length>(W.low?260:620))continue;const n=Math.min(26,5+r*6|0);for(let i=0;i<n;i++){const a=R()*6.28,q=r*(.82+R()*.4),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(H.H(X,Z)>1.7&&H.cartD(X,Z)>1.6&&H.sandGap(X,Z)>.4&&!(Math.abs(X)<5&&Math.abs(Z)<5))l.push([X,Z,R(),R()*6.28])}}const q=keep('tuft'+th,()=>tufts(C))[0];many([[q[0],q[1]]],l,t=>{dm.position.set(t[0],H.H(t[0],t[1])-.05,t[1]);dm.rotation.set(0,t[3],0);dm.scale.setScalar(.6+t[2]*.55)},tint,.9)}

  // 먼 산: 안개가 낀 붓그림 띠
  W.ring=ringMesh(C,H);G0.add(W.ring);groves(H,G0,hero);clubStuff(H,G0,tinted);
  // 티 마커
  
  // 홀컵과 깃대
  const cup=new T.Mesh(new T.CircleGeometry(CUP,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x22382c}));cup.position.set(H.pin.x,H.pin.y+.03,H.pin.z);const rim=new T.Mesh(new T.RingGeometry(CUP*.96,CUP*1.16,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffffff}));rim.position.set(H.pin.x,H.pin.y+.034,H.pin.z);{const[a,b]=H.grad(H.pin.x,H.pin.z);cup.rotation.set(-b,0,a);rim.rotation.copy(cup.rotation)}
  G0.add(cup,rim);W.flag=new T.Group();W.flag.position.set(H.pin.x,H.pin.y,H.pin.z);const pole=new T.Mesh(G.cyl(.035,.035,3,8).translate(0,1.5,0),new T.MeshBasicMaterial({color:0xffffff}));const fg=new T.PlaneGeometry(1.1,.7,10,3).translate(.55,2.6,0);W.cloth=new T.Mesh(fg,new T.MeshBasicMaterial({color:0xff4d55,side:T.DoubleSide}));W.flag.add(pole,W.cloth);G0.add(W.flag);
  // 퍼팅 격자
  W.grid=new T.Group();W.grid.visible=false;G0.add(W.grid);{const pt=[],co=[],k=new T.Color(),R0=H.o.gr*1.42,inG=(a,b,m=0)=>H.gd(H.gc.x+a,H.gc.z+b)<H.o.gr-m;
    // 이 그린의 실제 높낮이에 맞춰 색을 정함: 홀보다 높으면 주황, 낮으면 파랑
    let up=.05,dn=.05;for(let a=-R0;a<=R0;a+=.5)for(let b=-R0;b<=R0;b+=.5)if(inG(a,b)){const e=H.H(H.gc.x+a,H.gc.z+b)-H.pin.y;up=Math.max(up,e);dn=Math.max(dn,-e)}const mx=Math.max(up,dn),tone=y=>{const e=clamp((y-H.pin.y)/mx,-1,1);return Math.sign(e)*Math.pow(Math.abs(e),.7)};
    {const p=[],c=[],q=(x,z)=>{const y=H.H(x,z),e=tone(y);p.push(x,y+.02,z);k.set(e>0?'#ff6a00':'#0a5cff');c.push(k.r,k.g,k.b,Math.min(.72,Math.abs(e)*.8))};for(let a=-R0;a<R0;a+=.5)for(let b=-R0;b<R0;b+=.5)if(inG(a+.25,b+.25,.4)){const x=H.gc.x+a,z=H.gc.z+b;q(x,z);q(x,z+.5);q(x+.5,z);q(x+.5,z);q(x,z+.5);q(x+.5,z+.5)}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.renderOrder=1;W.grid.add(m)}
    const v=(x,z)=>{const y=H.H(x,z);pt.push(x,y+.03,z);const e=tone(y);k.set(e>0?'#d94a00':'#0046d6');k.lerp(new T.Color('#ffffff'),1-Math.min(1,Math.abs(e)*1.8));co.push(k.r,k.g,k.b)};
    for(let a=-R0|0;a<=R0;a++)for(let b=-R0|0;b<R0;b++){if(inG(a,b)&&inG(a,b+1)){v(H.gc.x+a,H.gc.z+b);v(H.gc.x+a,H.gc.z+b+1)}if(inG(b,a)&&inG(b+1,a)){v(H.gc.x+b,H.gc.z+a);v(H.gc.x+b+1,H.gc.z+a)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pt,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));W.grid.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85})));
    const D=W.dots=[];for(let a=-R0|0;a<R0;a++)for(let b=-R0|0;b<R0;b++)if(inG(a+.5,b,1)){const x=H.gc.x+a+.5,z=H.gc.z+b,s=H.grad(x,z);D.push([x,z,s[0],s[1],Math.random()])}
    const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(new Float32Array(D.length*3),3));W.dotP=new T.Points(dg,new T.PointsMaterial({color:0xfff27a,size:4.5,sizeAttenuation:false}));W.dotP.frustumCulled=false;W.grid.add(W.dotP)}
  W.shore=rkS;gMap.value=LF.tex;landHole(H);gfxHole(H);return H}
// 로비에서는 3D 코스를 숨기고 그림 배경 위에 캐릭터만 세움
// 공 뒤 카메라와 공 사이를 막는 것은 잠깐 숨김
function clearView(x,z,a){const s=Math.sin(a),c=-Math.cos(a),dm=new T.Object3D(),L=[[x-s*10,z-c*10,0],[x+s*5,z+c*5,0]],near=(px,pz,r)=>segNear(L,px,pz).d<r;for(const[m,r]of W.big||[])m.visible=!near(m.position.x,m.position.z,r);
  for(const g of W.inst||[]){const on=[];g.l.forEach((t,i)=>{const px=t.x??t[0],pz=t.x!=null?t.z:t[1];if(Math.abs(px-x)<16&&Math.abs(pz-z)<16&&near(px,pz,g.rad*(t.s||1)))on.push(i)});for(const i of g.off)if(!on.includes(i)){g.set.call(null,g.l[i]);g.dm.updateMatrix();g.m.setMatrixAt(i,g.dm.matrix)}dm.scale.setScalar(0);dm.updateMatrix();for(const i of on)g.m.setMatrixAt(i,dm.matrix);if(on.length||g.off.length)g.m.instanceMatrix.needsUpdate=true;g.off=on}}
function menuStage(on){W.sky.visible=W.sea.visible=W.holeG.visible=!on;W.floor.visible=on;if(on)W.floor.position.set(0,W.H.tee.y+.005,0)}
function tickWorld(dt){W.t+=dt;W.seaU.t.value=W.t;W.sky.position.copy(W.cam.position);for(const f of W.fans||[])f.rotation.z-=dt*(.5+(W.windS||2)*.22);for(const b of W.beams||[])b.rotation.y+=dt*.5;weather(dt);gfxTick(dt);for(const b of W.boats||[]){b.position.y=Math.sin(W.t+b.position.x)*.25-.1+(b.userData.y||0);b.rotation.z=Math.sin(W.t*.8+b.position.z)*.05}
  if(W.cloth){const a=W.cloth.geometry.attributes.position,k=.05+(W.windS||0)*.012;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,Math.sin(x*5-W.t*(4+(W.windS||0)))*k*x)}a.needsUpdate=true;W.flag.rotation.y=W.windA||0;const d=W.cam.position.distanceTo(W.flag.position);W.flag.scale.setScalar(clamp(d/42,1,5.5))}
  if(W.grid&&W.grid.visible){const a=W.dotP.geometry.attributes.position;W.dots.forEach((d,i)=>{const s=Math.hypot(d[2],d[3])||1e-6;d[4]=(d[4]+dt*clamp(s*26,.05,1.6))%1;const u=d[4]-.5;const alongX=Math.abs(d[2])>Math.abs(d[3]);const x=d[0]-(d[2]/s)*u*.95,z=d[1]-(d[3]/s)*u*.95;a.setXYZ(i,x,W.H.H(x,z)+.045,z)});a.needsUpdate=true}
  const P=W.P;for(let i=0;i<W.N;i++)if(P.l[i]>0){P.l[i]-=dt;const j=i*3;P.v[j+1]-=P.g[i]*dt;P.p[j]+=P.v[j]*dt;P.p[j+1]+=P.v[j+1]*dt;P.p[j+2]+=P.v[j+2]*dt;const u=clamp(P.l[i]/P.m[i],0,1);P.d[i*4]=P.s[i]*(.4+.6*u);P.d[i*4+1]=Math.min(1,u*1.8);P.d[i*4+3]+=dt*2;if(P.l[i]<=0)P.d[i*4+1]=0}
  fxTick();const A=W.pts.geometry.attributes;A.position.needsUpdate=A.color.needsUpdate=A.d.needsUpdate=true}
function sunAt(x,y,z){W.sun.target.position.set(x,y,z);W.sun.position.set(x+9,y+18,z+7)}
// 상점 물건 그림을 한 번씩 그려서 저장
const thumbs={};
const thumbId=(cat,k)=>cat+k+(['outfit','acc','emote'].includes(cat)?SAVE.eq.char:'')+(cat=='emote'?SAVE.eq.outfit:'');
// 의상 그림이 아직 안 왔으면 null을 돌려주고, 다음 화면에서 다시 시도
const thumbSkins=(cat,k)=>{const m=q=>CHARS[q]&&CHARS[q].man?'_m':'_f',c=SAVE.eq.char,L=cat=='char'?[k]:cat=='outfit'?[c,k+m(c)]:cat=='acc'?[c]:cat=='emote'?[c,SAVE.eq.outfit+m(c)]:[];return L.flatMap(n=>HEAD3[n]?[n,n+'D',n+'S']:[n+'C']).filter(n=>BODY[n.replace(/[CDS]$/,'')]&&!skinTex(n).ready)};
function thumb(cat,k){const id=thumbId(cat,k);if(thumbs[id])return thumbs[id];if(cat=='trail'||cat=='celeb')return thumbs[id]=fxThumb(cat,k);if(thumbSkins(cat,k).length)return null;
  if(!W.tr){W.tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});W.tr.setSize(200,200);W.ts=new T.Scene();W.ts.add(new T.HemisphereLight(0xffffff,0xd8e8e0,.62));const s=new T.DirectionalLight(0xffffff,.48);s.position.set(2,3,4);W.ts.add(s);W.tc=new T.PerspectiveCamera(30,1,.1,30);W.tc.position.set(0,.25,4.6);W.tc.lookAt(0,0,0)}
  const m=shopModel(cat,k);W.ts.add(m);if(cat=='char'){W.tc.position.set(0,.03,1.18);W.tc.lookAt(0,-.015,0)}else{W.tc.position.set(.3,.25,4.6);W.tc.lookAt(0,0,0)}W.tr.render(W.ts,W.tc);W.ts.remove(m);m.traverse(o=>o.geometry&&o.geometry!==_star&&o.geometry.dispose());return thumbs[id]=W.tr.domElement.toDataURL()}
