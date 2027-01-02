// 코스 데이터, 지형, 공 물리, 샷 계산기
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  return lerp(lerp(hash2(a,b),hash2(a+1,b),u),lerp(hash2(a,b+1),hash2(a+1,b+1),u),v)*2-1};

const THEMES={
 beach:{name:'해변',desc:'바다와 야자수',hill:1,trees:120,pal:{sky:['#2f86d6','#cfe9ea'],fog:'#cfe4e2',rough:'#7a9a43',rough2:'#a2b956',fair:'#b3cb68',fair2:'#a1bb5a',green:'#bdd272',green2:'#adc563',sand:'#ecd5ac',bunk:'#f6e6c2',sea:'#1c7cb4',shallow:'#56cfc8',rock:'#a08a6c'}},
 forest:{name:'버섯 숲',desc:'커다란 버섯과 연못',hill:1,trees:230,pal:{sky:['#8ea6de','#f6d3b8'],fog:'#ead3c9',rough:'#6d8c46',rough2:'#93a753',fair:'#aabf69',fair2:'#99af5d',green:'#b8cd77',green2:'#a7be69',sand:'#e2c99c',bunk:'#f4dfb9',sea:'#7f75a8',shallow:'#c3afd0',rock:'#8f7d70'}},
 snow:{name:'눈 마을',desc:'눈 덮인 언덕',hill:1.9,trees:160,pal:{sky:['#79aedd','#f6dcd8'],fog:'#ecdfe2',rough:'#d9e3ec',rough2:'#f7f9fb',fair:'#bccda0',fair2:'#acbf93',green:'#c8d9b0',green2:'#b9cca2',sand:'#e2dcd6',bunk:'#ecdcc4',sea:'#3a7ba2',shallow:'#93ccd3',rock:'#8f8a88'}},
 cherry:{name:'벚꽃 계곡',desc:'분홍 꽃과 맑은 물',hill:1.2,trees:170,pal:{sky:['#7fb4e6','#fbe3e6'],fog:'#f0e1e2',rough:'#789a45',rough2:'#9fb854',fair:'#b6cd72',fair2:'#a5be63',green:'#bfd67c',green2:'#afc86d',sand:'#eedbb3',bunk:'#f8ecd0',sea:'#4b93b8',shallow:'#9ad8da',rock:'#9b8c7e'}},
 desert:{name:'사막 협곡',desc:'붉은 바위와 오아시스',hill:1.7,trees:90,pal:{sky:['#3fa9c9','#f8e3b4'],fog:'#f1ddb9',rough:'#c9975c',rough2:'#e0b676',fair:'#a7bf5d',fair2:'#96ae50',green:'#b3ca68',green2:'#a2ba59',sand:'#e9c188',bunk:'#f7e0b2',sea:'#3a8fa4',shallow:'#7cc8c4',rock:'#b5613d'}},
 volcano:{name:'화산섬',desc:'검은 바위와 노을',hill:2.1,trees:130,pal:{sky:['#5a5f9c','#f6a26a'],fog:'#e0a988',rough:'#74863a',rough2:'#98a042',fair:'#b4b84c',fair2:'#a2a744',green:'#bdc254',green2:'#acb24a',sand:'#a98d74',bunk:'#efcfa0',sea:'#3a6284',shallow:'#8fb0ac',rock:'#554547'}}};
const COURSES={};COURSE_LIST.forEach((C,i)=>{let H=null;C.id='c'+(i+1);C.no=i+1;COURSES['c'+(i+1)]={name:C.n,star:C.s,theme:C.th,no:i+1,wind:STARS[C.s].wind,pal:C.p,cfg:C,land:LANDS[C.L][0],get holes(){return H||(H=Array.from({length:18},(_,h)=>design(i,h)))}}});

// r: 무풍 평지 페어웨이에서 굴러간 거리까지 합한 비거리. 남자 아마추어 평균 측정값 기준, a: 발사각, s: 백스핀(분당 회전). 투어 측정값의 경향을 따름
const CLUBS=[{id:'1W',n:'드라이버',r:225,a:13.2,s:2600,k:'w'},{id:'3W',n:'3번 우드',r:200,a:13.5,s:3500,k:'f'},{id:'5I',n:'5번 아이언',r:165,a:16,s:5200,k:'i5'},{id:'7I',n:'7번 아이언',r:145,a:20,s:6600,k:'i7'},{id:'9I',n:'9번 아이언',r:125,a:25,s:7700,k:'i9'},{id:'PW',n:'피칭 웨지',r:108,a:29,s:8300,k:'pw'},{id:'SW',n:'샌드 웨지',r:85,a:34,s:8700,k:'sw'},{id:'PT',n:'퍼터',r:10,a:0,s:0,k:'p'}];
const GRAV=10.73,DT=1/120; // 거리는 야드, 중력 9.81m/s²
// 골프공 공기역학: 저항(CD)과 백스핀 양력(CL). 공 무게 45.93g, 지름 42.7mm, 공기 1.204kg/m³
const AK=.5*1.204*.001432/.04593*.9144,BR=.02135/.9144;
const windAt=h=>Math.pow(clamp(h,.3,60)/11,.14); // 바람은 땅 가까이에서 약하고 높을수록 셈
const SURF={green:{n:'그린',mu:0.62,mr:4.4,e:.34,t:.72,pw:1},fringe:{n:'프린지',mu:1.7,mr:6,e:.33,t:.68,pw:1},fair:{n:'페어웨이',mu:2.8,mr:9,e:.4,t:.7,pw:1},tee:{n:'티',mu:2.8,mr:9,e:.4,t:.7,pw:1},rough:{n:'러프',mu:6.5,mr:13,e:.24,t:.5,pw:.88},sand:{n:'모래밭',mu:14,mr:16,e:.08,t:.3,pw:.72},bunker:{n:'벙커',mu:18,mr:20,e:.04,t:.2,pw:.65},water:{n:'물',mu:20,mr:20,e:0,t:0,pw:.5}};

