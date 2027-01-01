// 캐릭터, 캐디, 클럽, 의상, 나무, 상점 물건의 3D 모델
'use strict';
const T=window.THREE||{Texture:null},PI=Math.PI;
const G={sph:(r=1,w=18,h=14)=>new T.SphereGeometry(r,w,h),half:r=>new T.SphereGeometry(r,20,12,0,PI*2,0,PI/2),cyl:(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),box:(a,b,c)=>new T.BoxGeometry(a,b,c),cone:(r,h,n=12)=>new T.ConeGeometry(r,h,n),tor:(r,t,a=PI*2)=>new T.TorusGeometry(r,t,8,20,a)};
// 조각: [geometry, 색, [위치], [크기], [회전]]
function bake(parts){const P=[],N=[],C=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();
  for(const[g0,col,p=[0,0,0],s=[1,1,1],r=[0,0,0]]of parts){const g=(g0.index?g0.toNonIndexed():g0.clone());
    m.compose(new T.Vector3(...p),q.setFromEuler(e.set(...r)),new T.Vector3(...(s.length?s:[s,s,s])));g.applyMatrix4(m);
    P.push(g.attributes.position.array);N.push(g.attributes.normal.array);c.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3);C.push(a)}
  const cat=l=>{const o=new Float32Array(l.reduce((a,b)=>a+b.length,0));let i=0;for(const a of l){o.set(a,i);i+=a.length}return o};
  const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(cat(P),3));b.setAttribute('normal',new T.BufferAttribute(cat(N),3));b.setAttribute('color',new T.BufferAttribute(cat(C),3));return b}
const ramp=new T.DataTexture(new Uint8Array([158,158,158,255,196,196,196,255,240,240,240,255,255,255,255,255]),4,1);ramp.minFilter=ramp.magFilter=T.LinearFilter;ramp.needsUpdate=true;
const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp});
const toon2=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide});
const outline=new T.MeshBasicMaterial({color:0x43342f,side:T.BackSide});
outline.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0055;')};
function mesh(parts,line=true,mat=toon){const g=bake(parts),m=new T.Mesh(g,mat);m.castShadow=true;if(line)m.add(new T.Mesh(g,outline));return m}

const CHARS={
 haneul:{name:'하늬',type:'균형형',desc:'무엇이든 고르게 잘해요.',far:1,zone:1,spin:1,skin:'#f7cbad',hair:'#e8754f',hair2:'#f0936c',eye:'#4f8f3f',top:'#f7ecd0',trim:'#3f8f8d',bot:'#3f8f8d',shoe:'#e8b83f',form:'skirt',sock:'#fdfbf4'},
 musoe:{name:'무쇠',type:'장타형',desc:'비거리 +4%. 임팩트 구간은 좁아요.',far:1.035,zone:.82,spin:.9,skin:'#ecab86',hair:'#2f5563',hair2:'#467685',eye:'#5a4a3a',top:'#edbb4e',trim:'#33506b',bot:'#3d5673',shoe:'#e07a63',form:'pants',man:1},
 chorong:{name:'초롱',type:'정확형',desc:'임팩트 구간 +35%. 비거리는 짧아요.',far:0.98,zone:1.35,spin:1.25,skin:'#f1ccc2',hair:'#7dbf9e',hair2:'#9bd2b4',eye:'#3f7a62',top:'#eb9a96',trim:'#fdf8ee',bot:'#ee9d97',shoe:'#f4f1ea',form:'long',sleeve:1,glass:1,inner:'#fdf8ee'},
 bori:{name:'보리',type:'회전형',desc:'회전이 잘 걸려 그린에서 공을 세워요.',far:0.99,zone:1.05,spin:1.5,skin:'#f8cab7',hair:'#8f5433',hair2:'#aa6b42',eye:'#4f8f5a',top:'#62b060',trim:'#f7efd8',bot:'#b99b74',shoe:'#9a6238',form:'skirt',sock:'#f7efd8',style:'braids',freckle:1},
 taeo:{name:'태오',type:'바람형',desc:'바람의 영향을 덜 받아요.',far:1,zone:.95,spin:1,wind:.15,skin:'#f1c2aa',hair:'#c49a57',hair2:'#dcb878',eye:'#7a5a38',top:'#7db9e6',trim:'#fdfaf2',bot:'#efe3c8',shoe:'#4f8fd0',form:'pants',man:1,style:'wavy'},
 solmi:{name:'솔미',type:'퍼팅형',desc:'퍼팅할 때 홀컵이 조금 넓어져요.',far:0.975,zone:1.1,spin:1,cup:.18,skin:'#fbd6ca',hair:'#2b2a2e',hair2:'#47464e',eye:'#5a4434',top:'#cda9d8',trim:'#fdf8ee',bot:'#8c6d97',shoe:'#fdf8ee',form:'long',sleeve:1,inner:'#fdf8ee',style:'hime'},
 gangto:{name:'강토',type:'탈출형',desc:'러프와 벙커에서 비거리가 덜 줄어요.',far:1.015,zone:.9,spin:.95,lie:.35,skin:'#ecb695',hair:'#3f3029',hair2:'#584439',eye:'#5a432f',top:'#cf5142',trim:'#b43f32',bot:'#786949',shoe:'#504339',form:'pants',man:1,style:'crop',beard:1},
 yuna:{name:'유나',type:'행운형',desc:'경기에서 받는 조개가 15% 늘어요.',far:1,zone:1,spin:1.05,coin:.15,skin:'#f8ceb6',hair:'#dd7d8c',hair2:'#efa0aa',eye:'#4f9068',top:'#fbf3d8',trim:'#e08a99',bot:'#dc8595',shoe:'#fdf8ee',form:'skirt',sock:'#fdf8ee',style:'pony'},
 raon:{name:'라온',type:'강타형',desc:'비거리 +5%에 정확도도 지켜요.',far:1.05,zone:1,spin:1,skin:'#f4d5bc',hair:'#a7abb1',hair2:'#d0d4d9',eye:'#5a5f66',top:'#383c4c',trim:'#d9ab48',bot:'#2f3342',shoe:'#d9ab48',form:'pants',man:1,sleeve:1,style:'under'},
 sera:{name:'세라',type:'명중형',desc:'임팩트 구간 +50%.',far:1,zone:1.5,spin:1.2,skin:'#f6d5c2',hair:'#dab25c',hair2:'#f0d186',eye:'#4f906c',top:'#fdfaf2',trim:'#4fa39c',bot:'#3f9a94',shoe:'#fdfaf2',form:'skirt',sock:'#fdfaf2',style:'long'},
 kai:{name:'카이',type:'괴력형',desc:'비거리 +7%, 바람에도 강해요.',far:1.07,zone:.9,spin:1,wind:.1,skin:'#bd7559',hair:'#2b2424',hair2:'#4d3c35',eye:'#6a4a2c',top:'#ee8440',trim:'#2c6c6a',bot:'#306b6b',shoe:'#fdf3df',form:'pants',man:1,style:'top'},
 mir:{name:'미르',type:'기술형',desc:'회전 +60%, 임팩트 +25%, 바람 영향 −15%.',far:1.01,zone:1.25,spin:1.6,wind:.15,skin:'#f5d0bc',hair:'#33507c',hair2:'#4f74a6',eye:'#4a6d8a',top:'#cfe4f2',trim:'#34508c',bot:'#3a5280',shoe:'#eef3f8',form:'long',sleeve:1,style:'highpony'},
 noeul:{name:'노을',type:'챔피언형',desc:'모든 능력이 높은 바람섬의 챔피언.',far:1.045,zone:1.3,spin:1.35,cup:.12,wind:.1,lie:.15,skin:'#f8ceb4',hair:'#d85330',hair2:'#f0804e',eye:'#4f9060',top:'#8f2738',trim:'#e8b84a',bot:'#4a2d3d',shoe:'#d9ab48',form:'skirt',sleeve:1,sock:'#4a2d3d',style:'long'}};
