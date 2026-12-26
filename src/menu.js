// ===== MENUS E REDE =====
let diff=1,botMap='shopping',curW=CFG.primary,prev=null;
function thumbs(){const out={};const r=new T3.WebGLRenderer({antialias:false});r.setSize(320,180);const c=new T3.PerspectiveCamera(72,16/9,.1,200);
  for(const id in MAPS){const w=MAPS[id].make();c.position.set(...w.preview[0]);c.lookAt(...w.preview[1]);const bg=w.scene.fog;bg.near+=10;bg.far+=25;w.scene.add(new T3.AmbientLight(0xffffff,.25));r.render(w.scene,c);out[id]=r.domElement.toDataURL('image/jpeg',.8)}
  r.dispose();r.forceContextLoss&&r.forceContextLoss();return out}
const TH=thumbs();
for(const scr of ['botm','vote'])for(const id in MAPS){const d=document.createElement('div');d.className='map'+(scr=='botm'&&id==botMap?' sel':'');d.dataset.m=id;d.innerHTML=`<img src="${TH[id]}" alt=""><b>${MAPS[id].name}</b>`;$(scr).querySelector('.maps').appendChild(d);
  d.onclick=()=>{sfx('ok');d.parentNode.querySelectorAll('.map').forEach(x=>x.classList.toggle('sel',x==d));if(scr=='botm')botMap=id;else castVote(id)}}
document.addEventListener('pointerdown',()=>audioInit(),{capture:true});
document.addEventListener('pointerover',e=>{if(e.target.tagName=='BUTTON'&&e.pointerType=='mouse')sfx('ui')});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{sfx('ok');show(b.dataset.go)});
document.querySelectorAll('[data-leave]').forEach(b=>b.onclick=()=>{sfx('ok');send({t:'bye'});setTimeout(toMenu,60)});
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{diff=+b.dataset.d;sfx('ok');document.querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('sel',x==b))});
const GFX=['NORMAL','DESEMPENHO','BATATA 🥔'];
function gfxLabel(){document.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('sel',+b.dataset.g==CFG.q))}
// refaz o visual do mapa na hora, inclusive no meio da partida (colisões não mudam)
function setGfx(q){CFG.q=q;CFG.perf=q>0;save();resize();gfxLabel();sfx('ok');
  if(!playing()){loadMap(mode=='menu'?'shopping':mapId);return}
  const w=MAPS[mapId].make();if(CFG.perf)lighten(w.scene);potato(w.scene);WORLD.scene=w.scene;WORLD.anim=w.anim;fx.length=0;cam.far=CFG.perf?70:200;cam.updateProjectionMatrix();
  if(foeModel){WORLD.scene.remove(foeModel);const old=foeModel;foeModel=charModel(foeInfo.char,foe.w,foeInfo.skins[foe.w]);potato(foeModel);foeModel.visible=old.visible;WORLD.scene.add(foeModel)}
  for(const n of nades)WORLD.scene.add(n.o);const keep=slot;vm.clear();vmGun=gunModel(slots()[keep],skinOf(slots()[keep]),true);vmGun.scale.setScalar(.88);potato(vmGun);vm.add(vmGun)}
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>setGfx(+b.dataset.g));gfxLabel();
$('bPlay').onclick=()=>{audioInit();sfx('ok');startGame('bot',botMap)};
$('bResume').onclick=()=>{paused=false;show('');fullscreen();lock()};
$('bAgain').onclick=()=>{if(mode=='bot'){startGame('bot',mapId);return}$('bAgain').again=true;$('bAgain').textContent='AGUARDANDO RIVAL…';send({t:'again'});checkAgain()};
$('sens').value=CFG.sens;$('vol').value=CFG.vol;
$('sens').oninput=e=>{CFG.sens=+e.target.value;save()};
$('vol').oninput=e=>{CFG.vol=VOL=+e.target.value;if(master)master.gain.value=VOL;save()};
// arsenal com prévia 3D girando
function arsenal(){
  if(!prev){const r=new T3.WebGLRenderer({canvas:$('prev'),antialias:false,alpha:true}),s=new T3.Scene(),c=new T3.PerspectiveCamera(35,2.2,.01,20);s.add(new T3.HemisphereLight(0xffffff,0x334433,1.2));const l=new T3.DirectionalLight(0xffffff,.7);l.position.set(1,2,2);s.add(l);const g=new T3.Group();s.add(g);c.position.set(0,0,2);prev={r,s,c,g}}
  const list=(box,items,sel,fn)=>{$(box).innerHTML='';items.forEach(([k,label,style])=>{const e=document.createElement(style?'div':'button');e.className=style?'sw':'sm';if(k===sel)e.classList.add('sel');if(style){e.style.backgroundImage=style;e.title=label}else e.textContent=label;e.onclick=()=>{sfx('ok');fn(k);save();arsenal()};$(box).appendChild(e)})};
  list('wl',Object.keys(WEAPONS).map(k=>[k,WEAPONS[k].n+(k==CFG.primary?' ★':'')]),curW,k=>{curW=k;if(WEAPONS[k].slot==0)CFG.primary=k});
  list('skins',SKINS.map((s,i)=>[i,s[0],`url(${skinCv[i].toDataURL()})`]),skinOf(curW),i=>CFG.skins[curW]=i);
  list('chars',CHARS.map((c,i)=>[i,c.n]),CFG.char,i=>{CFG.char=i;prev.showChar=1});
  $('winfo').textContent=WEAPONS[curW].desc+' Skin: '+SKINS[skinOf(curW)][0];
  prev.g.clear();prev.showingChar=!!prev.showChar;
  if(prev.showChar){prev.showChar=0;const m=charModel(CFG.char,CFG.primary,skinOf(CFG.primary));m.position.y=-.62;m.scale.setScalar(.68);prev.g.add(m)}
  else{const m=gunModel(curW,skinOf(curW));const b=new T3.Box3().setFromObject(m),sz=b.getSize(V()),ct=b.getCenter(V());m.position.sub(ct);const w=new T3.Group();w.add(m);w.scale.setScalar(1.9/Math.max(sz.x,sz.y,sz.z));prev.g.add(w)}
}
function prevRender(now){const c=$('prev');if(c.width!=c.clientWidth>>0){prev.r.setSize(c.clientWidth,c.clientHeight,false);prev.c.aspect=c.clientWidth/c.clientHeight;prev.c.updateProjectionMatrix()}prev.g.rotation.y=prev.showingChar?now/900:Math.PI/2+Math.sin(now/900)*.8;prev.r.render(prev.s,prev.c)}