function segNear(line,x,z){let D=1e18,I=0,T=0;const n=line.length-1;
  for(let i=0;i<n;i++){const p=line[i],q=line[i+1],px=p[0],pz=p[1],dx=q[0]-px,dz=q[1]-pz,X=x-px,Z=z-pz;let t=(X*dx+Z*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const ex=X-dx*t,ez=Z-dz*t,d=ex*ex+ez*ez;if(d<D){D=d;I=i;T=t}}
  return{d:Math.sqrt(D),h:lerp(line[I][2],line[I+1][2],T),i:I,t:T}}


const SNAMES=Object.keys(SURF);
class Hole{
  constructor(ck,idx){
    const c=this.c=COURSES[ck],o=this.o=c.holes[idx];this.ck=ck;this.idx=idx;this.th=c.theme;this.L=o.lk;this.C=c.cfg;this.par=o.par;
    this.isl=o.isl||[[[0,10,o.path[0][2]],...o.path]];
    this.teeH=this.isl[0][0][2]+(o.isl?.9:o.par==3?2.2:3.2);
    this.pin={x:o.pin[0],z:o.pin[1]};this.gc={x:o.gc[0],z:o.gc[1]};this.ph=o.path[o.path.length-1][2]+.5;
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const l of this.isl)for(const p of l){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
    const m=o.land+30,s=this.s=2;this.x0=x0-m;this.z0=z0-m;this.nx=Math.ceil((x1-x0+2*m)/s)+1;this.nz=Math.ceil((z1-z0+2*m)/s)+1;
    this.w=(this.nx-1)*s;this.l=(this.nz-1)*s;
    const g=this.g=new Float32Array(this.nx*this.nz);
    for(let j=0;j<this.nz;j++)for(let i=0;i<this.nx;i++)g[j*this.nx+i]=this.raw(this.x0+i*s,this.z0+j*s);this.ease();
    this.pin.y=this.H(this.pin.x,this.pin.z);
    this.tee={x:0,z:0,y:this.H(0,0)};
    this.len=o.L;
    this.cart=this.cartWay();this.trees=[];this.plant()}
  // 치는 길과 그린 둘레의 비탈이 너무 가파르지 않게 메움 (물과 물가는 그대로 둠)
  ease(){const g=this.g,n=this.nx,m=this.nz,K=.5*this.s,K2=K*1.414,M=new Uint8Array(n*m),top=this.ph+1.5,o=this.o;
    for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i,y=g[k];if(y<1.5||y>top)continue;const x=this.x0+i*this.s,z=this.z0+j*this.s,d=this.gd(x,z);if(d<o.gr+30||this.cor(x,z)<5)M[k]=d<o.gr+2?2:1}
    const go=(k,a,c)=>{if(M[a]){const v=g[a]-c;if(v>g[k])g[k]=v}};
    for(let p=0;p<2;p++){for(let k=n+1;k<n*(m-1)-1;k++)if(M[k]==1){go(k,k-1,K);go(k,k-n,K);go(k,k-n-1,K2);go(k,k-n+1,K2)}
      for(let k=n*(m-1)-2;k>n;k--)if(M[k]==1){go(k,k+1,K);go(k,k+n,K);go(k,k+n+1,K2);go(k,k+n-1,K2)}}}
  raw(x,z){const o=this.o,L=this.L,sd=o.seed;let b={d:1e9},bl;for(const l of this.isl){const r=segNear(l,x,z);if(r.d<b.d){b=r;bl=l}}
    const gx=x-o.gc[0],gz=z-o.gc[1],gd=this.gd(x,z),td=Math.hypot(x,z),
      q0=Math.min(this.cor(x,z,o.isl?undefined:b.d),gd-o.gr-2,td-9),q=q0+8*noise(x/34+sd,z/34)*smooth((q0-3)/9),out=(a,w)=>smooth((q-a)/w); // q: 치는 자리에서 벗어난 거리
    let edge=o.land+noise(x/38+sd,z/38)*13,fall=24;
    if(L=='canyon')edge+=16;if(L=='cliff'){fall=8;edge-=6}if(L=='ridge')edge+=6;
    if(L=='bay'){const p=bl[b.i],e=bl[b.i+1],s=((e[0]-p[0])*(z-p[1])-(e[1]-p[1])*(x-p[0]))/(Math.hypot(e[0]-p[0],e[1]-p[1])||1)/(b.d+.01)*o.side,u=smooth(s*1.5);if(u>0){const m=o.hw+13+noise(x/30,z/30+sd)*5;edge=lerp(edge,m,.92*u);fall=lerp(24,17,u)}}
    let k=smooth((edge-b.d)/fall);
    // 섬 길: 페어웨이와 그 옆 러프까지는 평평하게 두고 바깥 가장자리만 바다로 내려가게 함 (섬 끝의 물 건너는 폭은 그대로)
    if(L=='isles'&&bl.length>1){const p=bl[b.i],e=bl[b.i+1],m=Math.hypot(e[0]-p[0],e[1]-p[1])||1,ex=(e[0]-p[0])/m,ez=(e[1]-p[1])/m,s=(x-p[0])*ex+(z-p[1])*ez,u=b.i==0&&s<0?-s:b.i==bl.length-2&&s>m?s-m:0,v=Math.sqrt(Math.max(0,b.d*b.d-u*u));k=Math.max(k,smooth((o.hw+15+noise(x/24+sd,z/24)*3-v)/11)*smooth((edge-u)/fall))}
    const away=clamp(b.d/30,.25,1.3);
    const hi=this.C.high&&L=='crater';let h=b.h,add=noise(x/26+sd*7,z/26)*1.5+noise(x/60,z/60+sd)*1.6;
    if(L=='plain'||L=='marsh')add*=.4;
    if(L=='mounds')add+=7.5*Math.pow(Math.max(0,noise(x/15+sd,z/15)+.12),1.2)*out(0,13)+1.2*noise(x/21,z/21+sd);
    if(L=='dunes'){const u=x*.86+z*.5,v=z*.86-x*.5,w=Math.pow(Math.max(0,1-Math.abs(noise(u/21+sd,v/62))*1.9),1.6);add=add*.3+w*(1+8*out(0,16))}
    if(L=='canyon'){const H=(this.C.deep?30:19)+noise(x/34,z/34+sd)*5;add+=H*(.45*out(9,6)+.35*out(18,5)+.2*out(29,6))}
    if(L=='valley')add+=15*out(6,36)+4*noise(x/18,z/18+sd)*out(14,16);
    if(L=='ridge'||hi)add-=(h-5.5)*.85*out(3,hi?30:24);
    if(L=='plateau'){const m=noise(x/25+sd,z/25);add+=(8*smooth((m-.02)*8)+7*smooth((m-.34)*8))*out(9,6)}
    if(L=='cliff'){const m=noise(x/30+sd*3,z/30);add+=5*smooth((m-.1)*5)*out(8,8)}
    if(L=='crater'&&!hi)add+=15*Math.exp(-Math.pow((gd-o.gr-33)/10,2))*out(6,8)+5*Math.pow(Math.max(0,noise(x/19+sd,z/19)),1.2)*out(4,14);
    if(L=='rings')add+=3.4*(Math.sin(gd/5.6)+.6)*out(4,9)*smooth((165-gd)/40);
    add*=lerp(1,o.amp,out(0,8));if(add>1)add=1+(add-1)*(1-.9*(1-smooth((td-75)/65))*(1-smooth((b.d-15)/17))*smooth((6-z)/12));let y=-5+(h+5)*k+k*add*(L=='plain'||L=='mounds'||L=='dunes'||L=='marsh'||L=='bay'||L=='isles'||L=='river'||L=='lake'?away:Math.max(away,.25+.75*out(0,10)));
    if(L=='terrace'&&y>1){const s=3.3,f=y/s,i=Math.floor(f);y=lerp(y,s*(i+smooth((f-i-.3)/.4)),.92)}
    if(o.islet)for(const p of o.islet){const d=Math.hypot(x-p[0],z-p[1]);if(d<p[2]+4){const e=smooth((p[2]-d+noise(x/6,z/6)*3)/7);y=Math.max(y,-5+(p[3]+5)*e)}}
    for(const p of o.pond){const q=(1-blobR(p,x,z))*Math.min(p[2],p[3]);if(q>-4.5)y=lerp(y,-2.6,smooth((q+4.5)/8))}
    for(const c of o.crk){const d=segNear(c.l,x,z).d+noise(x/8,z/8)*1.1;if(d<c.w+c.bk)y=lerp(y,-2.3,smooth((c.w+c.bk-2-d)/c.bk))}
    if(o.dec){const g=o.dec.g,d=Math.hypot(x-g[0],z-g[1]),e=smooth((g[2]+7-d)/7);if(e>0&&y>.8)y=lerp(y,Math.max(2.6,this.decH??(this.decH=this.raw0(g))),e)}
    const gt=smooth((o.gr+11-gd)/10);
    if(gt>0)y=lerp(y,this.ph+gx*o.slope[0]+gz*o.slope[1]+greenLift(o,gx,gz,gd),L=='rings'&&y<0?gt*smooth((o.gr+4-gd)/3):gt);
    const tt=smooth((o.isl?10-td:16-td)/(o.isl?5:10.5));if(tt>0)y=lerp(y,this.teeH,tt);for(const[a,b]of o.tees){const e=smooth((8-Math.max(Math.abs(x-a),Math.abs(z-b)))/3.5);if(e>0)y=lerp(y,this.teeH-1.5,e)}
    // 벙커: 가장자리에 풀 턱을 살짝 세우고 안쪽을 팜
    for(const p of o.bunk){const q=(1-blobR(p,x,z))*Math.min(p[2],p[3]);if(q>-3.8&&y>.6){const g=smooth((gd-o.gr-.4)/1.6);const l=Math.hypot(x-p[0],z-p[1])||1,bk=p[8]||gd<o.gr+9?0:Math.max(0,((x-p[0])*p[0]+(z-p[1])*p[1])/l/(Math.hypot(p[0],p[1])||1)),e=q+.9;if(bk>0&&q<2)y+=1.15*bk*Math.max(0,1-Math.abs(e)/2.9);y+=g*(q>0?-Math.min(p[7],Math.min(p[2],p[3])*.24)*smooth(q/Math.min(3,p[3]*.6)):0)+g*(p[8]?0:.22)*Math.max(0,1-Math.abs(q+.6)/1.4)}}
    return y}
  // 카트길: 페어웨이 옆을 따라 티에서 그린까지, 벙커와 물을 비켜 감
  cartWay(){const o=this.o,l=[],s=o.cs;if(o.isl)return[];for(let d=-1;d<=o.L+6;d+=9){let b=null;for(let m=5;m<24;m+=3){const q=this.side(Math.max(0,d),s,m);if(this.sandGap(q[0],q[1])>2.2&&this.gd(q[0],q[1])>o.gr+4&&this.free2(q[0],q[1])>1&&(b=b||q,this.H(q[0],q[1])>1.3)){b=q;break}}if(b)l.push(b)}
    l.unshift([l[0][0],12]);for(let k=0;k<3;k++)for(let i=1;i<l.length-1;i++)l[i]=[(l[i-1][0]+l[i][0]*2+l[i+1][0])/4,(l[i-1][1]+l[i][1]*2+l[i+1][1])/4];return l.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2),0])}
  cartD(x,z){return this.cart.length?segNear(this.cart,x,z).d:99}
  raw0(g){const d=this.o.dec;this.o.dec=null;const y=this.raw(g[0],g[1]);this.o.dec=d;return y}
  H(x,z){let u=(x-this.x0)/this.s,v=(z-this.z0)/this.s;if(u<0||v<0||u>=this.nx-1||v>=this.nz-1)return -5;
    const i=u|0,j=v|0,g=this.g,n=this.nx;u-=i;v-=j;const a=g[j*n+i],b=g[j*n+i+1],c=g[j*n+n+i],d=g[j*n+n+i+1];
    return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
  grad(x,z,e=.7){return[(this.H(x+e,z)-this.H(x-e,z))/(2*e),(this.H(x,z+e)-this.H(x,z-e))/(2*e)]}
  // 페어웨이 가장자리(음수면 안쪽), 그린 중심에서 잰 거리(모양을 반영), 치는 길에서 벗어난 거리
  fairE(x,z){let d=1e9;for(const l of this.o.fws)d=Math.min(d,laneD(l,x,z));return d}
  gd(x,z){const o=this.o,a=x-o.gc[0],b=z-o.gc[1];const d=Math.sqrt(a*a+b*b);return d>o.gr*1.5+30?d:d-greenR(o,Math.atan2(b,a))+o.gr}
  cor(x,z,d){d=d??segNear(this.o.path,x,z).d;return d>this.o.hw+24?d-9:Math.min(this.fairE(x,z),d-9)}
  // 옆 홀(경치)에서 떨어진 거리
  free2(x,z){const d=this.o.dec;return d?Math.min(laneD(d.l,x,z),Math.hypot(x-d.g[0],z-d.g[1])-d.g[2]):99}
  sandGap(x,z){let d=1e9;for(const b of this.o.bunk)d=Math.min(d,blobGap(b,x,z));return d}
  // 1야드 칸마다 네 귀퉁이가 같은 바닥이면 기억해 두고, 경계 칸만 정확히 계산
  surf(x,z){const i=Math.floor(x-this.x0),j=Math.floor(z-this.z0),n=Math.ceil(this.w);if(i<0||j<0||i>=n||j>=this.l)return'water';const S=this.sc||(this.sc=new Uint8Array(n*(Math.ceil(this.l)+1))),k=j*n+i,N=SNAMES;let c=S[k];
    if(!c){const X=this.x0+i,Z=this.z0+j,a=this.surf1(X+.5,Z+.5);c=a==this.surf1(X,Z)&&a==this.surf1(X+1,Z)&&a==this.surf1(X,Z+1)&&a==this.surf1(X+1,Z+1)?N.indexOf(a)+1:99;S[k]=c}return c<99?N[c-1]:this.surf1(x,z)}
  surf1(x,z){const o=this.o,h=this.H(x,z);if(h<0)return'water';
    const d=this.gd(x,z);if(d<o.gr)return'green';if(d<o.gr+2)return'fringe';if(o.dec){const g=o.dec.g;if(Math.hypot(x-g[0],z-g[1])<g[2])return'fringe';if(laneD(o.dec.l,x,z)<0&&this.sandGap(x,z)>0)return'fair'}
    for(const p of o.bunk)if(blobR(p,x,z)<.95)return p[8]?'sand':'bunker';
    if(Math.abs(x)<4&&Math.abs(z)<4)return'tee';
    if(o.fws.length&&z<-22&&this.fairE(x,z)<0)return'fair';
    return h<1.3?'sand':'rough'}
  // 티에서 d야드 간 곳의 옆자리: 페어웨이 가장자리에서 m야드 밖
  side(d,s,m){const P=this.o.path,q=clamp(d/this.o.L,0,.9999)*(P.length-1),j=q|0,a=P[j],b=P[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=lerp(a[0],b[0],q-j),z=lerp(a[1],b[1],q-j),u=-s*(b[1]-a[1])/l,v=s*(b[0]-a[0])/l;let f=4;while(f<90&&this.cor(x+u*f,z+v*f)<m)f+=1;return[x+u*f,z+v*f]}
  plant(){const r=rng(this.o.seed*991),C=this.C,o=this.o,n=Math.round((o.kind=='chute'||o.kind=='dbl'?Math.max(C.d,C.bare?30:100):C.d)*o.dn*Math.min(1.45,o.land/62)),add=(x,z,h,i,s)=>{const q=KIND[C.tr[i].split(':')[0]];this.trees.push({x,z,y:h,s,k:r(),a:r()*6.3,v:i,r:q[2]*s,b:q[0]*s,t:q[1]*s})};
    for(const[x,z]of o.sol){const h=this.H(x,z);if(h>1.6)add(x,z,h,r()*C.tr.length|0,1.35)}
    // 가로수
    if(C.ave=='palm'&&o.fw)for(let d=42;d<o.L-o.gr-24;d+=21)for(const s of[-1,1]){const[X,Z]=this.side(d,s,7),h=this.H(X,Z);if(h>1.6&&this.sandGap(X,Z)>1.5)add(X,Z,h,0,1.25)}
    for(let i=0;i<n*7&&this.trees.length<n;i++){const x=this.x0+r()*this.w,z=this.z0+r()*this.l,h=this.H(x,z);
      if(h<1.5||this.cartD(x,z)<3.2||this.free2(x,z)<5||this.cor(x,z)<o.cl||this.gd(x,z)<o.gr+9)continue;
      if(Math.abs(x)<10&&z<14&&z>-60||z>-6&&Math.abs(x)<9)continue;const g=this.grad(x,z,2);if(Math.hypot(g[0],g[1])>.8)continue;
      if(this.sandGap(x,z)<3.5||this.trees.some(t=>Math.hypot(t.x-x,t.z-z)<4))continue;
      const v=r()*C.tr.length|0;add(x,z,h,v,(.75+r()*.7)*(C.tr[v].startsWith('bigmush')?1.15:1))}}
}

// 샷: {a:방향, v:속도, th:발사각(rad), side, top, putt, calm, mag}
const CUP=.08; // 홀컵 반지름(야드)
function simulate(H,from,shot,wind,once){
  const p=H.pin,ca=Math.cos(shot.a),sa=Math.sin(shot.a),rx=ca,rz=sa,pts=[],ev=[];
  let x=from.x,z=from.z,y=H.H(x,z),vh=shot.v*Math.cos(shot.th),vx=sa*vh,vz=-ca*vh,vy=shot.v*Math.sin(shot.th);
  let roll=!!shot.putt,bn=0,t=0,res='ok',apex=y,pole=false,lip=false,rim=0,wood=-1,carry=0,wk=shot.wk==null?1:shot.wk;
  const WM=1.0936*wk,wx=wind.x*WM,wz=wind.z*WM,rps=(shot.sp||0)*Math.PI/30*BR,ct=Math.cos(shot.side*.26),st=Math.sin(shot.side*.26),capR=CUP*(shot.cap||1);
  for(let n=0;n<120*22;n++){
    if(n%2==0)pts.push(x,y,z);t+=DT;const ox=x,oz=z;
    if(!roll){vy-=GRAV*DT;
      {const g=windAt(y-H.H(x,z)),ux=vx-wx*g,uz=vz-wz*g,uh=Math.hypot(ux,uz)||1e-6,u=Math.hypot(uh,vy)||1e-6,S=bn?0:rps*Math.exp(-t/25)/u,D=AK*(.21+.3*S)*u*DT,L=AK*Math.min(.4,.45*S/(.15+S))*u*DT;
        // 양력은 공기에 대한 진행 방향과 직각. 회전축이 기울면(side) 옆으로 휨
        const nx=-vy*ux/uh,ny=uh,nz=-vy*uz/uh,sx=-uz/uh*u,sz=ux/uh*u;
        vx+=-D*ux+L*(nx*ct+sx*st);vy+=-D*vy+L*ny*ct;vz+=-D*uz+L*(nz*ct+sz*st)}
      x+=vx*DT;y+=vy*DT;z+=vz*DT;apex=Math.max(apex,y);
      if(n%4==0&&n>wood&&t>.12)for(const q of H.trees){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz<q.r*q.r&&y>q.y+q.b&&y<q.y+q.t){vx*=.22;vz*=.22;vy*=.3;wood=n+60;ev.push([t,'tree',x,y,z]);break}}
      const gy=H.H(x,z);
      if(y<=0&&gy<0){res='water';y=0;ev.push([t,'water',x,0,z]);break}
      if(y<=gy){const sf=H.surf(x,z),S=SURF[sf],[gx,gz]=H.grad(x,z),il=1/Math.hypot(gx,1,gz),nx=-gx*il,ny=il,nz=-gz*il,vn=vx*nx+vy*ny+vz*nz;
        y=gy;if(!bn){carry=Math.hypot(x-from.x,z-from.z);if(once)break}
        if(vn<0){let k=S.t*.95;if(!bn)k*=clamp(1-2.3*(Math.atan2(-vy,Math.hypot(vx,vz))-.6),.28,1.05);if(bn<2)k*=clamp(1+shot.top*.45,.45,1.35);
          vx=(vx-vn*nx)*k-vn*nx*S.e*.66;vy=(vy-vn*ny)*k-vn*ny*S.e*.66;vz=(vz-vn*nz)*k-vn*nz*S.e*.66;
          if(!bn&&shot.top<-.4&&(sf=='green'||sf=='fringe')){const b=(-shot.top-.4)*4;vx-=sa*b;vz+=ca*b}
          ev.push([t,'bounce',x,y,z,sf,-vn]);bn++}
        const up=vx*nx+vy*ny+vz*nz;if(up<1||bn>7)roll=true}
    }else{const sf=H.surf(x,z),mu=shot.putt?SURF[sf].mu:SURF[sf].mr,[gx,gz]=H.grad(x,z),sl=GRAV*.7;
      if(sf=='water'){res='water';y=0;ev.push([t,'water',x,0,z]);break}
      vx-=gx*sl*DT;vz-=gz*sl*DT;const s=Math.hypot(vx,vz),dec=(shot.putt?mu:lerp(SURF[sf].mu,mu,clamp(s/3,0,1)))*DT;
      if(s<=dec*1.5||t>20)break;vx*=1-dec/s;vz*=1-dec/s;x+=vx*DT;z+=vz*DT;y=H.H(x,z)}
    // 홀컵
    const dx=x-p.x,dz=z-p.z;
    if(dx*dx+dz*dz<9){const sx=x-ox,sz=z-oz,L=sx*sx+sz*sz||1e-9,q=clamp(((p.x-ox)*sx+(p.z-oz)*sz)/L,0,1),d=Math.hypot(ox+sx*q-p.x,oz+sz*q-p.z),s=Math.hypot(vx,vz),hy=y-p.y,off=Math.min(1,Math.abs(dx*vz-dz*vx)/(s||1)/capR); // 컵 중심에서 비껴간 정도
      const grab=(roll?1.5:6)*Math.sqrt(Math.max(0,1-off**2)*.9+.1);if(d<capR&&hy<.3&&s>=grab&&roll&&!lip){lip=true;const o=((p.x-ox)*sz-(p.z-oz)*sx)>0?1:-1,q=o*.5*off,c=Math.cos(q),e=Math.sin(q),v=vx;vx=(vx*c-vz*e)*.8;vz=(v*e+vz*c)*.8;ev.push([t,'lip',x,y,z])}
      if(d<capR&&hy<.3&&s<grab){res='in';rim=off;x=p.x;z=p.z;y=p.y-.2;ev.push([t,'cup',x,y,z]);break}
      if(!pole&&!shot.putt&&d<.09&&hy<2.6&&s>4){pole=true;vx*=.12;vz*=.12;vy*=.4;ev.push([t,'pole',x,y,z])}}
  }
  pts.push(x,y,z);
  return{pts,ev,res,x,z,rim,time:t,carry,apex,left:Math.hypot(x-p.x,z-p.z)}
}
// 클럽마다 '공 속도 → 비거리' 표를 한 번 만들어 두고 거꾸로 찾음
const FLAT={H:()=>0,grad:()=>[0,0],surf:()=>'fair',trees:[],pin:{x:9e3,z:9e3,y:0}},CT={};
function spinOf(c,v){return CLUBS[c].s*clamp(v/(CT[c]?CT[c].vf:60),.35,1.15)}
function table(c){if(CT[c])return CT[c];const th=CLUBS[c].a*Math.PI/180,run=(v,vf)=>simulate({...FLAT,H:()=>1e-3},{x:0,z:0},{a:0,v,th,side:0,top:0,sp:CLUBS[c].s*clamp(v/vf,.35,1.15)},{x:0,z:0}).z*-1;
  let lo=10,hi=110;for(let i=0;i<22;i++){const m=(lo+hi)/2;run(m,m)<CLUBS[c].r?lo=m:hi=m}const vf=lo,l=[[0,0]];for(let v=4;v<vf*1.4;v+=2)l.push([run(v,vf),v]);return CT[c]={vf,l}}