const OUTFITS={
 basic:{name:'기본 골프복',desc:'캐릭터마다 다른 기본 옷.'},
 school:{name:'교복',desc:'남색 재킷과 회청색 하의.',top:'#2f3f6b',trim:'#ffffff',bot:'#8492b4',shoe:'#5a3726',sleeve:1,tie:'#c9433f',inner:'#ffffff'},
 hanbok:{name:'한복',desc:'명절 분위기 한복.',top:'#f3dd86',trim:'#c23a4a',bot:'#cf4a63',shoe:'#ffffff',sleeve:2,form2:'long',hanbok:1},
 winter:{name:'겨울 코트',desc:'하얀 털이 달린 빨간 코트.',top:'#b93a3a',trim:'#fbf7ee',bot:'#5b4438',shoe:'#5b3a2e',sleeve:1,coat:1,fur:1},
 summer:{name:'여름 셔츠',desc:'꽃무늬 셔츠와 흰 하의.',top:'#3f93bd',trim:'#fff0b0',bot:'#fbf4e2',shoe:'#e98a4c',dots:['#fff0b0','#ffffff']},
 sailor:{name:'선원복',desc:'항구에서 입는 하얀 세일러.',top:'#fbfaf4',trim:'#2f5a86',bot:'#2f5a86',shoe:'#2f3f5a',cape:'#2f5a86',tie:'#d8573d'},
 rain:{name:'노란 우비',desc:'비 오는 날에도 라운드.',top:'#f2c53d',trim:'#d79f22',bot:'#5f7f8c',shoe:'#3f8f6b',sleeve:1,coat:1},
 farm:{name:'멜빵바지',desc:'체크 셔츠와 청 멜빵.',top:'#c9573f',trim:'#f3dfb8',bot:'#5478a0',shoe:'#8a5a3a',form2:'pants',straps:1},
 chef:{name:'요리사',desc:'단추 두 줄 조리복.',top:'#fdfcf8',trim:'#c9433f',bot:'#4a5560',shoe:'#2f3538',sleeve:1,buttons:'#c9433f',form2:'pants'},
 party:{name:'파티 정장',desc:'반짝이는 짙은 초록.',top:'#24584d',trim:'#e8c66a',bot:'#1d473f',shoe:'#e8c66a',sleeve:1,form2:'long',buttons:'#e8c66a'},
 wizard:{name:'별빛 로브',desc:'별이 수놓인 남보라 로브.',top:'#4a4787',trim:'#f1d27a',bot:'#3f3c78',shoe:'#6b4a3a',sleeve:2,form2:'long',coat:1,dots:['#f1d27a','#f8ecc0']},
 explorer:{name:'탐험가',desc:'주머니 많은 모래색 옷.',top:'#c9a872',trim:'#7a5a3c',bot:'#8a7350',shoe:'#6b4a30',pockets:1,buttons:'#7a5a3c'}};
const CLUBSETS={
 wood:{name:'나무 클럽',desc:'처음부터 쓰는 기본 클럽.',far:1,zone:1,head:'#9a5f38',edge:'#ead2a4',shaft:'#c98f5a',grip:'#5b3d2c'},
 bolt:{name:'번개 클럽',desc:'비거리 +4%, 임팩트 구간 −15%.',far:1.04,zone:.85,head:'#f2c53d',edge:'#2f3f5a',shaft:'#5a6f9a',grip:'#2f3f5a'},
 needle:{name:'바늘 클럽',desc:'임팩트 구간 +30%.',far:1,zone:1.3,head:'#dfe6ea',edge:'#d9788a',shaft:'#ecb3bd',grip:'#c9566b'},
 bat:{name:'야구방망이',desc:'비거리 +6%, 임팩트 구간 −35%.',far:1.06,zone:.65,style:'bat',head:'#d9a765',edge:'#b93a3a',shaft:'#d9a765',grip:'#3a3634'},
 bamboo:{name:'대나무 클럽',desc:'비거리 −2%, 임팩트 구간 +20%.',far:0.985,zone:1.2,head:'#7fa04a',edge:'#d6e0a0',shaft:'#9cbc62',grip:'#5a6f3a'},
 ice:{name:'얼음 클럽',desc:'비거리 +2%, 임팩트 구간 +10%.',far:1.015,zone:1.1,head:'#a9dbea',edge:'#ffffff',shaft:'#c9e8f0',grip:'#4a86a0'},
 flame:{name:'화산 클럽',desc:'비거리 +7%, 임팩트 구간 −30%.',far:1.07,zone:.7,head:'#c9432f',edge:'#f7b04a',shaft:'#4a3f42',grip:'#2f282a'},
 candy:{name:'사탕 클럽',desc:'임팩트 구간 +15%.',far:1,zone:1.15,style:'candy',head:'#ee8fa0',edge:'#ffffff',shaft:'#fdf3f0',grip:'#c9566b'},
 fish:{name:'얼린 생선',desc:'비거리 +3%, 임팩트 구간 −5%.',far:1.025,zone:.95,style:'fish',head:'#7fa6b8',edge:'#dfe9ea',shaft:'#7fa6b8',grip:'#55707c'},
 carrot:{name:'왕당근',desc:'비거리 +2%.',far:1.02,zone:1,style:'carrot',head:'#e9853a',edge:'#6fa04a',shaft:'#e9853a',grip:'#6fa04a'},
 brolly:{name:'접은 우산',desc:'비거리 +1%, 임팩트 구간 +8%.',far:1.01,zone:1.08,style:'brolly',head:'#3f8f8d',edge:'#f7ecd0',shaft:'#6b4632',grip:'#6b4632'},
 gold:{name:'챔피언 클럽',desc:'비거리 +5%, 임팩트 구간 +15%.',far:1.05,zone:1.15,head:'#e8b83f',edge:'#fff3c4',shaft:'#f3e3ae',grip:'#7a2f2f'}};
const ACC={
 cap:{name:'골프 모자',slot:'hat',desc:'챙이 있는 하얀 모자.'},straw:{name:'밀짚모자',slot:'hat',desc:'넓은 챙이 햇빛을 가려요.'},beanie:{name:'털모자',slot:'hat',desc:'방울이 달린 빨간 모자.'},beret:{name:'베레모',slot:'hat',desc:'화가 같은 분위기.'},crown:{name:'작은 왕관',slot:'hat',desc:'챔피언의 왕관.'},witch:{name:'마법사 모자',slot:'hat',desc:'끝이 살짝 꺾인 모자.'},flowers:{name:'꽃 화관',slot:'hat',desc:'들꽃으로 엮었어요.'},
 shades:{name:'선글라스',slot:'glass',desc:'해변의 필수품.'},round:{name:'동그란 안경',slot:'glass',desc:'얇은 금테 안경.'},goggle:{name:'고글',slot:'glass',desc:'눈보라도 문제없어요.'},monocle:{name:'외알 안경',slot:'glass',desc:'신사의 상징.'},
 bag:{name:'골프 가방',slot:'back',desc:'클럽이 꽂힌 가방.'},pack:{name:'배낭',slot:'back',desc:'탐험용 배낭.'},wings:{name:'하얀 날개',slot:'back',desc:'작은 깃털 날개.'},cape:{name:'빨간 망토',slot:'back',desc:'바람에 펄럭여요.'},kite:{name:'바람개비',slot:'back',desc:'바람섬의 기념품.'},
 scarf:{name:'목도리',slot:'neck',desc:'체크 목도리.'},medal:{name:'금메달',slot:'neck',desc:'반짝이는 메달.'},bow:{name:'나비넥타이',slot:'neck',desc:'격식 있는 자리에.'},lei:{name:'꽃목걸이',slot:'neck',desc:'섬에 온 걸 환영해요.'}};
const BALLS={
 white:{name:'하얀 공',desc:'기본 공.',a:'#ffffff'},yellow:{name:'노란 공',desc:'눈밭에서 잘 보여요.',a:'#ffe14d'},coral:{name:'산호 공',desc:'선명한 산호색.',a:'#ff7a5c'},mint:{name:'민트 공',desc:'시원한 민트색.',a:'#8fe3c8'},melon:{name:'수박 공',desc:'초록 줄무늬.',a:'#4f9a45',b:'#245a2a',p:'stripe'},star:{name:'별 공',desc:'남색 바탕에 금색 별.',a:'#3a4a86',b:'#f6d56a',p:'dot'},berry:{name:'딸기 공',desc:'씨앗이 콕콕.',a:'#e0485a',b:'#fbe3a0',p:'dot'},moon:{name:'달 공',desc:'분화구가 있어요.',a:'#d9dbe2',b:'#a9adbb',p:'dot'},lava:{name:'용암 공',desc:'갈라진 틈이 빛나요.',a:'#3a2f32',b:'#ff8a3c',p:'crack'},gold:{name:'황금 공',desc:'챔피언의 공.',a:'#f0c24a',b:'#fff0b8',p:'stripe'}};
const PETS={
 chick:{name:'삐약',kind:'병아리',skill:'aim',desc:'바람과 경사를 읽고 추천 방향을 보여줘요.'},
 robot:{name:'또르',kind:'로봇',skill:'putt',desc:'퍼팅할 때 공이 갈 길을 그려줘요.'},
 ghost:{name:'몽실',kind:'꼬마 유령',skill:'zone',v:.2,desc:'임팩트 구간을 넓혀줘요.'},
 turtle:{name:'꼬북',kind:'거북이',skill:'lie',v:.35,desc:'러프와 벙커에서 줄어드는 비거리를 덜어줘요.'},
 cat:{name:'나비',kind:'고양이',skill:'coin',v:.2,desc:'경기에서 받는 조개가 늘어요.'},
 otter:{name:'수달이',kind:'수달',skill:'save',desc:'한 홀에 한 번, 물에 빠진 벌타를 없애줘요.'},
 fox:{name:'여우비',kind:'여우',skill:'wind',v:.2,desc:'바람의 영향을 줄여줘요.'},
 penguin:{name:'펭이',kind:'펭귄',skill:'cup',v:.25,desc:'퍼팅할 때 홀컵이 조금 넓어져요.'},
 rabbit:{name:'토리',kind:'토끼',skill:'spin',v:.35,desc:'회전을 더 강하게 걸 수 있어요.'},
 dragon:{name:'꼬마용',kind:'아기 용',skill:'far',v:.02,desc:'비거리가 늘어요.'}};
