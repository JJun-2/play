/* 게임방 공통 GPU 효과 (WebGL2)
   게임이 그린 2D 캔버스를 그대로 받아 그 위에 합성한다. 게임 규칙·조작에는 손대지 않는다.
   ① 격자 메시(충격파에 출렁임) ② 그림에서 뽑은 요철(텍스처)로 입체 조명 ③ 인스턴싱 입자 ④ 빛 번짐(Bloom)
   ⑤ 수면·젖은 바닥 반사 ⑥ 분위기 입자 ⑦ FPS 표시·원인 찾기·자동 품질
   게임이 window.GFXS 에 상태를 넣으면 반영한다: {x,y:카메라, water:수면높이(0~1), theme, skip:[[x,y,w,h]…]} */
(() => {
  'use strict';
  const GAME = (location.pathname.match(/\/(yahwa|blackmoon-keep|legion-td|dalgeumeum|sky-arena)(\/|$)/) || [])[1] || document.currentScript?.dataset.game || 'sky-arena';
  // bloom 세기, th 빛나는 기준, lit 입체 조명, wet 바닥 빛 반사, n 입자 수, px 도트 그림 배율
  const C = Object.assign({ src: '#cv', bloom: .6, th: .6, lit: .5, wet: .25, n: 260, theme: 'mote' }, {
    yahwa: { gr: .6, state: () => { const g = window.YW && YW.G && (typeof YW.G === 'function' ? YW.G() : YW.G); return g && g.px != null ? { x: g.px / 900, y: g.py / 600 } : {}; }, bloom: .5, th: .62, lit: .45, wet: .3, n: 130, theme: 'mote' },
    'blackmoon-keep': { src: '#g', bloom: .75, th: .5, lit: .35, wet: .4, n: 50, theme: 'ember', gr: 1, epx: () => typeof VS === 'number' && (typeof SAVE === 'undefined' || !SAVE.settings || SAVE.settings.hq !== false) ? VS : 0, active: () => typeof MODE !== 'undefined' && (MODE === 'run' || MODE === 'plaza') },
    'legion-td': { bloom: .6, th: .55, lit: .5, wet: .35, n: 70, theme: 'ember' },
    dalgeumeum: { bloom: .45, th: .62, lit: 0, wet: .12, n: 160, theme: 'firefly' },
    'sky-arena': { src: '#battleCanvas', bloom: .55, th: .6, lit: .4, wet: 0, n: 190, theme: 'mote' } }[GAME]);
  const THEMES = { // 색, 위로(-)/아래로(+) 속도, 옆 속도, 크기, 밝기
    mote: [[.75, .8, 1], -.008, .012, 2.2, .3], ember: [[1, .5, .16], -.055, .015, 2.6, .75], snow: [[.85, .94, 1], .05, .02, 3, .5], petal: [[1, .6, .74], .035, .04, 3.6, .5],
    firefly: [[.85, 1, .45], -.006, .02, 3.4, .75], sand: [[1, .8, .5], .006, .16, 2, .3], spore: [[.6, 1, .5], -.02, .012, 3, .45], bubble: [[.5, .95, 1], -.04, .008, 3, .4], star: [[.8, .82, 1], 0, .004, 1.8, .5], neon: [[.35, .9, 1], .12, .01, 2, .45], spark: [[.7, .75, 1], .02, .08, 2, .5] };
  const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const src = document.querySelector(C.src); if (!src) return;

  // ---------- 큰 화면에서 메뉴·정보 글씨 키우기 ----------
  // 글씨 크기가 고정된 게임은 큰 모니터에서 메뉴가 상대적으로 작아 보인다. 화면 크기에 맞춘 배율을 --hz 로 알려 준다 (작은 화면은 1 그대로).
  const HUD = { yahwa: '.hud>*', dalgeumeum: '.hud,#toast,.modal>*', 'legion-td': '#top,#lanes,#next,#sel,#kpick,#bot,#toast', 'blackmoon-keep': '#hud>*,#pbar,#phint,#gclk,#qguide,#tut2,#toast,#fxh,#fxs,#wpm,#mmb' }[GAME];
  if (HUD) {
    const st = document.createElement('style'), D = document.documentElement; st.textContent = HUD.split(',').map(s => 'html.hz ' + s).join(',') + '{zoom:var(--hz)}'; document.head.append(st); let z0 = 1;
    const fitH = () => { const z = innerWidth < 1400 || innerHeight < 640 ? 1 : Math.max(1, Math.min(2, Math.min(innerWidth / 1700, innerHeight / 820))), k = Math.round(z * 20) / 20; if (k === z0) return; z0 = k; D.style.setProperty('--hz', k); D.classList.toggle('hz', k > 1); dispatchEvent(new Event('resize')); };
    addEventListener('resize', fitH); fitH();
  }

  // ---------- 또렷한 글씨 판 ----------
  // 게임 그림판은 자동 화질·효과 합성 때문에 모니터보다 낮은 해상도로 그려질 수 있어 글씨가 흐려진다.
  // 그림판에 쓰는 글씨(fillText·strokeText)만 모니터 실제 화소로 된 투명 판에 같은 자리·같은 비율로 그린다.
  // 게임은 한 장면을 그리기 시작할 때 TXL.begin()만 부르면 된다. 부르지 않는 장면은 예전대로 그림판에 쓴다.
  window.TXL = (() => {
    const X = src.getContext('2d'), PR = CanvasRenderingContext2D.prototype, F0 = PR.fillText, S0 = PR.strokeText; if (!X) return null;
    const tv = document.createElement('canvas'), Y = tv.getContext('2d'), MIN = { yahwa: 11, 'legion-td': 12, dalgeumeum: 12 }[GAME] || 10, sz = {}; tv.id = 'gfxText'; src.insertAdjacentElement('afterend', tv); let live = 0, dirty = 0, fitT = 0, clip = null, box = '', d = 1, saved = [];
    function fit() {
      const p = getComputedStyle(src), f = p.position === 'fixed', r = src.getBoundingClientRect(), cw = src.clientWidth, ch = src.clientHeight; if (!cw || !ch) return; const z = Math.max(1, Math.min(3, r.width / cw || 1)); d = Math.min(3, (window.devicePixelRatio || 1) * z);
      const L = f ? 0 : src.offsetLeft, T = f ? 0 : src.offsetTop, w = Math.round(cw * d), h = Math.round(ch * d), k = [f, L, T, cw, ch, p.zIndex, src.style.transform].join();
      if (k !== box) { box = k; Object.assign(tv.style, { position: f ? 'fixed' : 'absolute', left: L + 'px', top: T + 'px', right: 'auto', bottom: 'auto', width: cw + 'px', height: ch + 'px', zIndex: p.zIndex, transform: src.style.transform, pointerEvents: 'none', background: 'none', margin: 0, border: 0 }); }
      if (tv.width !== w || tv.height !== h) { tv.width = w; tv.height = h; }
    }
    function wipe() { if (dirty) { Y.setTransform(1, 0, 0, 1, 0, 0); Y.clearRect(0, 0, tv.width, tv.height); dirty = 0; } }
    const size = (f) => sz[f] ?? (sz[f] = +(/([\d.]+)px/.exec(f) || [0, 10])[1]);
    function put(fill, t, x, y, mw) {
      const m = X.getTransform(), a = tv.width / src.width, b = tv.height / src.height; dirty = 1; Y.save();
      if (clip) { Y.setTransform(a, 0, 0, b, 0, 0); Y.beginPath(); Y.rect(...clip); Y.clip(); }
      Y.setTransform(m.a * a, m.b * b, m.c * a, m.d * b, m.e * a, m.f * b);
      // 작은 화면에서 읽기 어려울 만큼 작아지면 제자리에서 조금 키운다 (가로세로 같은 비율)
      const e = size(X.font) * Math.hypot(m.c * a, m.d * b) / d; if (e < MIN && e > 3) { const k = Math.min(1.4, MIN / e); Y.translate(x, y); Y.scale(k, k); Y.translate(-x, -y); }
      Y.font = X.font; Y.textAlign = X.textAlign; Y.textBaseline = X.textBaseline; Y.globalAlpha = X.globalAlpha; if (X.shadowBlur || X.shadowOffsetX || X.shadowOffsetY) { Y.shadowColor = X.shadowColor; Y.shadowBlur = X.shadowBlur * a; Y.shadowOffsetX = X.shadowOffsetX * a; Y.shadowOffsetY = X.shadowOffsetY * b; }
      if ('letterSpacing' in X) Y.letterSpacing = X.letterSpacing;
      if (fill) { Y.fillStyle = X.fillStyle; mw === undefined ? F0.call(Y, t, x, y) : F0.call(Y, t, x, y, mw); } else { Y.strokeStyle = X.strokeStyle; Y.lineWidth = X.lineWidth; Y.lineJoin = 'round'; mw === undefined ? S0.call(Y, t, x, y) : S0.call(Y, t, x, y, mw); } Y.restore();
    }
    const on = (c) => c === X && live && tv.width && X.globalCompositeOperation === 'source-over' && performance.now() - live < 250;
    PR.fillText = function (t, x, y, mw) { on(this) ? put(1, t, x, y, mw) : arguments.length > 3 ? F0.call(this, t, x, y, mw) : F0.call(this, t, x, y); };
    PR.strokeText = function (t, x, y, mw) { on(this) ? put(0, t, x, y, mw) : arguments.length > 3 ? S0.call(this, t, x, y, mw) : S0.call(this, t, x, y); };
    addEventListener('resize', () => { fitT = 0; });
    return {
      begin() { const n = performance.now(); if (n - fitT > 500) { fitT = n; fit(); } wipe(); live = n; clip = null; },
      end() { wipe(); live = 0; },
      // 그림판 화소 기준 네모 안에서만 쓰기 / 글씨 위에 판이 덮일 때 그 자리 지우기 (지금 좌표계 기준)
      clip(x, y, w, h) { if (x == null) { clip = null; return; } const m = X.getTransform(); clip = [x * m.a + m.e, y * m.d + m.f, w * m.a, h * m.d]; },
      erase(x, y, w, h) { if (!live || !dirty) return; const m = X.getTransform(), a = tv.width / src.width, b = tv.height / src.height; Y.setTransform(1, 0, 0, 1, 0, 0); Y.clearRect((x * m.a + m.e) * a, (y * m.d + m.f) * b, w * m.a * a, h * m.d * b); },
    };
  })();
  // 흑월 성채: 본체가 커서 여기서 붙인다. 장면을 그리기 직전에 글씨 판을 비우고, 메뉴 화면에서는 끈다
  if (GAME === 'blackmoon-keep' && window.TXL) {
    const st = document.createElement('style'); st.textContent = 'body.mob #phint{font-size:11.5px!important;bottom:calc(32px + env(safe-area-inset-bottom))!important}body.mob #gclk{font-size:12px!important}#hpbox #mpbar{height:16px!important}#hpbox #mpt{font-size:11px!important;letter-spacing:-.03em;white-space:nowrap}#hpbox .bar span .ei{position:static!important;display:inline;font-size:inherit;line-height:inherit}'; document.head.append(st);
    const wrap = () => { try { const r = window.render; if (typeof r === 'function' && !r._txl) { const f = window.render = function () { TXL.begin(); return r.apply(this, arguments); }; f._txl = 1; } if (typeof Plaza !== 'undefined' && Plaza.frame && !Plaza.frame._txl) { const p = Plaza.frame; Plaza.frame = function () { TXL.begin(); return p.apply(this, arguments); }; Plaza.frame._txl = 1; } if (typeof MODE !== 'undefined' && MODE !== 'run' && MODE !== 'plaza') TXL.end(); } catch (e) {} };
    wrap(); setInterval(wrap, 300);
  }
  const $S = () => window.GFXS || (C.state && C.state()) || {};
  let mode = store.get('gfx_q', 'auto'), show = store.get('gfx_fps', '1') === '1', AK = 'gfx_auto2_' + GAME, Q = mode === 'auto' ? +store.get(AK, 3) : +mode, gl = null, dead = false, cv, P = {}, T = {}, W = 0, H = 0, sw = 0, sh = 0, timer = null, tq = [], gpuMs = 0;
  const off = {}; // 원인 찾기용 임시 끄기
  const shocks = [];

  // ---------- 셰이더 ----------
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const VQ = HEAD + 'in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}';
  const VF = HEAD + 'in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}';
  // 160x90 격자: 충격파마다 꼭짓점이 바깥으로 밀렸다 돌아온다
  const VM = HEAD + `in vec2 a;out vec2 v;uniform vec4 k[4];uniform float asp;void main(){vec2 p=a;v=p;for(int i=0;i<4;i++){if(k[i].w<=0.)continue;vec2 d=(p-k[i].xy)*vec2(asp,1.);float r=length(d)+1e-4,w=exp(-pow((r-k[i].z)*13.,2.));v-=d/r/vec2(asp,1.)*w*k[i].w;}gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
  const FB = HEAD + `in vec2 v;out vec4 o;uniform sampler2D S;uniform vec2 px;uniform float th;uniform vec4 sk[4];
    void main(){vec3 s=vec3(0);for(int i=0;i<4;i++){vec2 q=v+px*vec2(i&1,i>>1)-px*.5;vec3 c=texture(S,vec2(q.x,q.y)).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),sat=(m-n)/(m+.001);s+=c*smoothstep(th,th+.34,m)*mix(.22,1.,smoothstep(.12,.6,sat));}
    s*=.25;for(int i=0;i<4;i++){vec4 r=sk[i];if(r.z>0.&&v.x>r.x&&v.x<r.x+r.z&&v.y>r.y&&v.y<r.y+r.w)s=vec3(0);}o=vec4(s,1);}`;
  const FD = HEAD + 'in vec2 v;out vec4 o;uniform sampler2D S;uniform vec2 px;void main(){o=texture(S,v)*.36+(texture(S,v+px)+texture(S,v-px)+texture(S,v+vec2(px.x,-px.y))+texture(S,v+vec2(-px.x,px.y)))*.16;}';
  const FU = HEAD + 'in vec2 v;out vec4 o;uniform sampler2D S,A;uniform vec2 px;uniform float g;void main(){vec4 s=texture(S,v+vec2(px.x,0))+texture(S,v-vec2(px.x,0))+texture(S,v+vec2(0,px.y))+texture(S,v-vec2(0,px.y));o=s*.25*g+texture(A,v);}';
  const FW = HEAD + 'in vec2 v;out vec4 o;uniform sampler2D S;uniform float t;void main(){vec3 r=vec3(0);for(int i=1;i<6;i++){float f=float(i);r+=texture(S,v+vec2(sin(v.y*170.+f)*.0014,f*.017)).rgb*(1.-f/6.5);}o=vec4(r*.42,1);}';
  const FG = HEAD + 'in vec2 v;out vec4 o;uniform sampler2D S;float l(vec2 u){return dot(texture(S,u).rgb,vec3(.3,.59,.11));}void main(){float q=.05;o=vec4(clamp(vec2(l(v+vec2(q,0))-l(v-vec2(q,0)),l(v-vec2(0,q))-l(v+vec2(0,q)))*2.+.5,0.,1.),0,1);}';
  const FC = HEAD + `in vec2 v;out vec4 o;uniform sampler2D S,B,L,G,R;uniform float t,bl,lit,wet,wy,ek,gr;uniform vec3 wc;uniform vec4 sk[4];
    float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
    ivec2 lim(ivec2 p){return clamp(p,ivec2(0),textureSize(S,0)-1);}
    bool eq(vec4 a,vec4 b){return all(lessThan(abs(a.rgb-b.rgb),vec3(.02)));}
    vec3 scn(vec2 u){ if(ek<1.5)return texture(S,u).rgb; // 도트 그림: 계단만 부드럽게
      ivec2 R=textureSize(S,0);vec2 p=u*vec2(R),b=floor(p/ek),f=p/ek-b;ivec2 c=ivec2((b+.5)*ek);int k=int(ek);vec4 A=texelFetch(S,lim(ivec2(p)),0),C=texelFetch(S,lim(c),0);if(!eq(A,C))return A.rgb;
      vec4 U=texelFetch(S,lim(c-ivec2(0,k)),0),D=texelFetch(S,lim(c+ivec2(0,k)),0),E=texelFetch(S,lim(c-ivec2(k,0)),0),F=texelFetch(S,lim(c+ivec2(k,0)),0);
      vec4 p1=(eq(E,U)&&!eq(E,D)&&!eq(U,F))?U:C,p2=(eq(U,F)&&!eq(U,E)&&!eq(F,D))?F:C,p3=(eq(D,E)&&!eq(D,F)&&!eq(E,U))?E:C,p4=(eq(F,D)&&!eq(F,U)&&!eq(D,E))?D:C;vec2 a=smoothstep(.3,.7,f);return mix(mix(p1,p2,a.x),mix(p3,p4,a.x),a.y).rgb;}
    void main(){vec2 u=clamp(v,vec2(0),vec2(1));vec3 c=scn(u);float m=1.;for(int i=0;i<4;i++){vec4 r=sk[i];if(r.z>0.&&u.x>r.x&&u.x<r.x+r.z&&u.y>r.y&&u.y<r.y+r.w)m=0.;}
      if(m<.5){o=vec4(c,1);return;}
      vec2 bu=vec2(u.x,1.-u.y);
      if(wy>0.&&u.y>wy){float d=u.y-wy,w=sin(u.y*190.-t*2.2+sin(u.x*24.+t)*2.)*(.0012+d*.012);vec2 r=vec2(u.x+w,wy-d*1.15-.004+w*.4);if(r.y>0.){vec3 q=texture(S,r).rgb+texture(B,vec2(r.x,1.-r.y)).rgb*bl*.8;float fr=mix(.62,.16,smoothstep(0.,.26,d));c=mix(c,q*wc,fr);c+=wc*pow(max(0.,sin(u.x*140.+w*900.+t*1.3)*sin(u.y*320.-t*2.)),12.)*.16*(1.-smoothstep(0.,.2,d));c+=wc*.3*smoothstep(.006,0.,d);}}
      vec3 b=texture(B,bu).rgb;
      if(lit>0.){float l0=lu(c),hx=dFdx(l0)*2.8,hy=-dFdy(l0)*2.8;vec2 g=(texture(G,bu).xy-.5)*.5;vec3 lc=texture(L,bu).rgb;
        float s=clamp(-dot(vec2(hx,hy),g)*22.,-.4,.7);c*=1.+s*lit;c+=c*lc*lit*1.6;c*=1.+clamp((hx*.35+hy)*-.55,-.12,.12)*lit;}
      if(wet>0.)c+=texture(R,bu).rgb*wet*(1.-smoothstep(.12,.5,lu(c)));
      if(gr>0.){float l=lu(c);vec3 k=c*c*(3.-2.*c)*.28+c*.72;k*=mix(vec3(.96,.98,1.04),vec3(1.05,1.,.94),smoothstep(.25,.85,l));c=mix(c,k,gr);}
      vec3 z=b*bl;c=c+z*(1.-min(c,vec3(1.))*.72);
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1);}`;
  // 입자: 사각형 하나를 수백 번 복제(인스턴싱). 위치는 시간으로 계산해 CPU를 쓰지 않는다
  const VP = HEAD + `in vec2 a;in vec4 s;out vec2 q;out float al;uniform float t,sz,vy,vx;uniform vec2 cam,res;void main(){float d=.45+s.z*1.1;vec2 p=fract(s.xy+vec2(vx,vy)*t*d*(.6+s.w)-cam*d+vec2(sin(t*(.4+s.w)+s.x*40.)*.012,cos(t*(.3+s.z)+s.y*30.)*.008))*1.12-.06;q=a;al=(.35+.65*sin(t*(1.+s.w*3.)+s.x*60.)*.5+.325)*smoothstep(0.,.12,p.y)*smoothstep(1.06,.9,p.y)*d;gl_Position=vec4((p*2.-1.)*vec2(1,-1)+a*sz*d*(res.y/900.)*2./res,0,1);}`;
  const FP = HEAD + 'in vec2 q;in float al;out vec4 o;uniform vec3 c;uniform float g;void main(){float r=length(q);if(r>1.)discard;float k=exp(-r*r*5.)+exp(-r*r*40.);o=vec4(c*k*al*g,0);}';

  const comp = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 's'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const m = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[m] = gl.getUniformLocation(p, m); } return { p, u }; };
  const mkTex = (w, h, d) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); if (!d) return x; const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w, h }; };
  function init() {
    try {
      cv = document.createElement('canvas'); cv.id = 'gfxCv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;pointer-events:none;display:none;margin:0;border:0;padding:0;background:none';
      gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', desynchronized: false }); if (!gl) throw new Error('WebGL2 없음');
      P = { b: comp(VQ, FB), d: comp(VF, FD), u: comp(VF, FU), c: comp(VM, FC), w: comp(VF, FW), g: comp(VF, FG), p: comp(VP, FP) };
      const buf = (d, k) => { const b = gl.createBuffer(); gl.bindBuffer(k || gl.ARRAY_BUFFER, b); gl.bufferData(k || gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, vao = (f) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
      T.quad = vao(() => { buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); });
      const GX = 160, GY = 90, v = new Float32Array((GX + 1) * (GY + 1) * 2), ix = new Uint16Array(GX * GY * 6); let n = 0; for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { v[n++] = x / GX; v[n++] = y / GY; } n = 0; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x, b = a + GX + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], n); n += 6; }
      T.mesh = vao(() => { buf(v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(ix, gl.ELEMENT_ARRAY_BUFFER); }); T.mn = ix.length;
      const s = new Float32Array(1600 * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random();
      T.part = vao(() => { buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(s); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); });
      T.src = mkTex(); timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); gl.disable(gl.DITHER);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cv.style.display = 'none'; });
      src.insertAdjacentElement('afterend', cv);
    } catch (e) { dead = true; gl = null; console.warn('GPU 효과를 쓸 수 없어 기본 화면으로 실행합니다:', e.message); }
  }
  let box = '';
  function place() { // 원래 캔버스와 같은 자리
    const p = getComputedStyle(src).position, f = p === 'fixed', r = [f ? 'fixed' : 'absolute', f ? src.getBoundingClientRect().left : src.offsetLeft, f ? src.getBoundingClientRect().top : src.offsetTop, src.clientWidth, src.clientHeight, getComputedStyle(src).zIndex, src.style.transform, src.style.filter], k = r.join();
    if (k === box) return; box = k; const s = cv.style; s.position = r[0]; s.left = r[1] + 'px'; s.top = r[2] + 'px'; s.width = r[3] + 'px'; s.height = r[4] + 'px'; s.zIndex = r[5]; s.transform = r[6]; s.filter = r[7];
  }
  function alloc() {
    const w = src.width, h = src.height, k = Math.min(1, (Q >= 3 ? 3840 : Q === 2 ? 2560 : 1920) / w), nw = Math.round(w * k), nh = Math.round(h * k), q = Q >= 3 ? 4 : Q === 2 ? 6 : 8, key = [w, h, nw, nh, q].join();
    if (key === T.key) return; T.key = key; W = cv.width = nw; H = cv.height = nh; sw = sh = 0; ['Wt', 'Gt'].forEach(k => { if (T[k]) { gl.deleteTexture(T[k].x); gl.deleteFramebuffer(T[k].f); T[k] = null; } }); (T.B || []).forEach(o => { gl.deleteTexture(o.x); gl.deleteFramebuffer(o.f); }); (T.U || []).forEach(o => { gl.deleteTexture(o.x); gl.deleteFramebuffer(o.f); });
    T.B = []; T.U = []; let bw = Math.max(8, Math.round(w / q)), bh = Math.max(8, Math.round(h / q)); for (let i = 0; i < 4; i++) { T.B.push(mkTex(bw, bh, 1)); if (i < 3) T.U.push(mkTex(bw, bh, 1)); if (i === 1) T.Wt = mkTex(bw, bh, 1); if (i === 3) T.Gt = mkTex(bw, bh, 1); bw = Math.max(4, bw >> 1); bh = Math.max(4, bh >> 1); }
  }
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }, use = (p) => { gl.useProgram(p.p); return p.u; };
  function render(now) {
    const S = $S(), t = now / 1000, th = THEMES[S.theme || C.theme] || THEMES.mote; place(); alloc();
    let q = null; if (timer && tq.length < 3) { q = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, q); }
    bind(0, T.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); if (sw !== src.width || sh !== src.height) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); sw = src.width; sh = src.height; } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const sk = new Float32Array(16); (S.skip || []).slice(0, 4).forEach((r, i) => sk.set(r, i * 4)); const bl = off.bloom ? 0 : (S.bloom ?? C.bloom), wet = off.reflect || Q < 2 ? 0 : (S.wet ?? C.wet), lit = off.light || Q < 2 ? 0 : (S.lit ?? C.lit), water = off.reflect ? 0 : (S.water > 0 && S.water < 1 ? S.water : 0);
    gl.disable(gl.BLEND); let u; const B = T.B, U = T.U; T.fc = (T.fc || 0) + 1;
    if (bl > 0 || wet > 0 || lit > 0) if (Q >= 2 || T.fc & 1) { // 낮은 품질에서는 빛 번짐을 한 프레임 걸러 갱신
      gl.bindVertexArray(T.quad); u = use(P.b); gl.uniform1i(u.S, 0); gl.uniform2f(u.px, 1 / B[0].w, 1 / B[0].h); gl.uniform1f(u.th, S.th ?? C.th); gl.uniform4fv(u.sk, sk); gl.bindFramebuffer(gl.FRAMEBUFFER, B[0].f); gl.viewport(0, 0, B[0].w, B[0].h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      u = use(P.d); gl.uniform1i(u.S, 0); for (let i = 1; i < 4; i++) { bind(0, B[i - 1].x); gl.uniform2f(u.px, 1.2 / B[i - 1].w, 1.2 / B[i - 1].h); gl.bindFramebuffer(gl.FRAMEBUFFER, B[i].f); gl.viewport(0, 0, B[i].w, B[i].h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      u = use(P.u); gl.uniform1i(u.S, 0); gl.uniform1i(u.A, 1); let last = B[3]; for (let i = 2; i >= 0; i--) { bind(0, last.x); bind(1, B[i].x); gl.uniform2f(u.px, 1 / last.w, 1 / last.h); gl.uniform1f(u.g, .85); gl.bindFramebuffer(gl.FRAMEBUFFER, U[i].f); gl.viewport(0, 0, U[i].w, U[i].h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); last = U[i]; }
      const small = (p, from, to) => { u = use(p); gl.uniform1i(u.S, 0); bind(0, from.x); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }; if (wet > 0) small(P.w, U[1], T.Wt); if (lit > 0) small(P.g, U[2], T.Gt);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); u = use(P.c); bind(0, T.src); bind(1, U[0].x); bind(2, U[2].x); bind(3, T.Gt.x); bind(4, T.Wt.x); gl.uniform1i(u.G, 3); gl.uniform1i(u.R, 4); gl.uniform1i(u.S, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.L, 2);
    gl.uniform1f(u.t, t % 1000); gl.uniform1f(u.bl, bl); gl.uniform1f(u.lit, lit); gl.uniform1f(u.gr, S.gr ?? C.gr ?? 0); gl.uniform1f(u.wet, wet); gl.uniform1f(u.wy, water); gl.uniform3fv(u.wc, S.waterColor || [.75, .85, .95]); gl.uniform1f(u.ek, C.epx ? (k => Math.abs(k - Math.round(k)) < .01 ? k : 0)(C.epx()) : 0); gl.uniform4fv(u.sk, sk); gl.uniform1f(u.asp, W / H);
    const K = new Float32Array(16); let j = 0; for (let i = shocks.length - 1; i >= 0; i--) { const s = shocks[i], a = (now - s.t) / s.d; if (a >= 1) { shocks.splice(i, 1); continue; } if (j < 4) K.set([s.x, s.y, a * s.r, s.a * (1 - a) * (1 - a)], j++ * 4); } gl.uniform4fv(u.k, K);
    if (j) { gl.bindVertexArray(T.mesh); gl.drawElements(gl.TRIANGLES, T.mn, gl.UNSIGNED_SHORT, 0); } else { gl.bindVertexArray(T.mesh2 || (T.mesh2 = flat())); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const n = off.part || Q < 1 ? 0 : Math.round((S.n ?? C.n) * (Q >= 3 ? 1 : Q === 2 ? .6 : .3)); if (n) { u = use(P.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(u.t, t % 5000); gl.uniform1f(u.sz, th[3] * 2.2); gl.uniform1f(u.vy, th[1]); gl.uniform1f(u.vx, th[2] * (S.wind ?? 1)); gl.uniform2f(u.cam, (S.x || 0) % 97, (S.y || 0) % 97); gl.uniform2f(u.res, W, H); gl.uniform3fv(u.c, th[0]); gl.uniform1f(u.g, th[4]); gl.bindVertexArray(T.part); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    if (q) { gl.endQuery(timer.TIME_ELAPSED_EXT); tq.push(q); } while (tq.length && gl.getQueryParameter(tq[0], gl.QUERY_RESULT_AVAILABLE)) { const x = tq.shift(); if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) gpuMs += (gl.getQueryParameter(x, gl.QUERY_RESULT) / 1e6 - gpuMs) * .1; gl.deleteQuery(x); }
  }
  const flat = () => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return v; };

  // ---------- 시간 재기 · 자동 품질 ----------
  let jsAcc = 0, fxAcc = 0; const raf0 = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => raf0((n) => { const a = performance.now(); try { f(n); } finally { jsAcc += performance.now() - a; } });
  const M = { fps: 60, ms: 16.7, js: 0, fx: 0, worst: 0, mid: 16.7 }; const dl = []; let last = 0, acc = 0, cnt = 0, wst = 0, bad = 0, good = 0, tries = 0, before = 0, hold = 0, active = false, vis = 0, testing = false;
  // 게임 화면이 메뉴·대화 상자에 덮여 있으면 표시를 숨긴다 (다섯 점 가운데 둘 이상이 게임 캔버스여야 '플레이 중')
  const playing = () => { const r = src.getBoundingClientRect(); let n = 0; for (const [a, b] of [[.5, .5], [.35, .4], [.65, .6], [.5, .3], [.4, .65]]) { const l = document.elementsFromPoint(r.left + r.width * a, r.top + r.height * b), k = l.findIndex(e => e === src); if (k >= 0 && !l.slice(0, k).some(e => { const s = getComputedStyle(e); return e !== cv && (e.contains(src) ? 0 : s.backgroundImage !== 'none' || (s.backgroundColor.match(/[\d.]+/g) || []).length === 3 || +(s.backgroundColor.match(/[\d.]+/g) || [])[3] > .5); })) n++; } return n >= 2; };
  const visible = () => { const r = src.getClientRects(); return r.length > 0 && r[0].width > 60 && getComputedStyle(src).visibility !== 'hidden' && (!C.active || C.active()); };
  function setQ(q) { Q = q; T.key = ''; }
  // 1초마다: 정말 느릴 때만, 낮춰서 빨라질 때만 낮춘다. 그림을 불러오느라 잠깐 끊긴 것은 느린 것이 아니다.
  let warm = 0, trial = null, lock = 0;
  function judge() {
    if (mode !== 'auto' || testing || document.hidden) return; if (warm < 7) { warm++; return; } if (hold > 0) { hold--; return; } if (lock > 0) lock--;
    if (trial) { const t = trial; trial = null; if (M.mid > t.ms * .92) { setQ(t.q); store.set(AK, t.q); lock = 90; bad = 0; return; } } // 낮춰도 그대로면 화질 탓이 아니므로 되돌린다
    if (M.mid > 19.5) { good = 0; if (++bad >= 3 && Q > 0 && !lock) { bad = 0; trial = { q: Q, ms: M.mid }; hold = 3; setQ(Q - 1); store.set(AK, Q); } } else { bad = 0; if (Q < 3 && M.mid < 17.6 && ++good >= 12 && tries < 4) { good = 0; tries++; hold = 2; setQ(Q + 1); store.set(AK, Q); } }
  }
  function loop(now) {
    raf0(loop); if (document.hidden) { last = 0; return; } if (!(vis++ % 15)) active = visible();
    if (last && now - last < 400) { const d = now - last; acc += d; cnt++; dl.push(d); if (d > wst) wst = d; if (acc >= 1000) { M.ms = acc / cnt; M.fps = 1000 / M.ms; M.js = jsAcc / cnt; M.fx = fxAcc / cnt; M.worst = wst; dl.sort((a, b) => a - b); M.mid = dl[dl.length >> 1]; dl.length = 0; acc = cnt = jsAcc = fxAcc = wst = 0; if (active) judge(); if (show && !testing) { const h = !(active && playing()) && g('gfxP').hidden !== false; if (ui.hidden !== h) ui.hidden = h; } paint(); } } last = now;
    if (dead) return; if (!active || Q <= 0 || off.all) { if (cv && cv.style.display !== 'none') cv.style.display = 'none'; return; }
    if (!gl) { init(); if (dead) return; } const a = performance.now(); try { render(now); } catch (e) { dead = true; cv.style.display = 'none'; console.warn('GPU 효과 중지:', e.message); return; } fxAcc += performance.now() - a; if (cv.style.display !== 'block') cv.style.display = 'block';
  }
  raf0(loop);

  // ---------- FPS 표시와 조절 창 ----------
  const ui = document.createElement('div'); ui.id = 'gfxUi'; const css = document.createElement('style');
  css.textContent = '#gfxUi{position:fixed;left:6px;top:50%;z-index:2147483647;font:600 12px/1.5 "Noto Sans KR","Malgun Gothic",sans-serif;color:#e9e4d6;user-select:none;-webkit-user-select:none}#gfxUi[hidden]{display:none}#gfxUi button{all:unset;cursor:pointer;box-sizing:border-box}#gfxUi button:focus-visible{outline:2px solid #e4b45a}#gfxUi #gfxB{padding:3px 8px;background:rgba(9,10,14,.72);border:1px solid rgba(190,160,100,.35);border-radius:4px;font-variant-numeric:tabular-nums;touch-action:none}#gfxB i{font-style:normal;color:#8fd6a0}#gfxB.m i{color:#f0c466}#gfxB.b i{color:#ff7b6b}#gfxP{margin-top:6px;width:236px;padding:10px 12px;background:rgba(11,12,17,.95);border:1px solid rgba(190,160,100,.4);border-radius:6px;font-weight:500}#gfxP[hidden]{display:none}#gfxP b{display:block;margin:0 0 4px;color:#e4c98d}#gfxP p{margin:0 0 8px;color:#c4beb0;white-space:pre-line}#gfxP .q{display:flex;gap:4px;margin:0 0 8px}#gfxUi #gfxP .q button,#gfxUi #gfxP .a button{padding:4px 7px;border:1px solid #4a4334;border-radius:4px;text-align:center;flex:1;white-space:nowrap}#gfxUi #gfxP .q button.on{background:#6b4d1f;color:#fff}#gfxP .a{display:flex;gap:4px}';
  ui.innerHTML = '<button id="gfxB" title="누르면 화면 효과 조절"><i>--</i> FPS</button><div id="gfxP" hidden><b>화면 효과</b><div class="q"></div><p id="gfxT"></p><div class="a"><button id="gfxD">느린 원인 찾기</button><button id="gfxH">FPS 숨기기</button></div></div>';
  const mount = () => { document.head.append(css); (document.fullscreenElement || document.body).append(ui); ui.hidden = true; const y = +store.get('gfx_y', innerHeight < 480 ? { yahwa: 76, 'legion-td': 26, dalgeumeum: 82, 'blackmoon-keep': 67, 'sky-arena': 36 }[GAME] || 50 : { yahwa: 60, 'legion-td': 24, dalgeumeum: 80, 'sky-arena': innerWidth < 600 ? 26 : 34 }[GAME] || 50); ui.style.top = Math.max(2, Math.min(94, y)) + '%'; }; document.body ? mount() : addEventListener('DOMContentLoaded', mount);
  const g = (i) => ui.querySelector('#' + i), QN = [['auto', '자동'], ['3', '높음'], ['2', '중간'], ['1', '낮음'], ['0', '끔']];
  QN.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.k = k; b.onclick = () => { mode = k; store.set('gfx_q', k); bad = good = tries = before = 0; setQ(k === 'auto' ? 3 : +k); paint(); }; ui.querySelector('.q').append(b); });
  function why() { const e = M.fx + gpuMs; return M.ms < 18.5 ? '여유 있음' : M.js > M.ms * .5 ? '게임 계산' : e > M.ms * .4 ? 'GPU 효과' : '게임 화면 그리기'; }
  let note = '';
  function paint() {
    if (!show) return; const b = g('gfxB'), f = Math.round(M.fps); b.querySelector('i').textContent = f; b.className = f >= 54 ? '' : f >= 38 ? 'm' : 'b'; if (g('gfxP').hidden) return;
    ui.querySelectorAll('.q button').forEach(x => x.classList.toggle('on', x.dataset.k === mode)); if (!testing) g('gfxT').textContent = `한 장면 ${M.ms.toFixed(1)}ms (가장 느린 순간 ${Math.round(M.worst)}ms)\n게임 계산 ${M.js.toFixed(1)}ms · 효과 ${(M.fx + gpuMs).toFixed(1)}ms\n지금 품질: ${dead ? '기기가 지원하지 않음' : ['끔', '낮음', '중간', '높음'][Q]} · 느린 원인: ${why()}` + (note ? '\n' + note : '');
  }
  // 하나씩 꺼 보며 실제 기기에서 무엇이 느린지 잰다
  async function diagnose() {
    if (testing || dead) return; testing = true; const q0 = Q; setQ(3); const wait = (ms) => new Promise(r => setTimeout(r, ms)), meas = () => new Promise(r => { let n = 0, s = 0, l = 0; const k = (t) => { if (l) { s += t - l; n++; } l = t; s < 1100 ? raf0(k) : r(s / n); }; raf0(k); }), R = [];
    const run = async (nm, k) => { g('gfxT').textContent = `재는 중: ${nm}`; if (k) off[k] = 1; await wait(250); const m = await meas(); if (k) delete off[k]; return m; };
    const all = await run('모두 켬'); for (const [n, k] of [['빛 번짐', 'bloom'], ['반사', 'reflect'], ['입체 조명', 'light'], ['입자', 'part'], ['효과 전체', 'all']]) R.push([n, all - await run(n + ' 끔', k)]);
    setQ(q0); testing = false; const base = all - R[4][1]; R.length = 4; R.sort((a, b) => b[1] - a[1]); note = `원인 찾기 (모두 켬 ${all.toFixed(1)}ms)\n게임 화면 자체 ${base.toFixed(1)}ms` + R.map(r => `\n${r[0]} ${Math.max(0, r[1]).toFixed(1)}ms`).join('') + (all < 17.5 ? '\n60 FPS가 나와 줄일 필요가 없습니다' : ''); paint(); return { all, base, R };
  }
  { let y0 = null, mv = false; const b = g('gfxB'); b.addEventListener('pointerdown', (e) => { y0 = e.clientY; mv = false; b.setPointerCapture(e.pointerId); e.stopPropagation(); }); b.addEventListener('pointermove', (e) => { if (y0 == null) return; if (Math.abs(e.clientY - y0) > 6) mv = true; if (mv) ui.style.top = Math.max(2, Math.min(94, e.clientY / innerHeight * 100)) + '%'; }); b.addEventListener('pointerup', (e) => { if (mv) store.set('gfx_y', parseFloat(ui.style.top)); else { const p = g('gfxP'); p.hidden = !p.hidden; const low = ui.getBoundingClientRect().top > innerHeight * .5; p.style.cssText = low && !p.hidden ? 'position:absolute;bottom:30px' : ''; paint(); } y0 = null; }); }
  g('gfxD').onclick = diagnose; const vis2 = (v) => { show = v; store.set('gfx_fps', v ? '1' : '0'); ui.hidden = !v; paint(); }; g('gfxH').onclick = () => vis2(false);
  ['pointerdown', 'mousedown', 'touchstart', 'click', 'wheel'].forEach(n => ui.addEventListener(n, e => e.stopPropagation(), { passive: true }));
  addEventListener('keydown', (e) => { if (e.key === 'F2') { e.preventDefault(); vis2(!show); } });
  document.addEventListener('fullscreenchange', () => { const f = document.fullscreenElement; (f && f !== document.documentElement ? f : document.body).append(ui); });

  window.GPUFX = { get on() { return !dead && Q > 0; }, get q() { return Q; }, get slow() { return mode === 'auto' && Q < 1; }, M, off, diagnose, set(q) { mode = String(q); setQ(q === 'auto' ? 3 : +q); }, get gpu() { return gpuMs; }, // 화면 좌표(0~1), 크기, 세기
    shock(x, y, r = .5, a = .03, d = 620) { if (Q > 0) { shocks.push({ x, y, r, a, d, t: performance.now() }); if (shocks.length > 6) shocks.shift(); } } };
})();