function vFor(c,d){const l=table(c).l;let i=1;while(i<l.length-1&&l[i][0]<d)i++;const a=l[i-1],b=l[i];return a[1]+(b[1]-a[1])*clamp((d-a[0])/(b[0]-a[0]),0,1.3)}
const LIESPIN={rough:.55,sand:.8,bunker:.85,fringe:.95};
function lofted(c,d,a,o={}){const v=vFor(c,d);return{a,v,th:CLUBS[c].a*Math.PI/180,side:o.side||0,top:o.top||0,c,sp:spinOf(c,v)*(LIESPIN[o.lie]||1)*(1-.3*(o.top||0))}}
// 지금 바람이 이 샷에 주는 영향 (야드)
function windEffect(c,d,a,wind){const s=lofted(c,d,a),H={...FLAT,H:()=>1e-3},n=simulate(H,{x:0,z:0},s,{x:0,z:0},1),w=simulate(H,{x:0,z:0},s,wind,1),f=r=>[r.x*Math.sin(a)-r.z*Math.cos(a),r.x*Math.cos(a)+r.z*Math.sin(a)],p=f(n),q=f(w);return{len:q[0]-p[0],side:q[1]-p[1]}}
const puttV=d=>Math.sqrt(2*SURF.green.mu*d);
const aimTo=(f,t)=>Math.atan2(t.x-f.x,-(t.z-f.z));
const PUTR=[5,10,20,35,60,90];
// 퍼터로 칠 때 필요한 세기를 그린 기준 거리로 환산 (긴 잔디를 지나면 더 세게)
function puttNeed(H,f){const p=H.pin,d=Math.hypot(p.x-f.x,p.z-f.z),n=Math.max(4,Math.ceil(d/.5));let s=0;for(let i=0;i<n;i++){const u=(i+.5)/n;s+=SURF[H.surf(lerp(f.x,p.x,u),lerp(f.z,p.z,u))].mu/SURF.green.mu*d/n}return s+Math.max(-.65*d,(p.y-H.H(f.x,f.z))*GRAV*.7/SURF.green.mu)}
// 겨누는 폭을 컵과 클럽 길이로 말하기 (컵 너비 .16야드, 클럽 한 자루 1야드)
function cupWord(o){const a=Math.abs(o),k=a/(CUP*2);if(k<.25)return'';const w=k<.75?'반 컵':k<1.25?'한 컵':k<1.75?'한 컵 반':k<4.5&&a<.75?['두','세','네'][Math.round(k)-2]+' 컵':(()=>{const h=Math.max(2,Math.round(a*2)),n=h>>1,N=['','한','두','세','네','다섯','여섯'];return(N[n]||n)+' 클럽'+(h%2?' 반':'')})();return(o<0?'왼쪽':'오른쪽')+'으로 '+w}