const CADDIES=PETS;
const PETHATS={none:{name:'없음',desc:'모자를 벗어요.'},ribbon:{name:'리본',desc:'커다란 산호색 리본.'},pcrown:{name:'왕관',desc:'꼬마 왕관.'},pstraw:{name:'밀짚모자',desc:'귀여운 밀짚모자.'},party:{name:'고깔모자',desc:'생일 파티 고깔.'},pflower:{name:'꽃',desc:'들꽃 한 송이.'},pbeanie:{name:'털모자',desc:'방울 털모자.'},phones:{name:'헤드폰',desc:'음악을 좋아해요.'},pcap:{name:'캐디 모자',desc:'진짜 캐디처럼.'}};
const FOODS={cookie:{name:'씨앗 쿠키',desc:'경험치 +15, 친밀도 +4',xp:15,love:4,price:25},grill:{name:'생선구이',desc:'경험치 +45, 친밀도 +8',xp:45,love:8,price:60},cake:{name:'무지개 케이크',desc:'경험치 +120, 친밀도 +20',xp:120,love:20,price:140}};
const TRAILS={
 none:{name:'하얀 궤적',desc:'기본 궤적.',cols:['#ffffff'],shape:0},rainbow:{name:'무지개',desc:'일곱 빛깔 궤적.',cols:['#ff4f5e','#ff9a3c','#ffe14d','#5fdc6a','#4fb7ff','#8d6bff'],shape:0},fire:{name:'불꽃',desc:'타오르는 궤적.',cols:['#ffef8a','#ffb02e','#ff5a2a','#d92b2b'],shape:0},petal:{name:'벚꽃',desc:'꽃잎이 흩날려요.',cols:['#ffc4d8','#ff9cc0','#ffe6ef'],shape:2},star:{name:'별가루',desc:'반짝이는 별이 남아요.',cols:['#fff27a','#ffffff','#ffd23f'],shape:1},bubble:{name:'비눗방울',desc:'방울이 떠올라요.',cols:['#bff4ff','#ffd9fb','#e6ffe0'],shape:3},
 leaf:{name:'나뭇잎',desc:'초록 잎이 날려요.',cols:['#7fb84a','#a9d06a','#5a9440'],shape:2},snowy:{name:'눈송이',desc:'하얀 눈이 내려요.',cols:['#ffffff','#e3f4ff'],shape:0},confet:{name:'색종이',desc:'축제 같은 궤적.',cols:['#d8573d','#f6c550','#3f8f8d','#7d9fd6'],shape:4},gold:{name:'금가루',desc:'은은한 금빛.',cols:['#ffe9a0','#f0c24a','#fff8dc'],shape:0}};
const CELEBS={
 paper:{name:'종이 폭죽',desc:'기본 축하 연출.',cols:['#d8573d','#f6c550','#3f8f8d','#7d9fd6'],shape:4},flower:{name:'벚꽃 비',desc:'하늘에서 꽃잎이 내려요.',cols:['#ffb3cf','#ffd9e6','#ff8fb8'],shape:2},meteor:{name:'별똥별',desc:'별이 쏟아져요.',cols:['#fff27a','#ffffff','#a9e4ff'],shape:1},fireworks:{name:'불꽃놀이',desc:'큰 불꽃이 연달아 터져요.',cols:['#ff4f5e','#ffe14d','#4fb7ff','#c58bff','#7dff9a'],shape:0},
 coins:{name:'금화 분수',desc:'금빛 조각이 솟구쳐요.',cols:['#f0c24a','#ffe9a0','#d99a2a'],shape:0},bubbles:{name:'방울 축제',desc:'커다란 방울이 떠올라요.',cols:['#bff4ff','#ffd9fb','#e6ffe0'],shape:3}};
const ITEMS={
 calm:{name:'바람 잠재우기',desc:'이번 샷의 바람을 10%로.',price:40},power:{name:'파워 드링크',desc:'이번 샷 비거리 +5%.',price:50},wide:{name:'넓은 임팩트',desc:'이번 샷의 임팩트 구간 2배.',price:40},magnet:{name:'자석 홀컵',desc:'이번 샷에 홀컵이 두 배로.',price:60}};
const EMOTES={
 hi:{name:'안녕',say:'안녕!',pose:'wave',free:1},nice:{name:'나이스',say:'나이스 샷!',pose:'cheer',free:1},oops:{name:'앗차',say:'앗차!',pose:'oops',free:1},spin:{name:'빙글 댄스',say:'빙글빙글~',pose:'spin'},wave:{name:'파도 춤',say:'파도를 타요~',pose:'dance'},heart:{name:'하트',say:'고마워 ♥',pose:'heart'},duel:{name:'덤벼',say:'덤벼!',pose:'jump'},bow:{name:'인사',say:'잘 부탁해요',pose:'bow'},cool:{name:'으쓱',say:'이 정도쯤이야',pose:'cool'},pray:{name:'제발',say:'제발 들어가라…',pose:'pray'},
 clap:{name:'짝짝짝',say:'짝짝짝!',pose:'clap',free:1},wow:{name:'우와',say:'우와!',pose:'wow',free:1},laugh:{name:'하하하',say:'하하하!',pose:'laugh'},sad:{name:'속상해',say:'속상해…',pose:'sad',free:1},grr:{name:'분하다',say:'분하다!',pose:'grr'},fight:{name:'파이팅',say:'파이팅!',pose:'fight',free:1},sleepy:{name:'졸려',say:'졸려…',pose:'sleepy'},think:{name:'고민',say:'음…',pose:'think'},sorry:{name:'미안',say:'미안!',pose:'sorry'},gg:{name:'좋은 경기',say:'좋은 경기였어요!',pose:'gg',free:1}};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);

// 매끈한 회전체와 끝이 가늘어지는 머리카락
const lathe=(pts,n=22)=>new T.LatheGeometry((pts[0][1]>pts[pts.length-1][1]?[...pts].reverse():pts).map(([r,y])=>new T.Vector2(Math.max(.001,r),y)),n);
function strand(pts,r,flat=.45,n=10){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),P=[],I=[],m=8,ax=new T.Vector3(),up=new T.Vector3(),sd=new T.Vector3();for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),d=c.getTangent(t),w=r*Math.sin(Math.PI*Math.min(1,.28+t*.72))**.8*(1-t*t*.35);ax.copy(p).setY(p.y*.4).normalize();sd.crossVectors(d,ax).normalize();up.crossVectors(sd,d).normalize();for(let j=0;j<m;j++){const a=j/m*PI*2;P.push(p.x+sd.x*Math.cos(a)*w+up.x*Math.sin(a)*w*flat,p.y+sd.y*Math.cos(a)*w+up.y*Math.sin(a)*w*flat,p.z+sd.z*Math.cos(a)*w+up.z*Math.sin(a)*w*flat)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,a+m,b,b,a+m,b+m)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
const HR=.158; // 머리 반지름. 키 1.86의 약 6분의 1이 머리 길이
const mixHair=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getStyle();
// 머리 액세서리. 기준은 반지름 HR의 머리이고, 실제 머리 크기에 맞춰 옮김
function headExtra(e){const P=[];
  const gl=e.glass!='none'&&e.glass||'';
  if(gl=='round')for(const x of[-1,1])P.push([G.tor(.047,.0045),'#a9803a',[x*.052,.008,.163],[1,1,1],[0,x*.22,0]],[G.cyl(.003,.003,.14,5),'#a9803a',[x*.125,.012,.1],[1,1,1],[PI/2,0,x*.35]]);
  if(gl=='shades')for(const x of[-1,1])P.push([G.sph(.052),'#26303a',[x*.054,.006,.148],[1,.82,.4],[0,x*.25,0]],[G.box(.012,.012,.14),'#d8573d',[x*.135,.012,.085]]);
  if(gl=='goggle')P.push([G.box(.24,.1,.05),'#d8573d',[0,.01,.142]],[G.box(.2,.07,.02),'#9fdcec',[0,.01,.168]],[G.tor(.168,.014),'#2f3f5a',[0,.01,-.005],[.98,1,1.6],[PI/2,0,0]]);
  if(gl=='monocle')P.push([G.tor(.044,.006),'#e8b83f',[.054,.006,.163],[1,1,1],[0,.22,0]],[G.cyl(.002,.002,.16,5),'#e8b83f',[.1,-.09,.14],[1,1,1],[0,0,.1]]);
  if(GLX[gl])P.push(...GLX[gl]());const L=P.splice(0),q=e.hat;
  if(HATX[q])P.push(...HATX[q]());if(q=='cap')P.push([G.half(.182),'#fdfbf4',[0,.045,-.015],[.97,.95,1]],[G.cyl(.15,.16,.014,24),'#fdfbf4',[0,.062,.14],[.95,1,.95],[.12,0,0]],[G.tor(.176,.012),'#3f8f8d',[0,.052,-.015],[.97,1,1.5],[PI/2,0,0]],[star(),'#d8573d',[0,.125,.145],[.35,.35,.5],[-.4,0,0]]);
  if(q=='straw')P.push([G.half(.18),'#e2c078',[0,.05,-.012],[.97,.92,1]],[G.cyl(.33,.345,.014,30),'#ecd092',[0,.062,-.01],[1,1,1],[-.05,0,0]],[G.cyl(.181,.184,.045,24),'#c9543c',[0,.085,-.012],[.97,1,1]]);
  if(q=='beanie')P.push([G.half(.19),'#b93a3a',[0,.03,-.015],[.97,1.05,1]],[G.tor(.183,.028),'#fbf7ee',[0,.045,-.015],[.97,1,1.4],[PI/2,0,0]],[G.sph(.05),'#fbf7ee',[0,.25,-.015]]);
  if(q=='beret')P.push([G.sph(.2),'#8a3b46',[.035,.125,-.03],[1,.42,1],[0,0,-.18]],[G.cyl(.008,.01,.04,6),'#8a3b46',[.05,.215,-.03]]);
  if(q=='crown'){P.push([G.cyl(.105,.095,.06,20),'#e8b83f',[0,.195,-.02]]);for(let i=0;i<7;i++){const a=i/7*PI*2;P.push([G.cone(.024,.065,6),'#e8b83f',[Math.sin(a)*.1,.25,Math.cos(a)*.1-.02]],[G.sph(.012),i%2?'#d8573d':'#5fb0a8',[Math.sin(a)*.1,.288,Math.cos(a)*.1-.02]])}}
  if(q=='witch')P.push([G.cyl(.36,.37,.015,30),'#4a4787',[0,.08,-.015]],[G.cone(.18,.3,18),'#4a4787',[0,.23,-.015]],[G.cone(.075,.2,12),'#5a5798',[.035,.4,-.04],[1,1,1],[-.35,0,-.5]],[G.cyl(.172,.18,.04,22),'#f1d27a',[0,.105,-.015]]);
  if(q=='flowers')for(let i=0;i<13;i++){const a=i/13*PI*2;P.push([G.sph(.027,8,6),['#f0a3b8','#fff3d0','#e98a4c','#c9a6e0'][i%4],[Math.sin(a)*.165,.095+Math.cos(a)*.018,Math.cos(a)*.17-.012]],[G.sph(.02,6,5),'#6fa04a',[Math.sin(a+.24)*.166,.085,Math.cos(a+.24)*.17-.012],[1.4,.6,1]])}
  return{glass:L,hat:P}}
