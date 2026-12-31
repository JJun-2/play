// 공개 주소용 온라인 연결: 방 번호 중개만 PeerJS 공개 서버를 쓰고, 경기 내용은 두 사람의 브라우저끼리 직접 주고받음
'use strict';
const P2P={PRE:'baramsum-golf-',
  lib:()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/peerjs.min.js?v=5';s.onload=()=>window.Peer?ok():no({code:'lib'});s.onerror=()=>{s.remove();no({code:'lib'})};document.head.append(s)}),
  async join(name,host){await P2P.lib();const code=name.replace(/^golf-/,''),L={mine:{},theirs:null,c:null,q:null,cb:null,end:null,off:false,seen:0,try:0};
    P2P.now=L;const emit=()=>{if(L.cb&&!L.off)L.cb({peers:[{peer:L.q.id,sameTab:true,presence:L.mine},...(L.c&&L.theirs?[{peer:L.c.peer,presence:L.theirs}]:[])]})},
      send=o=>{if(L.c&&L.c.open)try{L.c.send(o)}catch(e){}},
      drop=c=>{if(L.c!==c||L.off)return;L.c=null;L.theirs=null;try{c.close()}catch(e){}emit();if(!host){L.try=0;redial()}},
      redial=()=>{if(L.off||L.c)return;if(L.try++>6){L.off=true;L.q.destroy();if(L.end)L.end();return}if(L.q.disconnected&&!L.q.destroyed)L.q.reconnect();if(!L.q.disconnected)hook(L.q.connect(P2P.PRE+code,{reliable:true,serialization:'json'}));setTimeout(redial,2500)},
      hook=(c,done)=>{c.on('open',()=>{if(L.off||L.c&&L.c!==c)return c.close();L.c=c;L.seen=Date.now();L.theirs=null;send({t:'all',p:L.mine})});
        c.on('data',m=>{if(L.c!==c||!m||typeof m!='object')return;L.seen=Date.now();if(m.t=='full'){L.off=true;if(done)done({code:'full'});else if(L.end)L.end();return}
          if((m.t=='all'||m.t=='set')&&m.p&&typeof m.p=='object'){L.theirs=m.t=='all'?{...m.p}:{...L.theirs,...m.p};if(done)done();emit()}});
        c.on('close',()=>drop(c));c.on('error',()=>drop(c))};
    await new Promise((ok,no)=>{const q=L.q=host?new Peer(P2P.PRE+code):new Peer();let fin=0;const done=e=>{if(fin)return;fin=1;clearTimeout(to);if(e){L.off=true;q.destroy();no(e)}else ok()},to=setTimeout(()=>done({code:'timeout'}),15000);
      q.on('error',e=>{if(fin)return;done({code:e&&e.type=='unavailable-id'?'taken':e&&e.type=='peer-unavailable'?'none':'net'})});q.on('disconnected',()=>{if(!L.off)setTimeout(()=>{if(!L.off&&q.disconnected&&!q.destroyed)q.reconnect()},1500)});
      let first=1;q.on('open',()=>{if(!first)return;first=0;if(host)return done();hook(q.connect(P2P.PRE+code,{reliable:true,serialization:'json'}),done)});
      if(host)q.on('connection',c=>{if(L.c&&L.c.open&&L.c.peer!=c.peer){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),600)});return}if(L.c&&L.c.peer==c.peer){const o=L.c;L.c=null;try{o.close()}catch(e){}}hook(c)})});
    const beat=setInterval(()=>{if(L.off)return clearInterval(beat);send({t:'hi'});if(L.c&&Date.now()-L.seen>15000)drop(L.c)},3000);
    return{onPeers(f,end){L.cb=f;L.end=end;emit()},async presence(p){L.mine={...L.mine,...p};send({t:'set',p})},async leave(){L.off=true;clearInterval(beat);try{L.q.destroy()}catch(e){}}}}};