// 다음에 노릴 지점
// k: 이 사람이 이 자리에서 낼 수 있는 거리 비율. 물과 모래를 피해 안전하면서 멀리 가는 자리를 고름
function goal(H,pos,k){k=clamp(k||SURF[lieOf(H,pos)].pw,.45,1.1);const d=Math.hypot(pos.x-H.pin.x,pos.z-H.pin.z);if(d<(k<.95?200:228)*k||d<70)return{x:H.pin.x,z:H.pin.z,pin:true};
  const o=H.o,P=o.path,ot=q=>{const r=segNear(P,q.x,q.z);return(r.i+r.t)/(P.length-1)*o.L},t0=ot(pos);let best=null,bs=1e9;
  for(const l of o.fws.length?o.fws:[P])for(let i=0;i<l.length-1;i++)for(let t=0;t<1;t+=.34){const x=lerp(l[i][0],l[i+1][0],t),z=lerp(l[i][1],l[i+1][1],t),r=Math.hypot(x-pos.x,z-pos.z);if(r>210*k||r<55)continue;const g=ot({x,z});if(g<t0+30)continue;
    let c=o.L-g;const cs={water:400,bunker:60,sand:40,rough:22}[H.surf(x,z)]||0;c+=cs;for(let a=0;a<12;a++){const R=a<6?8:15,s=H.surf(x+Math.cos(a*1.047)*R,z+Math.sin(a*1.047)*R);c+=(s=='water'?30:s=='bunker'?9:s=='sand'?6:0)*(a<6?1:.55)}
    if(c<bs){bs=c;best={x,z}}}
  return best||{x:H.pin.x,z:H.pin.z}}