// 등과 목 액세서리. 원점은 가슴뼈, 옛 기준 높이(허리 .965)를 어깨 높이에 맞춤
function bodyExtra(e,J,m){const P=[];
  const b=e.back;if(BACKX[b])P.push(...BACKX[b]());
  if(b=='bag')P.push([G.cyl(.075,.085,.52,16),'#3f8f8d',[.03,.16,-.2],[1,1,1],[.05,0,-.25]],[G.cyl(.08,.08,.04,16),'#f7ecd0',[.093,.41,-.187],[1,1,1],[.05,0,-.25]],...[0,1,2].map(i=>[G.sph(.03),['#9a5f38','#dfe6ea','#d8573d'][i],[.08+i*.035,.49+i*.02,-.2+(i%2)*.03]]),[G.box(.022,.42,.012),'#6b4632',[-.03,.22,.1],[1,1,1],[-.08,0,.65]]);
  if(b=='pack')P.push([G.box(.21,.27,.11),'#8a6a44',[0,.24,-.165]],[G.box(.16,.11,.04),'#a5855a',[0,.18,-.23]],[G.cyl(.04,.04,.24,12),'#5f8f6a',[0,.405,-.165],[1,1,1],[0,0,PI/2]],...[-1,1].map(x=>[G.box(.025,.3,.014),'#6b4f33',[x*.085,.28,.095],[1,1,1],[-.1,0,0]]));
  if(b=='wings')for(const x of[-1,1])for(let i=0;i<5;i++)P.push([G.sph(.06,10,8),i%2?'#f3f0ff':'#ffffff',[x*(.09+i*.055),.36+i*.035-(i>3?.03:0),-.14-i*.012],[.55,1.7-i*.18,.25],[0,x*.3,x*-(.7-i*.12)]]);
  if(b=='cape')P.push([lathe([[.075,.44],[.17,.36],[.21,.1],[.27,-.3],[.31,-.55]],14),'#b93a3a',[0,0,-.03],[1,1,.55],[.08,PI,0]],[G.sph(.022),'#e8b83f',[0,.43,.1]]);
  if(b=='kite'){P.push([G.cyl(.008,.008,.55,6),'#8a5a3a',[.05,.36,-.15],[1,1,1],[0,0,-.2]]);for(let i=0;i<4;i++){const a=i*PI/2+.3;P.push([G.cone(.06,.15,3),['#d8573d','#f6c550','#3f8f8d','#f7ecd0'][i],[.105+Math.cos(a)*.07,.64+Math.sin(a)*.07,-.15],[1,1,.2],[0,0,a-PI/2+.5]])}}
  const n=e.neck;if(NECKX[n])P.push(...NECKX[n]());
  if(n=='scarf')P.push([G.tor(.07,.034),'#c9543c',[0,.455,.005],[1.1,1.1,1.1],[PI/2,0,0]],[G.box(.065,.24,.03),'#c9543c',[.055,.33,.115],[1,1,1],[-.1,0,.1]],[G.box(.066,.03,.034),'#f7ecd0',[.045,.25,.122]],[G.box(.066,.03,.034),'#f7ecd0',[.05,.32,.12]]);
  if(n=='medal')P.push([G.box(.022,.2,.01),'#3f6fa0',[-.03,.36,.1],[1,1,1],[-.12,0,.25]],[G.box(.022,.2,.01),'#3f6fa0',[.03,.36,.1],[1,1,1],[-.12,0,-.25]],[G.cyl(.042,.042,.014,20),'#e8b83f',[0,.25,.125],[1,1,1],[PI/2,0,0]],[star(),'#fff3c4',[0,.25,.132],[.18,.18,.2]]);
  if(n=='bow')for(const x of[-1,1])P.push([G.cone(.034,.065,10),'#b93a3a',[x*.035,.435,.09],[1,1,.6],[0,0,x*PI/2]]);if(n=='bow')P.push([G.sph(.016),'#8a2b2b',[0,.435,.095]]);
  if(n=='lei')for(let i=0;i<16;i++){const a=i/16*PI*2;P.push([G.sph(.026,8,6),['#f0a3b8','#fff3d0','#e98a4c'][i%3],[Math.sin(a)*.1,.4-(Math.cos(a)>0?Math.cos(a)*.1:0),Math.cos(a)*.1+.02]])}
  const dy=J.neck[1]-(m?.50:.475);return P.map(([g,c,p=[0,0,0],s,r])=>[g,c,[p[0],p[1]+dy,p[2]*1.1+J.sz],s,r])}
function limb(a,b,r,col,r2){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),e=new T.Euler().setFromQuaternion(q);
  return[G.cyl(r2||r,r,L,12),col,A.add(B).multiplyScalar(.5).toArray(),[1,1,1],[e.x,e.y,e.z]]}
function clubParts(set,kind){const c=CLUBSETS[set]||CLUBSETS.wood,P=[],L=1,y=c.style;
  if(kind!='p'){
   if(CLUBX[y])return CLUBX[y](c);
   if(y=='bat')return[[G.cyl(.024,.026,.3,10),c.grip,[0,-.1,0]],[G.sph(.042),c.grip,[0,.06,0],[1,.5,1]],[G.cyl(.026,.07,.6,14),c.head,[0,-.55,0]],[G.sph(.07),c.head,[0,-.86,0],[1,.9,1]],[G.cyl(.058,.062,.05,14),c.edge,[0,-.64,0]]];
   if(y=='fish')return[[G.cyl(.02,.02,.25,8),c.grip,[0,-.08,0]],[G.sph(.085),c.head,[0,-.6,0],[.55,4,1]],[G.sph(.07),c.edge,[0,-.62,.035],[.5,3.6,.7]],[G.cone(.1,.14,4),c.head,[0,-.24,0],[.3,1,1]],[G.sph(.014),'#26303a',[.04,-.86,.02]],[G.cone(.05,.12,4),c.grip,[0,-.55,-.1],[.3,1,1],[-1.2,0,0]]];
   if(y=='carrot')return[[G.cone(.075,.8,14),c.head,[0,-.52,0]],...[0,1,2,3].map(i=>[G.tor(.02+i*.014,.004),'#c96a26',[0,-.25-i*.17,0],[1,1,1],[PI/2,0,0]]),[G.sph(.074),c.head,[0,-.92,0],[1,.6,1]],...[-1,0,1].map(x=>[G.sph(.03),c.edge,[x*.03,-.98,0],[.6,1.8,.6],[0,0,x*.5]])];
   if(y=='brolly')return[[G.cyl(.012,.012,1,8),c.shaft,[0,-.45,0]],[G.tor(.045,.013,PI),c.grip,[.045,.03,0]],[lathe([[.012,-.18],[.05,-.3],[.075,-.72],[.03,-.88],[.01,-.9]],10),c.head],[G.tor(.063,.008),c.edge,[0,-.55,0],[1,1,1],[PI/2,0,0]]];
   if(y=='candy')return[[G.cyl(.02,.017,.3,8),c.grip,[0,-.05,0]],...Array.from({length:10},(_,i)=>[G.cyl(.013,.013,.075,8),i%2?c.head:c.shaft,[0,-.23-i*.075,0]]),[G.sph(.062),c.head,[-.012,-.965,.03],[.95,.62,1.15]],[G.tor(.034,.009),c.edge,[-.012,-.932,.03],[1,1.15,1],[PI/2,0,0]]]}
  return P}