// ---------- multiplayer P2P (PeerJS/WebRTC): anfitrião controla rounds e votação ----------
const net={peer:null,conn:null,host:false,votes:[null,null]}, PRE='duelo-subsolo-v1-';
function send(m){if(mode!='bot'&&net.conn&&net.conn.open)net.conn.send(m)}
function netClose(){const p=net.peer;net.peer=net.conn=null;if(p)setTimeout(()=>p.destroy(),100)}
const peerOpts={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}};
function hello(){return{t:'hello',char:CFG.char,skins:CFG.skins,primary:CFG.primary}}
$('bHost').onclick=()=>{audioInit();netClose();show('lobby');$('code').textContent='····';$('lmsg').textContent='Criando sala…';
  if(!window.Peer){$('lmsg').textContent='Sem internet: não foi possível carregar o módulo online.';return}
  const code=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
  net.host=true;const p=net.peer=new Peer(PRE+code,peerOpts);
  p.on('open',()=>{$('code').textContent=code;$('lmsg').textContent='Mande o código ao rival. Aguardando…'});
  p.on('connection',c=>{if(net.conn){c.on('open',()=>c.close());return}wire(c)});
  p.on('error',e=>$('lmsg').textContent='Erro de conexão: '+e.type);
};
$('bCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText($('code').textContent);sfx('ok')};
$('bJoin').onclick=()=>{audioInit();const code=$('inCode').value.trim().toUpperCase();if(code.length!=4){$('jmsg').textContent='O código tem 4 caracteres.';return}
  if(!window.Peer){$('jmsg').textContent='Sem internet: módulo online não carregou.';return}
  netClose();net.host=false;$('jmsg').textContent='Conectando…';const p=net.peer=new Peer(peerOpts);
  p.on('open',()=>wire(p.connect(PRE+code,{reliable:true,serialization:'json'})));
  p.on('error',e=>$('jmsg').textContent=e.type=='peer-unavailable'?'Sala não encontrada.':'Erro: '+e.type);
  setTimeout(()=>{if(net.peer==p&&!(net.conn&&net.conn.open))$('jmsg').textContent='Não conectou. Confira o código ou tente outra rede (Wi-Fi).'},12000);
};
function wire(c){net.conn=c;c.on('open',()=>{mode='lobby';send(hello())});c.on('data',onData);c.on('close',()=>{if(net.conn==c)lost()});c.on('error',()=>{if(net.conn==c)lost()})}
function lost(){if(mode=='menu'||mode=='bot')return;toMenu();show('join');$('jmsg').textContent='O rival saiu da partida.'}
function openVote(){mode='lobby';net.votes=[null,null];M.state='off';$('hud').style.display=$('touch').style.display='none';document.exitPointerLock&&document.exitPointerLock();$('vmsg').textContent='Toque em um mapa';$('vote').querySelectorAll('.map').forEach(d=>{d.classList.remove('sel');d.querySelector('small')?.remove()});show('vote')}
function mark(id,who){const d=$('vote').querySelector(`[data-m=${id}]`),s=d.querySelector('small')||d.appendChild(document.createElement('small'));s.textContent=s.textContent?s.textContent+' + '+who:who}
function castVote(id){if(net.votes[0])return;net.votes[0]=id;mark(id,'VOCÊ');$('vmsg').textContent='Aguardando o rival…';send({t:'vote',m:id});resolve()}
function resolve(){const [a,b]=net.votes;if(!net.host||!a||!b)return;const tie=a!=b,m=tie?(Math.random()<.5?a:b):a;send({t:'go',m,tie});go(m,tie)}
function go(m,tie){ // empate: roleta antes de começar
  const els=[...$('vote').querySelectorAll('.map')];let i=0,n=tie?13+(els.findIndex(e=>e.dataset.m==m)+1)%els.length:0;
  const start=()=>{$('vmsg').textContent=(tie?'SORTEADO: ':'ESCOLHIDO: ')+MAPS[m].name;els.forEach(e=>e.classList.toggle('sel',e.dataset.m==m));sfx('vai');setTimeout(()=>{if(net.conn)startGame('net',m)},1200)};
  if(!tie)return start();$('vmsg').textContent='EMPATE! Sorteando…';
  const spin=()=>{if(i>=n)return start();els.forEach((e,k)=>e.classList.toggle('sel',k==i%els.length));sfx('bip');i++;setTimeout(spin,80+i*14)};spin()}
let foeAgain=false;
function checkAgain(){if(net.host&&foeAgain&&$('bAgain').again){foeAgain=false;send({t:'vmenu'});openVote()}}
function onData(d){
  switch(d.t){
    case 'hello':foeInfo={char:d.char|0,skins:d.skins||{},primary:WEAPONS[d.primary]?d.primary:'rifle'};openVote();break;
    case 'vote':if(MAPS[d.m]){net.votes[1]=d.m;mark(d.m,'RIVAL');resolve()}break;
    case 'go':go(d.m,d.tie);break;
    case 's':if(foe.net){d.at=performance.now();foe.net.push(d);if(foe.net.length>30)foe.net.shift()}break;
    case 'shot':{if(!playing())break;const mz=eyeOf(foe).addScaledVector(dirOf(foe.yaw,foe.pitch),.8);mz.y-=.25;for(const e of d.e){const v=V(...e);tracer(mz,v);bits(v,0x9a978a,1,1.5,.05)}sprite(WORLD.scene,mz,.5,0xffffff,.05,1);sfxAt(d.w,foe.pos);break}
    case 'sfx':if(playing())sfxAt(d.n,foe.pos);break;
    case 'dmg':damageMe(d.d,foe.pos);break;
    case 'hp':foe.hp=d.v;break;
    case 'nade':if(playing())throwNade(V(...d.p),V(...d.v),false,true);break;
    case 'died':if(net.host){kill(1)}break;
    case 'round':endRound(d.w,d.s);break;
    case 'next':startRound();break;
    case 'again':foeAgain=true;checkAgain();break;
    case 'vmenu':openVote();break;
    case 'bye':lost();break;
  }
}
// granada do rival: o dano é calculado por quem lançou (chega como 'dmg')
loadMap('shopping');requestAnimationFrame(frame);
// novidades: abre sozinha uma vez a cada versão nova
$('notes').innerHTML=PATCH.map((p,i)=>`<h3>v${p.v} · ${p.d}${i?'':' <em>NOVO</em>'}</h3><ul>${p.n.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('');
$('bNews').textContent='NOVIDADES · v'+PATCH[0].v;
if(CFG.seen!==PATCH[0].v){CFG.seen=PATCH[0].v;save();show('news')}