function lieOf(H,pos){return H.surf(pos.x,pos.z)}
// 바람·경사까지 시뮬레이션해서 좋은 샷을 찾음 (컴퓨터와 캐디가 사용)
function solve(H,pos,wind,opt){const g=solveG(H,pos,wind,opt);let r;do r=g.next();while(!r.done);return r.value}
// 화면이 멈추지 않도록 한 번에 조금씩 계산. 끝나면 done(결과)
function solveLater(H,pos,wind,opt,done,live=()=>true){const g=solveG(H,pos,wind,opt),f=()=>{if(!live())return;const t=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t<3.5);r.done?done(r.value):requestAnimationFrame(f)};requestAnimationFrame(f)}
function*solveG(H,pos,wind,opt={}){
  const lie=lieOf(H,pos),pd=Math.hypot(pos.x-H.pin.x,pos.z-H.pin.z);
  if(opt.putt||lie=='green'||(lie=='fringe'&&pd<25)){
    const need=Math.max(.3,puttNeed(H,pos)),a0=aimTo(pos,H.pin);let best=null,ca=0,cd=need,sa=Math.min(.45,2.4/pd+.12),sd=need*.45+.4;
    for(let pass=0;pass<3;pass++){const b0=best,I=pass?4:6,J=pass?3:5;const A=b0?b0.oa:ca,D=b0?b0.d:cd+.35;
      for(let i=-I;i<=I;i++)for(let j=-J;j<=J;j++){const oa=A+i/I*sa,d=D+j/J*sd;if(d<.15||d>140)continue;yield;
        const s={a:a0+oa,v:puttV(d),th:0,side:0,top:0,putt:1},r=simulate(H,pos,s,wind),cost=r.res=='in'?-1+Math.abs(d-need-.6)*.08+Math.abs(oa)*.3+r.rim*.5:r.left;
        if(!best||cost<best.cost)best={cost,oa,d,shot:s,r}}
      sa/=4;sd/=4}
    return{putt:true,...best}}
  const g=goal(H,pos,(opt.mul||1)*SURF[lie].pw),d=Math.hypot(g.x-pos.x,g.z-pos.z),a0=aimTo(pos,g),pw=SURF[lie].pw,mul=opt.mul||1,hw=-(wind.x*Math.sin(a0)-wind.z*Math.cos(a0)),need=d*(1+hw*(hw>0?.019:.012))+(H.H(g.x,g.z)-H.H(pos.x,pos.z))*.9;let best=null;
  let list=CLUBS.slice(0,7).filter(c=>c.r*mul*pw>=need*.95);list=list.length?list.slice(-2):[CLUBS[0]];if(lie=='bunker'||lie=='sand')list=lie=='sand'?CLUBS.slice(2,5):CLUBS.slice(2,7);
  const top=[],PN={bunker:14,sand:10,rough:5},put=(c,p,oa,ct)=>{const s=lofted(CLUBS.indexOf(c),c.r*mul*pw*p,a0+oa,{lie}),r=simulate(H,pos,s,wind),q={cost:ct(r)+(r.res=='water'?300:0)+(r.res=='in'?-50:0)+(PN[H.surf(r.x,r.z)]||0),oa,p,club:c,shot:s,r};top.push(q);if(!best||q.cost<best.cost)best=q},
    near=r=>Math.hypot(r.x-g.x,r.z-g.z);
  for(const c of list)for(let i=-6;i<=6;i+=2)for(let j=0;j<8;j++){put(c,clamp(need/(c.r*mul*pw)*(.72+j*.05),.05,1),i*.03,near);yield}
  {const b=best;for(const i of[-1,0,1])for(const j of[-.025,0,.025])if(i||j){put(b.club,clamp(b.p+j*need/(b.club.r*mul*pw),.05,1),b.oa+i*.03,near);yield}}
  // 막힌 자리: 높이 띄우는 채로 옆이나 뒤로도 빼내 봄
  const esc=best.cost>24;if(esc){top.length=0;best=null;const far=r=>{const m=Math.hypot(r.x-pos.x,r.z-pos.z),e=H.grad(r.x,r.z,1.5);return Math.hypot(r.x-H.pin.x,r.z-H.pin.z)+(m<8?60:0)+22*Math.max(0,Math.hypot(e[0],e[1])-.3)};
    for(const c of lie=='tee'||lie=='fair'||lie=='rough'?CLUBS.slice(0,7):CLUBS.slice(2,7))for(const i of[0,.1,.25,.5,.9,1.4,2.2,3.1])for(const s of i?[-i,i]:[0])for(const p of[.2,.35,.5,.7,.85,1]){put(c,p,s,far);yield}}
  // 조금 빗나가도 물에 빠지지 않는 쪽을 고름
  top.sort((x,y)=>x.cost-y.cost);let bs=1e9;const c0=top[0].cost;
  for(const q of top.slice(0,esc?16:7)){let w=0;for(const[e,v]of[[-.045,1],[.045,1],[0,.955],[0,1.045]]){const r=simulate(H,pos,{...q.shot,a:q.shot.a+e,v:q.shot.v*v},wind);if(r.res=='water')w++;yield}const k=q.cost-c0+w*(esc?45:28);if(k<bs){bs=k;best=q}if(!w)break}
  return best}