const EQ0={hat:'none',glass:'none',back:'none',neck:'none'};
// 펫
const petHat=(k,y,r=1)=>PHATX[k]?PHATX[k](y,r):({none:[],ribbon:[[G.cone(.08,.14,12),'#d8573d',[-.08,y+.04,.02],[1,1,.5],[0,0,-PI/2]],[G.cone(.08,.14,12),'#d8573d',[.08,y+.04,.02],[1,1,.5],[0,0,PI/2]],[G.sph(.035),'#b8432c',[0,y+.04,.03]]],
 pcrown:[[G.cyl(.12,.105,.07,16),'#e8b83f',[0,y+.04,0]],...[0,1,2,3,4].map(i=>[G.cone(.03,.08,6),'#e8b83f',[Math.sin(i*1.257)*.11,y+.1,Math.cos(i*1.257)*.11]])],
 pstraw:[[G.cyl(.26,.27,.015,24),'#ecd092',[0,y,0]],[G.half(.15),'#e2c078',[0,y,0]],[G.cyl(.152,.154,.035,20),'#c9543c',[0,y+.02,0]]],
 party:[[G.cone(.11,.28,16),'#3f8f8d',[0,y+.12,0]],[G.sph(.035),'#f6c550',[0,y+.27,0]],[G.tor(.07,.012),'#f6c550',[0,y+.1,0],[1,1,1],[PI/2,0,0]]],
 pflower:[...[0,1,2,3,4].map(i=>[G.sph(.045,8,6),'#f0a3b8',[.12+Math.sin(i*1.257)*.055,y-.02+Math.cos(i*1.257)*.055,.08],[1,1,.5]]),[G.sph(.035),'#f6c550',[.12,y-.02,.1]]],
 pbeanie:[[G.half(.2),'#b93a3a',[0,y-.05,0]],[G.tor(.19,.03),'#fbf7ee',[0,y-.04,0],[1,1,1],[PI/2,0,0]],[G.sph(.05),'#fbf7ee',[0,y+.17,0]]],
 phones:[[G.tor(.27*r,.022,PI),'#2f3f5a',[0,y-.17,0]],...[-1,1].map(x=>[G.cyl(.075,.075,.06,14),'#d8573d',[x*.27*r,y-.18,0],[1,1,1],[0,0,PI/2]])],
 pcap:[[G.half(.19),'#fdfbf4',[0,y-.05,0]],[G.cyl(.15,.16,.015,18),'#3f8f8d',[0,y-.045,.14],[.9,1,.9]]]}[k]||[]);
function petParts(k){const eye=(x,y,z,r=.036)=>[[G.sph(r),'#2a2523',[x,y,z],[1,1.25,.6]],[G.sph(r*.35),'#ffffff',[x+.01,y+.016,z+r*.55]]],ey=(x,y,z,r)=>[...eye(-x,y,z,r),...eye(x,y,z,r)],blush=(x,y,z)=>[-1,1].map(s=>[G.sph(.04),'#f2a08a',[s*x,y,z],[1,.6,.4]]),ears=(x,y,c,c2,h=.18)=>[-1,1].flatMap(s=>[[G.cone(.08,h,8),c,[s*x,y,0],[1,1,.6],[0,0,-s*.25]],[G.cone(.045,h*.7,8),c2,[s*x,y-.01,.035],[1,1,.4],[0,0,-s*.25]]]),feet=(c)=>[-1,1].map(s=>[G.sph(.06),c,[s*.1,.04,.06],[1,.6,1.4]]);
  if(PETX[k])return PETX[k](ey,blush,ears,feet,(p,r,c)=>[strand(p,r,.9),c]);
  return{
  chick:[[[G.sph(.3,22,16),'#f7cf4a',[0,.32,0],[1,.96,.95]],[G.sph(.17),'#fdf0bd',[0,.25,.16],[1,1,.8]],[G.cone(.065,.11,8),'#e98a3c',[0,.38,.31],[1,1,1],[PI/2,0,0]],...ey(.11,.44,.245),...blush(.19,.36,.21),[strand([[0,.58,0],[.03,.66,0],[.09,.68,.02]],.03),'#e0b02e'],...feet('#e98a3c')],.58,[[G.sph(.13),'#e9b936',[.04,-.07,-.02],[.45,1.1,.8]]],.28,.36],
  robot:[[[G.sph(.27,20,14),'#f3efe4',[0,.42,0],[1.1,.85,.9]],[G.sph(.23),'#2f4a52',[0,.43,.09],[1.02,.68,.75]],[G.sph(.036),'#9df0dc',[-.09,.45,.255],[1,1.4,.5]],[G.sph(.036),'#9df0dc',[.09,.45,.255],[1,1.4,.5]],[G.cyl(.15,.1,.2,16),'#d8705c',[0,.13,0]],[G.cyl(.012,.012,.13,6),'#8a9098',[0,.69,0]],[G.sph(.04),'#f6c550',[0,.77,0]]],.66,[[G.cyl(.06,.06,.06,12),'#d8705c',[0,0,0],[1,1,1],[0,0,PI/2]],[G.sph(.05),'#f3efe4',[.03,-.1,0]]],.31,.42],
  ghost:[[[G.sph(.28,20,14),'#fdfcff',[0,.45,0]],[lathe([[.28,.45],[.3,.3],[.33,.14],[.25,.12]],22),'#fdfcff'],...ey(.1,.47,.245,.04),[G.sph(.03),'#c77a7a',[0,.37,.275],[1,.8,.5]],...blush(.19,.4,.2)],.74,[[G.sph(.08),'#fdfcff',[.03,0,0],[1.2,.8,.8]]],.3,.36],
  turtle:[[[G.half(.31),'#6b8f4a',[0,.17,-.05],[1,.95,1]],[G.tor(.29,.045),'#d9c58a',[0,.18,-.05],[1,1,1.2],[PI/2,0,0]],...[0,1,2,3,4,5].map(i=>[G.sph(.075,8,6),'#8fb062',[Math.sin(i*1.05)*.19,.36,Math.cos(i*1.05)*.19-.05],[1,.5,1]]),[G.sph(.17),'#a9cf7a',[0,.36,.27]],...ey(.075,.4,.41),...blush(.12,.33,.39),...[[-.2,.16],[.2,.16],[-.2,-.22],[.2,-.22]].map(([x,z])=>[G.sph(.075),'#a9cf7a',[x,.07,z],[1,.9,1.2]])],.53,[[G.sph(.02),'#a9cf7a',[0,0,0]]],.2,.1],
  cat:[[[G.sph(.2),'#f0a95a',[0,.2,-.02],[1,1.05,.95]],[G.sph(.11),'#fdf3df',[0,.2,.11],[1,1.1,.7]],[G.sph(.24,20,14),'#f0a95a',[0,.5,.02],[1.08,.92,.95]],[G.sph(.1),'#fdf3df',[0,.43,.19],[1.2,.75,.6]],...ears(.15,.73,'#f0a95a','#f7c6b0'),...ey(.1,.52,.225),[G.sph(.02),'#d9705c',[0,.46,.265]],...[-1,0,1].map(i=>[G.box(.018,.07,.02),'#c97f36',[i*.05,.69,.12]]),[strand([[0,.12,-.18],[.12,.2,-.32],[.08,.42,-.36],[.16,.52,-.34]],.04,1),'#e0954a'],...feet('#fdf3df')],.72,[[G.sph(.055),'#f0a95a',[0,-.08,.04],[.9,1.6,1]]],.18,.3],
  otter:[[[G.sph(.21),'#8a6244',[0,.23,0],[1,1.2,.95]],[G.sph(.15),'#dcc09a',[0,.22,.1],[1,1.2,.7]],[G.sph(.22,20,14),'#8a6244',[0,.55,.02],[1.05,.92,.95]],[G.sph(.12),'#ead2ae',[0,.49,.16],[1.25,.8,.7]],[G.sph(.035),'#3a2a22',[0,.53,.255],[1.2,.8,.6]],...ey(.1,.59,.205),[G.sph(.05),'#7a5438',[-.18,.68,0]],[G.sph(.05),'#7a5438',[.18,.68,0]],[strand([[0,.1,-.15],[.05,.05,-.32],[.12,.1,-.46]],.075,.7),'#7a5438'],...feet('#7a5438')],.75,[[G.sph(.055),'#7a5438',[0,-.09,.05],[.9,1.7,1]]],.19,.36],
  fox:[[[G.sph(.19),'#d9743f',[0,.2,0],[1,1.05,.95]],[G.sph(.11),'#fbf0de',[0,.21,.11],[1,1.1,.7]],[G.sph(.23,20,14),'#d9743f',[0,.5,.02],[1.1,.88,.92]],[G.cone(.11,.18,12),'#fbf0de',[0,.45,.24],[1.2,1,.8],[PI/2,0,0]],[G.sph(.026),'#3a2a22',[0,.455,.335]],...ears(.16,.74,'#d9743f','#3a2a22',.24),...ey(.11,.53,.2),[strand([[0,.12,-.15],[.16,.14,-.34],[.24,.36,-.4]],.1,.9),'#d9743f'],[G.sph(.07),'#fbf0de',[.25,.4,-.4]],...feet('#5a3a2a')],.72,[[G.sph(.052),'#5a3a2a',[0,-.09,.04],[.9,1.6,1]]],.17,.3],
  penguin:[[[G.sph(.27,20,16),'#3f5f7a',[0,.34,0],[1,1.22,.95]],[G.sph(.2),'#fbf8ef',[0,.3,.1],[1,1.2,.88]],[G.sph(.13),'#fbf8ef',[-.075,.5,.13],[1,.9,.8]],[G.sph(.13),'#fbf8ef',[.075,.5,.13],[1,.9,.8]],...ey(.085,.51,.235),[G.cone(.05,.1,8),'#e9a23c',[0,.44,.27],[1.3,1,.7],[PI/2,0,0]],...blush(.16,.43,.2),...feet('#e9a23c')],.67,[[G.sph(.1),'#3f5f7a',[.03,-.1,0],[.4,1.4,.8]]],.25,.42],
  rabbit:[[[G.sph(.19),'#f6ece0',[0,.2,0],[1,1.05,.95]],[G.sph(.22,20,14),'#f6ece0',[0,.48,.02],[1.05,.95,.95]],...[-1,1].flatMap(s=>[[G.sph(.065),'#f6ece0',[s*.09,.8,-.01],[.9,2.5,.6],[0,0,-s*.12]],[G.sph(.04),'#f2b3b0',[s*.09,.8,.022],[.8,2.6,.4],[0,0,-s*.12]]]),...ey(.1,.5,.205),[G.sph(.02),'#e08a8a',[0,.44,.235]],...blush(.15,.42,.18),[G.sph(.08),'#ffffff',[0,.16,-.2]],...feet('#f6ece0')],.69,[[G.sph(.05),'#f6ece0',[0,-.08,.05],[.9,1.6,1]]],.17,.3],
  dragon:[[[G.sph(.2),'#5fa88f',[0,.22,0],[1,1.1,1]],[G.sph(.14),'#f3e3b0',[0,.21,.1],[1,1.15,.7]],[G.sph(.23,20,14),'#5fa88f',[0,.53,.02],[1.05,.92,.95]],[G.sph(.12),'#6fb89f',[0,.46,.18],[1.25,.75,.8]],...ey(.105,.57,.2),...[-1,1].map(s=>[G.cone(.035,.13,8),'#f3e3b0',[s*.1,.76,-.02],[1,1,1],[-.3,0,-s*.25]]),...[0,1,2].map(i=>[G.cone(.045,.09,4),'#e98a4c',[0,.66-i*.2,-.17-(i==1?.03:0)],[.5,1,1],[-1.1,0,0]]),[strand([[0,.12,-.15],[0,.06,-.34],[.1,.12,-.48]],.07,1),'#5fa88f'],...feet('#5fa88f')],.76,[[G.sph(.13),'#e98a4c',[.09,.05,-.12],[1.3,.8,.12],[0,.5,.5]]],.14,.4]}[k]}
