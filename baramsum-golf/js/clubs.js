// 골프채: 드라이버, 우드, 아이언, 웨지, 퍼터를 실제 모양으로 만듦. 원점은 손잡이 끝, 샤프트는 -y, 치는 면은 +x
'use strict';
const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x8a8a86});
const shadeC=(c,f)=>'#'+new T.Color(c).multiplyScalar(f).getHexString();
const LIE=.70; // 샤프트와 땅 사이 각도에 맞춰 헤드를 눕힘
// 우드 헤드: 앞은 평평하고 뒤로 둥글게 빠지는 배 모양
function woodGeo(L,H,W){const g=new T.SphereGeometry(1,30,20),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const back=clamp((.35-x)/1.35,0,1);z*=1-.20*back*back;z+=.06*back;y=y>0?y*(1-.42*back*back):Math.max(y,-.55)*.86;x=x>.52?.52+(x-.52)*.16:x;p.setXYZ(i,x*L,y*H,z*W)}g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=20;j++){const a=j*31,b=a+30;const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g}
// 옆에서 본 윤곽(z: 발끝 쪽, y: 위)을 두께만큼 밀어낸 판
function plate(pts,th,bev=.0022){const s=new T.Shape();s.moveTo(...pts[0]);s.splineThru(pts.slice(1).map(q=>new T.Vector2(...q)));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:16});g.rotateY(-PI/2);g.translate(th/2,0,0);return g}
function clubHead(c,kind){const P=[],steel='#cdd4da',dark='#59626b';
  if(kind=='w'||kind=='f'){const k=kind=='w'?1:.80,L=.074*k,H=.040*k,W=.074*k,X=-.018,Z=.040*k;P.push([woodGeo(L,H,W),c.head,[X,H*.62,Z]]);
    // 치는 면과 홈
    const f=X+L*.60;P.push([G.sph(1,22,14),c.edge,[f-.004,H*.60,Z],[.0075,H*.80,W*.80]]);for(let i=-2;i<=2;i++)P.push([G.box(.0016,.0014,W*(1.05-Math.abs(i)*.14)),dark,[f+.0036-Math.abs(i)*.0006,H*.60+i*H*.21,Z]]);
    // 바닥판, 정렬 표시
    P.push([G.sph(1,18,8),steel,[X-.016,H*.17,Z],[L*.60,.006,W*.66]],[G.box(.017,.002,.0032),'#ffffff',[X+L*.24,H*1.60,Z],[1,1,1],[0,0,-.12]],[G.box(.0032,.002,.014),'#ffffff',[X+L*.36,H*1.575,Z],[1,1,1],[0,0,-.18]])}
  else if(kind=='p'){const D=(r,x0,n=18)=>[[x0,-r],[x0,r],...Array.from({length:n-1},(_,i)=>{const t=PI/2-PI*(i+1)/n;return[x0-r*.86*Math.cos(t),r*Math.sin(t)]})],ex=(q,h,y)=>{const s=new T.Shape(q.map(v=>new T.Vector2(v[0],-v[1]))),g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.0018,bevelThickness:.0018,bevelSegments:2});g.rotateX(-PI/2);g.translate(0,y,.034);return g};
    // 반달형 퍼터: 몸체 하나, 앞면 띠, 가운데 정렬선
    P.push([ex(D(.056,.014),.020,.005),c.head],[G.box(.005,.021,.108),c.edge,[.0165,.016,.034]],[G.box(.046,.0016,.0034),'#ffffff',[-.012,.0276,.034]],...[-1,1].map(k=>[G.box(.030,.0016,.0018),dark,[-.004,.0276,.034+k*.013]]))}
  else{const n={i5:0,i7:1,i9:2,pw:3,sw:4}[kind]||0,h=.058+n*.0052,w=.082+n*.001,loft=.30+n*.085,R=[0,0,loft],o=[[-.006,.004],[.018,-.001],[.050,-.002],[w-.006,.004],[w+.002,.022],[w-.004,h*.86],[w-.018,h],[w-.036,h*.86],[.022,h*.50],[.004,.034],[-.007,.022]],i=o.map(([z,y])=>[.012+(z-.0)*.78,.008+y*.74]);
    P.push([plate(o,.0105),steel,[0,.004,.004],[1,1,1],R],[plate(o.map(([z,y])=>[z*.94+.002,Math.min(y,.017)]),.0165),steel,[-.003,.004,.004],[1,1,1],R]);const u=(x,y)=>[x*Math.cos(loft)-y*Math.sin(loft),x*Math.sin(loft)+y*Math.cos(loft)+.004];
    for(let j=0;j<6;j++){const y=.012+j*h*.115,q=u(.0078,y);P.push([G.box(.0014,.0016,.042),dark,[q[0],q[1],.046+j*.0012],[1,1,1],R])}const q=u(-.0085,h*.40);P.push([plate(i,.003,.001),c.head,[q[0]-.002,q[1]-h*.40,.004],[1,1,1],R])}
  return P}
// 각진 헤드의 외곽선이 끊기지 않게 법선을 합친 외곽선용 형태
function hardMesh(parts,mat){const g=bake(parts),m=new T.Mesh(g,mat),o=g.clone(),p=o.attributes.position,n=o.attributes.normal=g.attributes.normal.clone(),M=new Map(),K=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);for(let i=0;i<p.count;i++){const k=K(i),v=M.get(k)||M.set(k,new T.Vector3()).get(k);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}for(let i=0;i<p.count;i++){const v=M.get(K(i)),l=v.length()||1;n.setXYZ(i,v.x/l,v.y/l,v.z/l)}m.castShadow=true;m.add(new T.Mesh(o,lineC));return m}
const lineC=new T.MeshBasicMaterial({color:0x43342f,side:T.BackSide});lineC.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0035;')};
function clubMesh(set,kind){const c=CLUBSETS[set]||CLUBSETS.wood,g=new T.Group();if(c.style&&kind!='p'){g.add(mesh(clubParts(set,kind)));return g}
  const wood=set=='wood',sh=wood?'#c3cad0':c.shaft,gr=wood?'#2d2f33':c.grip,P=[],pt=kind=='p';
  // 그립: 끝이 굵고 아래로 가늘어짐. 고리 무늬와 마개
  P.push([G.cyl(.0165,.0125,.285,16),gr,[0,-.115,0]],[G.sph(.0168,14,8),gr,[0,.027,0],[1,.45,1]],[G.cyl(.0175,.0170,.008,16),c.edge,[0,.018,0]],[G.cyl(.0132,.0128,.007,16),c.edge,[0,-.262,0]]);for(let i=0;i<9;i++){const y=-.005-i*.027,r=.0163-(.004*(-y)/.285);P.push([G.tor(r,.0011),shadeC(gr,1.55),[0,y,0],[1,1,1],[PI/2,0,0]])}
  P.push([G.cyl(.0088,.0066,.69,12),sh,[0,-.60,0]]);for(let i=0;i<5;i++)P.push([G.cyl(.0092-i*.0003,.0092-i*.0003,.004,12),shadeC(sh,.72),[0,-.36-i*.075,0]]);P.push([G.cyl(.0092,.0112,.036,12),pt?'#2d2f33':c.edge,[0,-.930,0]]);
  g.add(hardMesh(P,metal));const h=new T.Group();h.position.set(0,-.985,0);h.rotation.x=LIE;h.add(hardMesh([...clubHead(c,kind),limb([0,.052*Math.cos(LIE),-.052*Math.sin(LIE)],[0,.014,.004],.0105,wood?'#c3cad0':c.edge,.0095)],metal));g.add(h);return g}