function makeCaddy(k,hat){if(!has(PETS,k))k='chick';const g=new T.Group(),b=new T.Group();g.add(b);const[parts,hy,wing,wx,wy]=petParts(k);b.add(mesh([...parts,...petHat(hat,hy,k=='turtle'?.75:1)]));const ws=[];
  for(const x of[-1,1]){const w=new T.Group();w.position.set(x*wx,wy,0);w.scale.x=x;w.add(mesh(wing,true,toon2));b.add(w);ws.push([w,x])}
  let t=Math.random()*9;const fly=['chick','robot','ghost','dragon'].includes(k),api={g,k,mood:'',mt:0,react(m){api.mood=m;api.mt=1.8},update(dt){t+=dt;api.mt-=dt;const m=api.mt>0?api.mood:'';b.rotation.set(0,0,Math.sin(t*1.3)*.05);b.position.y=fly?.5+Math.sin(t*2)*.08:Math.abs(Math.sin(t*1.7))*.03;let f=.5+Math.sin(t*(k=='chick'||k=='dragon'?14:3))*.4;
    if(m=='happy'){b.position.y+=Math.abs(Math.sin(t*9))*.3;b.rotation.y=Math.sin(t*4.5)*.7;f=1.4+Math.sin(t*20)*.5}if(m=='sad'){b.rotation.x=.35;b.position.y*=.6;f=0}if(m=='eat'){b.rotation.x=.12+Math.sin(t*16)*.12}
    for(const[w,x]of ws)w.rotation.z=x*f}};return api}

// 나무와 소품
function treeGeo(ck,v){
  if(ck=='cherry'){const P=[limb([0,0,0],[.15,1.7,0],.34,'#7a5444',.24),limb([.1,1.5,0],[-1,3.2,.3],.2,'#7a5444',.12),limb([.12,1.6,0],[1.1,3.3,-.3],.2,'#7a5444',.12)];[[0,4.3,0,1.6],[-1.4,3.6,.4,1.2],[1.5,3.8,-.3,1.25],[.3,3.5,1.2,1.05],[-.2,3.7,-1.3,1.1],[.6,5.1,.2,1]].forEach(([x,y,z,r],i)=>P.push([G.sph(r,12,9),['#f4b6c8','#f9cbd8','#eea3ba'][(i+v)%3],[x,y,z],[1,.78,1]]));return bake(P)}
  if(ck=='desert'){if(v<2){const c=v?'#6f9450':'#5f8a4e',P=[limb([0,0,0],[0,4.2,0],.42,c,.36),[G.sph(.37),c,[0,4.2,0]]];for(const[x,y,h]of v?[[1,1.6,1.5],[-1,2.2,1.2]]:[[1.05,2.1,1.6]])P.push(limb([0,y,0],[x,y+.1,0],.26,c,.26),[G.sph(.27),c,[x,y+.1,0]],limb([x,y+.1,0],[x,y+h,0],.25,c,.22),[G.sph(.23),c,[x,y+h,0]]);P.push([G.sph(.14),'#e58fa0',[0,4.6,0]]);return bake(P)}
    return bake([[new T.DodecahedronGeometry(1.7,0),'#b5613d',[0,1,0],[1.2,1.2,1]],[new T.DodecahedronGeometry(1.2,0),'#c97a4e',[1.3,.6,.6],[1,1,1.2]],[new T.DodecahedronGeometry(1.2,0),'#d08a5a',[-.2,2.5,0],[1.3,.7,1]]])}
  if(ck=='volcano'){if(v==2)return bake([[new T.DodecahedronGeometry(1.6,0),'#4a3f42',[0,.9,0],[1.1,1.4,1]],[new T.DodecahedronGeometry(1,0),'#5c4f50',[1.3,.5,.4]],[G.box(.12,1.7,.08),'#ff8a3c',[.5,1,1.3],[1,1,1],[.2,0,.5]]]);ck='beach';v+=1}
  if(ck=='beach'){const P=[];let x=0,y=0;for(let i=0;i<7;i++){const nx=x+.06+i*.045,ny=y+.95;P.push(limb([x,y,0],[nx,ny,0],.26-i*.018,i%2?'#a8794b':'#b98a58',.2-i*.018));x=nx;y=ny}
    for(let i=0;i<9;i++){const a=i/9*PI*2+v,c=i%2?'#3f8a3c':'#66a845';let px=x,py=y,d=0;for(let s=0;s<4;s++){const d2=d+.85,ny=y+.45*Math.sin(d2*.9)-.1*d2*d2*.75;P.push([G.sph(.3,8,6),c,[x+Math.cos(a)*(d+.42),(py+ny)/2,Math.sin(a)*(d+.42)],[1.75,.16,1.15-s*.2],[0,-a,Math.atan2(ny-py,.85)]]);py=ny;d=d2}}
    P.push([G.sph(.2),'#7a4c2a',[x+.2,y-.15,.1]],[G.sph(.2),'#8a5932',[x-.15,y-.18,.15]]);return bake(P)}
  if(ck=='forest'){const cap=['#d8653f','#8f64b8','#e3a23e'][v],P=[[G.cyl(.34,.55,5.4,12),'#f5e6d3',[0,2.7,0]],[G.half(2.1),cap,[0,5.1,0],[1,.72,1]],[G.cyl(2.08,1.2,.3,24),'#ffe9d6',[0,4.98,0]]];
    for(let i=0;i<9;i++){const a=i*2.4,r=.35+.17*i;const y=Math.sqrt(Math.max(0,1-r*r/4.41))*2.1*.72;P.push([G.sph(.27,10,8),'#fff6ea',[Math.cos(a)*r,5.1+y,Math.sin(a)*r],[1,.4,1],[Math.sin(a)*r*.45,0,-Math.cos(a)*r*.45]])}
    P.push([G.cyl(.12,.16,1.1,8),'#f5e6d3',[.9,.55,.3]],[G.half(.55),cap,[.9,1,.3],[1,.75,1]]);return bake(P)}
  const P=[[G.cyl(.3,.4,1.6,8),'#7a5640',[0,.8,0]]];for(let i=0;i<4;i++){const r=2.05-i*.45,y=2.1+i*1.45;P.push([G.cone(r,2.1,10),i%2?'#4d8577':'#40776b',[0,y,0]],[G.cone(r*.82,1.2,10),'#f7fcff',[0,y+.52,0],[1,1,1]])}return bake(P)}
function propGeo(k){
  if(k.startsWith('bush')){const sn=k=='bushsnow',fl=k=='bushbeach'||k=='bushvolcano'||k=='bushdesert'?['#f07a5a','#ffd9a0']:['#e58fb0','#f3c9e0'],P=[];[[0,0,.62],[.55,.1,.45],[-.5,.05,.5],[.1,-.5,.45],[-.1,.5,.48]].forEach(([x,z,r],i)=>P.push([G.sph(r,10,8),sn?(i%2?'#5f8a78':'#4d7a6a'):(i%2?'#4f8f3e':'#3f7d38'),[x,r*.55,z],[1,.85,1]],...(sn?[[G.sph(r*.9,10,8),'#fafdff',[x,r*.78,z],[1,.62,1]]]:[0,1,2].map(j=>{const a=i*1.9+j*2.1;return[G.sph(.085,6,5),fl[(i+j)%2],[x+Math.cos(a)*r*.7,r*.55+r*.62,z+Math.sin(a)*r*.7]]}))));return bake(P)}
  if(k=='mill'){const lat=(i)=>{const a=i*PI/2+.3,s=Math.sin(a),c=Math.cos(a),o=[[G.box(.2,5.6,.16),'#8a5f3f',[-s*2.8,c*2.8,0],[1,1,1],[0,0,a]],[G.box(1.35,4.1,.05),i%2?'#f4e8cc':'#ecdcb6',[-s*3.3+c*.72,c*3.3+s*.72,0],[1,1,1],[0,0,a]]];for(let j=0;j<6;j++)o.push([G.box(1.4,.07,.1),'#a97c54',[-s*(1.5+j*.75)+c*.72,c*(1.5+j*.75)+s*.72,.02],[1,1,1],[0,0,a]]);for(const w of[.4,.9,1.38])o.push([G.box(.06,4.1,.1),'#a97c54',[-s*3.3+c*w,c*3.3+s*w,.02],[1,1,1],[0,0,a]]);return o},R=rng(4),st=[];for(let i=0;i<34;i++){const a=R()*6.28,y=.4+R()*7,r=2.62-y*.1;st.push([G.box(.55,.24,.06),i%2?'#e3d3b6':'#d5c3a4',[Math.sin(a)*r,y,Math.cos(a)*r],[1,1,1],[0,a,0]])}
    const win=(a,y)=>{const r=2.62-y*.1;return[[G.sph(.42),'#7a4f38',[Math.sin(a)*r,y,Math.cos(a)*r],[.85,1.2,.35],[0,a,0]],[G.sph(.3),'#ffe3a0',[Math.sin(a)*(r+.08),y,Math.cos(a)*(r+.08)],[.8,1.2,.35],[0,a,0]]]};
    return{base:bake([[lathe([[2.85,-.4],[2.62,1],[2.1,5],[1.75,8.6],[1.6,8.9]],20),'#f7eedb'],...st,[G.cyl(3,3.2,.5,18),'#b7a58c',[0,0,0]],[G.cyl(2.05,2.15,.3,20),'#9a6a47',[0,8.7,0]],[G.cone(2.35,1.5,20),'#c9543c',[0,9.55,0]],[G.cone(1.7,1.9,20),'#d8684a',[0,10.35,0]],[G.cone(.95,1.7,16),'#c04a34',[0,11.4,0]],[G.sph(.16),'#f6c550',[0,12.35,0]],[G.box(1.25,2,.4),'#8a5a3a',[0,1,2.55],[1,1,1],[-.08,0,0]],[G.cyl(.62,.62,.42,16),'#8a5a3a',[0,2,2.5],[1,1,1],[PI/2,0,0]],[G.tor(.74,.13,PI),'#c9543c',[0,2,2.68]],...win(.5,4),...win(-.6,5.6),...win(2.6,4.5),[G.cyl(.18,.18,1.5,8),'#6b4632',[0,8.4,2.2],[1,1,1],[PI/2,0,0]]]),fan:bake([[G.sph(.34),'#a97c54',[0,0,.1]],...[0,1,2,3].flatMap(lat)])}}
  if(k=='cabin')return bake([[G.box(6,3.4,5),'#a86a45',[0,1.7,0]],[G.box(4.6,.45,6.4),'#ffffff',[-1.75,4.3,0],[1,1,1],[0,0,.75]],[G.box(4.6,.45,6.4),'#ffffff',[1.75,4.3,0],[1,1,1],[0,0,-.75]],[G.cyl(2.6,2.6,4.9,3),'#8f5636',[0,3.6,0],[1,1,1],[PI/2,0,PI]],[G.box(1.2,2.1,.2),'#5b3726',[0,1.05,2.55]],[G.box(1.1,1,.2),'#ffdf6b',[-1.9,1.9,2.52]],[G.box(1.1,1,.2),'#ffdf6b',[1.9,1.9,2.52]],[G.box(.9,2.2,.9),'#8f98a8',[1.7,5.1,-1]],[G.box(1.1,.3,1.1),'#ffffff',[1.7,6.3,-1]]]);
  if(k=='parasol'){const P=[[G.cyl(.06,.06,2.6,8),'#ffffff',[0,1.3,0]]];for(let i=0;i<8;i++)P.push([new T.ConeGeometry(1.7,.8,2,1,true,i*PI/4,PI/4),i%2?'#ffffff':'#ff5a5f',[0,2.7,0]]);P.push([G.box(.8,.12,2),'#17b3a6',[1.5,.35,0],[1,1,1],[.15,0,0]]);return bake(P)}
  if(k=='snowman')return bake([[G.sph(.8),'#ffffff',[0,.7,0]],[G.sph(.58),'#ffffff',[0,1.75,0]],[G.sph(.43),'#ffffff',[0,2.55,0]],[G.cone(.08,.4,8),'#ff8a2b',[0,2.55,.55],[1,1,1],[PI/2,0,0]],[G.sph(.055),'#2a2030',[-.15,2.68,.38]],[G.sph(.055),'#2a2030',[.15,2.68,.38]],[G.tor(.43,.12),'#d9343f',[0,2.15,0],[1,1,1],[PI/2,0,0]],[G.cyl(.3,.3,.45,14),'#24324a',[0,3.1,0]],[G.cyl(.48,.48,.06,14),'#24324a',[0,2.9,0]]]);
  if(k=='lantern')return bake([[G.cyl(.08,.12,2.6,8),'#6b4a5e',[0,1.3,0]],[G.box(.9,.08,.08),'#6b4a5e',[.35,2.6,0]],[G.sph(.34),'#ffe07a',[.7,2.15,0],[1,1.15,1]],[G.cyl(.2,.26,.12,10),'#6b4a5e',[.7,2.52,0]]]);
  if(k=='rock')return bake([[new T.DodecahedronGeometry(1,0),'#b5613d',[0,.4,0],[1.3,.9,1]],[new T.DodecahedronGeometry(.6,0),'#d08a5a',[1,.2,.3]],[G.sph(.4,8,6),'#6f9450',[-.9,.3,.5],[1,1.1,1]]]);
  if(k=='stone')return bake([[G.box(.7,.18,.7),'#a59c92',[0,.09,0]],[G.cyl(.16,.2,.8,8),'#b5aca0',[0,.55,0]],[G.box(.6,.42,.6),'#c4bbae',[0,1.15,0]],[G.box(.36,.26,.62),'#ffe3a0',[0,1.15,0]],[G.cone(.6,.34,4),'#8f867c',[0,1.53,0],[1,1,1],[0,PI/4,0]]]);
  if(k=='vent')return bake([[G.cone(1,1,9),'#4a3f42',[0,.4,0]],[G.cyl(.32,.4,.12,9),'#ff8a3c',[0,.86,0]],[new T.DodecahedronGeometry(.5,0),'#5c4f50',[1,.2,.2]]]);
  if(k=='boat')return bake([[G.sph(1.6,14,8),'#ffffff',[0,.3,0],[.55,.45,1.7]],[G.box(.9,.2,2.6),'#c98a55',[0,.9,0]],[G.cyl(.07,.07,5,6),'#8a5a3a',[0,3,.2]],[new T.ConeGeometry(1.7,4,3),'#ff7a4f',[0,3.4,-.55],[.05,1,1]]])}

// 상점 물건 그림에 쓰는 모형
const ballTex={};
function ballMat(k){if(ballTex[k])return ballTex[k];const b=BALLS[k]||BALLS.white,c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),R=rng(7);g.scale(8,8);g.fillStyle=b.a;g.fillRect(0,0,128,64);if(b.draw)b.draw(g,R);if(b.b){g.fillStyle=g.strokeStyle=b.b;if(b.p=='stripe')for(let i=0;i<8;i++)g.fillRect(i*16,0,6,64);if(b.p=='dot')for(let i=0;i<34;i++){g.beginPath();g.arc(R()*128,8+R()*48,k=='moon'?2+R()*4:2,0,7);g.fill()}if(b.p=='crack'){g.lineWidth=2.5;for(let i=0;i<9;i++){let x=R()*128,y=0;g.beginPath();g.moveTo(x,y);while(y<64){x+=R()*18-9;y+=9;g.lineTo(x,y)}g.stroke()}}}
  // 딤플: 공 전체에 고르게, 위도에 따라 가로를 늘려 어디서나 동그랗게 보이게 함
  g.setTransform(1,0,0,1,0,0);const N=b.draw?150:210;g.globalAlpha=b.draw?.6:1;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,la=Math.acos(y),lo=(i*2.39996)%(2*PI),sx=1/Math.max(.12,Math.sin(la)),px=lo/(2*PI)*1024,py=la/PI*512,r=14;for(const ox of[-1024,0,1024]){if(px+ox<-r*sx||px+ox>1024+r*sx)continue;g.save();g.translate(px+ox,py);g.scale(sx,1);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='rgba(74,62,92,.17)';g.fill();g.beginPath();g.arc(1.6,2.4,r*.80,0,7);g.fillStyle='rgba(255,255,255,.34)';g.fill();g.restore()}}
  // 굴러가는 게 보이도록 정렬선 하나
  if(!b.b&&!b.draw){g.strokeStyle=k=='white'||k=='yellow'?'#d9583f':'#fff8e8';g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(300,256);g.lineTo(724,256);g.stroke();g.beginPath();g.moveTo(0,256);g.lineTo(60,256);g.moveTo(964,256);g.lineTo(1024,256);g.stroke();g.fillStyle=g.strokeStyle;for(const x of[150,874]){g.beginPath();g.ellipse(x,256,22,22,0,0,7);g.fill()}}
  g.globalAlpha=1;const tx=new T.CanvasTexture(c);tx.wrapS=T.RepeatWrapping;tx.anisotropy=8;const mt=new T.MeshBasicMaterial({map:tx});
  // 명암은 그림처럼 두 단으로: 해 쪽은 밝게, 아래는 보랏빛 그늘과 잔디 반사
  mt.onBeforeCompile=s=>{s.vertexShader='varying vec3 vBN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBN=normalize(mat3(modelMatrix)*normal);');s.fragmentShader='varying vec3 vBN;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 bn=normalize(vBN);float bl=dot(bn,normalize(vec3(.45,.80,.40)));
    vec3 sh=mix(vec3(.85,.82,.91),vec3(.84,.90,.72),smoothstep(-.2,-.95,bn.y));
    diffuseColor.rgb*=mix(sh,vec3(1.,.985,.95),smoothstep(-.20,-.10,bl));diffuseColor.rgb*=mix(1.,.93,smoothstep(.62,.50,bl)*step(.10,bl));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),smoothstep(.955,.975,bl)*.85);`)};
  return ballTex[k]=mt}
function shopModel(cat,k){const g=new T.Group(),E={...SAVE.eq};
  if(cat=='char'){const c=makeChar({...EQ0,char:k});c.pose='none';c.update(0);c.g.position.y=-1.69;c.head.rotation.set(0,-.16,.03);g.add(c.g)}
  if(cat=='outfit'){const c=makeChar({...EQ0,char:E.char,outfit:k});c.pose='none';c.update(0);c.g.position.y=-1.16;c.g.scale.setScalar(1.22);g.add(c.g)}
  if(cat=='acc'){const a=ACC[k],c=makeChar({...EQ0,char:E.char,[a.slot]:k});c.pose='none';c.update(0);const z=a.slot=='back'?[1.5,-2.0]:[3.1,a.slot=='neck'?-4.6:-5.25];c.g.scale.setScalar(z[0]);c.g.position.y=z[1];if(a.slot=='back')c.g.rotation.y=PI+.45;g.add(c.g)}
  if(cat=='club'){const m=clubMesh(k,'w');m.scale.setScalar(2.5);m.position.set(-.72,1.72,0);m.rotation.set(-.35,-.55,.42);g.add(m)}
  if(cat=='caddy'){const c=makeCaddy(k,'none');c.update(0);c.g.scale.setScalar(['chick','robot','ghost','dragon'].includes(k)?1.9:2);c.g.position.y=['chick','robot','ghost','dragon'].includes(k)?-1.75:-.95;c.g.rotation.y=.25;g.add(c.g)}
  if(cat=='pethat'){const m=mesh([...petHat(k,.1),[G.sph(.24),'#fdf3df',[0,-.14,0],[1,.8,1]]]);m.scale.setScalar(2.6);m.rotation.set(.2,.3,0);g.add(m)}
  if(cat=='ball'){const m=new T.Mesh(new T.SphereGeometry(.85,30,22),ballMat(k));m.rotation.set(.3,.5,.2);g.add(m)}
  if(cat=='food'){const P={cookie:[[G.cyl(.7,.7,.2,24),'#d9a860',[0,0,0]],...[0,1,2,3,4,5].map(i=>[G.sph(.09),'#7a4f33',[Math.sin(i*1.9)*.4,.11,Math.cos(i*1.9)*.4],[1,.6,1]])],grill:[[G.sph(.32),'#c98a4c',[0,.1,0],[2.2,.7,1]],[G.cone(.3,.35,4),'#a86a36',[-.85,.1,0],[1,1,.4],[0,0,-PI/2]],[G.sph(.05),'#2a2523',[.5,.18,.24]],...[-.2,.05,.3].map(x=>[G.box(.05,.3,.5),'#7a4a28',[x,.17,.08],[1,1,1],[.2,0,.3]]),[G.cyl(1,.8,.1,26),'#fdf8ee',[0,-.2,0],[1,1,.65]]],cake:[...['#d8573d','#f0a04c','#f6d765','#7db553','#5fa8c0'].map((c,i)=>[G.cyl(.62,.62,.17,24),c,[0,-.4+i*.17,0]]),[G.cyl(.64,.64,.08,24),'#fffaf0',[0,.41,0]],[G.sph(.12),'#d8573d',[0,.52,0]]]}[k]||X3[k],m=mesh(P);m.rotation.set(.55,.3,0);m.scale.setScalar(1.15);g.add(m)}
  if(cat=='trail'||cat=='celeb'){const d=(cat=='trail'?TRAILS:CELEBS)[k],P=[];const sh=d.shape;const one=(c,p,s,a)=>sh==1?[star(),c,p,[s*1.5,s*1.5,s*1.5],[0,0,a]]:sh==2?[G.sph(.1),c,p,[s*1.5,s*.8,s*.3],[0,0,a]]:sh==4?[G.box(.16,.1,.02),c,p,[s,s,s],[a,a,a]]:[G.sph(.1),c,p,[s,s,s]];
    if(cat=='trail'){for(let i=0;i<16;i++){const u=i/16;P.push(one(d.cols[k=='rainbow'?Math.min(5,(u*6)|0):i%d.cols.length],[-.95+u*1.6,-.6+Math.sin(u*2.1)*1.05+(sh?((i*7)%5-2)*.05:0),0],.35+u*1.05,i))}P.push([G.sph(.24),'#ffffff',[.78,.3,.05]])}
    else for(let i=0;i<26;i++){const a=i*2.4,r=.17*Math.sqrt(i)+.1;P.push(one(d.cols[i%d.cols.length],[Math.cos(a)*r,Math.sin(a)*r,(i%3)*.1],.75+(i%3)*.3,i))}
    g.add(mesh(P,false))}
  if(cat=='item'){const P={calm:[[G.sph(.36),'#dff6ff',[-.3,-.1,0]],[G.sph(.45),'#ffffff',[.12,.05,0]],[G.sph(.3),'#dff6ff',[.52,-.12,0]],[G.sph(.04),'#2a4a66',[0,.06,.44],[1.8,.5,1]],[G.sph(.04),'#2a4a66',[.28,.06,.42],[1.8,.5,1]],[G.tor(.05,.015,PI),'#2a4a66',[.14,-.08,.45],[1,1,1],[0,0,PI]]],
      power:[[G.cyl(.36,.36,1.1,20),'#ff5a5f',[0,-.1,0]],[G.cyl(.37,.37,.35,20),'#ffd23f',[0,-.1,0]],[G.cyl(.28,.36,.12,20),'#dfe6ee',[0,.5,0]],[star(),'#ffffff',[0,-.1,.38],[2,2,1.5]]],
      wide:[[G.cyl(.7,.7,.12,28),'#ffffff',[0,0,0],[1,1,1],[PI/2,0,0]],[G.cyl(.52,.52,.14,28),'#ff5a5f',[0,0,.01],[1,1,1],[PI/2,0,0]],[G.cyl(.34,.34,.16,28),'#ffffff',[0,0,.02],[1,1,1],[PI/2,0,0]],[G.cyl(.18,.18,.18,28),'#ffd23f',[0,0,.03],[1,1,1],[PI/2,0,0]]],
      magnet:[[G.tor(.42,.17,PI),'#ff5a5f',[0,.05,0]],[G.cyl(.17,.17,.35,14),'#ff5a5f',[-.42,-.1,0]],[G.cyl(.17,.17,.35,14),'#ff5a5f',[.42,-.1,0]],[G.cyl(.175,.175,.2,14),'#eef3f8',[-.42,-.36,0]],[G.cyl(.175,.175,.2,14),'#eef3f8',[.42,-.36,0]]]}[k]||X3[k];g.add(mesh(P));g.rotation.y=.25}
  if(cat=='emote'){const c=makeChar(E);c.pose=EMOTES[k].pose;c.t=k=='spin'?.62:k=='bow'?.7:.3;c.update(0);c.g.position.y=-1.1;c.g.scale.setScalar(1.12);g.add(c.g)}
  return g}
let _star;function star(){if(_star)return _star;const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2+PI/2,r=i%2?.055:.13;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return _star=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false})}
