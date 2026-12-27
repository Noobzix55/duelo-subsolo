// ===== JOGO =====
const $=id=>document.getElementById(id), cv=$('c'), TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search);
const ren=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});ren.autoClear=false;
const cam=new T3.PerspectiveCamera(78,1,.06,200);cam.rotation.order='YXZ';
const vmScene=new T3.Scene(),vmCam=new T3.PerspectiveCamera(55,1,.01,10),vm=new T3.Group();vmScene.add(new T3.HemisphereLight(0xdde6ff,0x333028,1.05),vm);
const sun=new T3.DirectionalLight(0xfff0d0,.5);sun.position.set(-1,2,1);vmScene.add(sun);
function resize(){const k=CFG.q==2?Math.min(.5,260/Math.min(innerWidth,innerHeight)):CFG.perf?Math.min(.7,400/Math.min(innerWidth,innerHeight)):Math.min(1,720/Math.min(innerWidth,innerHeight))*(TOUCH?.8:.75);document.body.classList.toggle('perf',CFG.perf);document.body.classList.toggle('potato',CFG.q==2);ren.setPixelRatio(k);ren.setSize(innerWidth,innerHeight,false);cam.aspect=vmCam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();vmCam.updateProjectionMatrix()}

const store=(()=>{try{return JSON.parse(localStorage.getItem('duelo')||'{}')}catch(e){return{}}})();
const CFG=Object.assign({primary:'rifle',skins:{},char:0,sens:1,vol:.7},store);VOL=CFG.vol;
// gráficos: 0 normal, 1 desempenho, 2 batata
if(CFG.q===undefined)CFG.q=(CFG.perf===undefined?TOUCH:CFG.perf)?1:0;CFG.perf=CFG.q>0;
const flat=new WeakMap();
function potato(root){if(CFG.q<2)return;root.traverse(o=>{if(!o.isMesh)return;const arr=Array.isArray(o.material);if(!(arr?o.material:[o.material]).some(m=>m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
  const g=o.geometry,n=g.attributes.normal;if(!g.attributes.color){const c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++)c.fill(n.getY(i)>.5?1:n.getY(i)<-.5?.45:Math.abs(n.getX(i))>.5?.65:.82,i*3,i*3+3);g.setAttribute('color',new T3.BufferAttribute(c,3))}
  const to=m=>{let b=flat.get(m);if(!b)flat.set(m,b=new T3.MeshBasicMaterial({map:m.map,color:m.color,transparent:m.transparent,opacity:m.opacity,side:m.side,vertexColors:true}));return b};o.material=arr?o.material.map(to):to(o.material)})}
addEventListener('resize',resize);resize();
const save=()=>{try{localStorage.setItem('duelo',JSON.stringify(CFG))}catch(e){}};
const skinOf=id=>CFG.skins[id]||0;

let mode='menu',mapId='shopping',paused=false,screen='main';
const me=Actor(),foe=Actor();let foeModel=null,foeInfo={char:1,skins:{},primary:'rifle'};
const M={state:'off',t:0,score:[0,0],round:0,time:90};
let heat=0,ammo={},slot=0,cool=0,reload=0,drawT=0,recoil=0,swing=0,inspect=0,ads=0,shake=0,bobT=0,swayX=0,swayY=0,vmGun=null,roll=0,fovKick=0,hurtA=0,hmT=0,dirA=0,dirFrom=null,flashT=0;
const fx=[],nades=[];

function loadMap(id){if(WORLD)WORLD.scene.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose()});mapId=id;WORLD=MAPS[id].make();if(CFG.perf)lighten(WORLD.scene);potato(WORLD.scene);cam.far=CFG.perf?70:200;cam.updateProjectionMatrix();fx.length=0;nades.length=0;buildNav()}
function show(id){screen=id;document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id==id));if(id=='arsenal')arsenal()}
function playing(){return mode=='bot'||mode=='net'}

// ---------- efeitos ----------
const dot=canvas(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.35,'#fd6');r.addColorStop(1,'#f600');g.fillStyle=r;g.fillRect(0,0,32,32)}),dotT=new T3.CanvasTexture(dot);
// luzes pontuais são o que mais pesa no celular: troca por luz geral
function lighten(sc){for(const l of [...sc.children]){if(l.isPointLight){l.intensity=0;sc.remove(l)}else if(l.isHemisphereLight)l.intensity+=.4}const d=new T3.DirectionalLight(0xfff4e0,.3);d.position.set(1,3,2);sc.add(d)}
// efeitos reaproveitados (nada é criado a cada tiro depois do aquecimento)
const pools={},BOXG=new T3.BoxGeometry(1,1,1),bitMats={};
function take(key,make){const p=pools[key]||(pools[key]=[]),o=p.pop()||make();o.userData.key=key;return o}
function sprite(scene,p,s,color,life,add){const m=take('s'+color+add,()=>new T3.Sprite(new T3.SpriteMaterial({map:dotT,color,transparent:true,blending:add?T3.AdditiveBlending:T3.NormalBlending,depthWrite:false})));m.material.opacity=1;m.position.copy(p);m.scale.setScalar(s);scene.add(m);fx.push({o:m,t:life,max:life});return m}
function bits(p,color,n,sp,s=.07){if(CFG.q==2)return;if(CFG.perf){if(Math.random()<.5&&n<3)return;n=Math.min(Math.ceil(n/3),8)}const mt=bitMats[color]||(bitMats[color]=new T3.MeshBasicMaterial({color}));for(let i=0;i<n;i++){const o=take('b',()=>new T3.Mesh(BOXG,mt));o.material=mt;o.scale.setScalar(s);o.position.copy(p);WORLD.scene.add(o);fx.push({o,t:rnd(.25,.6),v:V(rnd(-1,1),rnd(-.3,1.3),rnd(-1,1)).multiplyScalar(sp)})}}
function tracer(a,b){const o=take('t',()=>{const l=new T3.Line(new T3.BufferGeometry().setFromPoints([V(),V()]),new T3.LineBasicMaterial({color:0xffe9a0,transparent:true}));l.frustumCulled=false;return l});const q=o.geometry.attributes.position;q.setXYZ(0,a.x,a.y,a.z);q.setXYZ(1,b.x,b.y,b.z);q.needsUpdate=true;o.material.opacity=1;WORLD.scene.add(o);fx.push({o,t:.07,max:.07})}
function warmup(){const p=V(0,-30,0);tracer(p,p);bits(p,0x9a978a,6,0,.01);bits(p,0xa01010,6,0,.01);sprite(WORLD.scene,p,.01,0xffffff,.05,1);ren.compile(WORLD.scene,cam)}
function pan(p){const dx=p.x-me.pos.x,dz=p.z-me.pos.z,d=Math.hypot(dx,dz)||1;return clamp((dx*Math.cos(me.yaw)-dz*Math.sin(me.yaw))/d,-1,1)}
function sfxAt(n,p){sfx(n,pan(p),me.pos.distanceTo(p))}

// ---------- armas ----------
function slots(){return[CFG.primary,'pistola','faca','granada']}
function refill(){ammo={};for(const id of slots())ammo[id]={m:WEAPONS[id].mag,r:WEAPONS[id].res}}
function equip(i,force){i=(i+4)%4;if(!force&&(i==slot||me.dead))return;const id=slots()[i];if(id=='granada'&&!ammo[id].m){if(!force)return}slot=i;me.w=id;reload=0;drawT=.35;inspect=0;ads=0;inp.ads=false;heat=0;
  vm.traverse(o=>{o.isMesh&&o.geometry.dispose()});vm.clear();vmGun=gunModel(id,skinOf(id),true);vmGun.scale.setScalar(.88);vm.add(vmGun);potato(vmGun);sfx('troca')}
function cycle(d){let i=slot+d;if(slots()[(i+4)%4]=='granada'&&!ammo.granada.m)i+=d;equip(i)}
function startReload(){const W=WEAPONS[me.w],a=ammo[me.w];if(reload>0||!W.rel||a.m>=W.mag||!a.r||me.dead)return;reload=W.rel;inspect=0;sfx('recarga')}
function eyeOf(a){return V(a.pos.x,a.pos.y+a.h-.18,a.pos.z)}
function dirOf(yaw,pitch){return V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}
// calcula um disparo de 'att' contra 'def'
function shoot(att,def,W,spread){
  const o=eyeOf(att),ends=[];let dmg=0,head=false;
  for(let i=0;i<W.pel;i++){const d=dirOf(att.yaw+rnd(-spread,spread),att.pitch+rnd(-spread,spread)),wall=rayWorld(o,d),h=def.dead?{t:1e9}:rayActor(o,d,def);
    const t=Math.min(wall,h.t),end=o.clone().addScaledVector(d,t);ends.push(end);
    if(h.t<wall){const fall=W.pel>1?clamp(1.4-t/14,.25,1):W.auto?clamp(1.25-t/60,.65,1):1;dmg+=W.dmg*(h.head?W.head:1)*fall;head=head||h.head;bits(end,0xa01010,3,2)}
    else if(wall<100){bits(end,0x9a978a,2,1.6,.05);sprite(WORLD.scene,end,.18,0xffffff,.08,1)}}
  return{o,ends,dmg:Math.round(dmg),head}
}
function melee(att,def,W){const o=eyeOf(att),d=dirOf(att.yaw,att.pitch),h=rayActor(o,d,def);if(def.dead||h.t>W.range||rayWorld(o,d,h.t)<h.t)return 0;const back=Math.cos(att.yaw-def.yaw)>.5;return back?150:W.dmg}
function fire(){
  const id=me.w,W=WEAPONS[id],a=ammo[id];if(cool>0||drawT>.1||me.dead||M.state!='live')return;
  if(reload>0){if(id=='escopeta'&&a.m>0)reload=0;else return}
  inspect=0;
  if(id=='faca'){cool=W.rate;swing=1;sfx('faca');send({t:'sfx',n:'faca'});const d=melee(me,foe,W);if(d){sfx('corte');damageFoe(d,false)}return}
  if(!a.m){cool=.25;sfx('vazio');startReload();return}
  a.m--;cool=W.rate;
  if(id=='granada'){swing=1;sfx('pino');const d=dirOf(me.yaw,me.pitch);throwNade(eyeOf(me),d.multiplyScalar(16).add(V(0,3,0)).add(me.vel.clone().multiplyScalar(.5)),true);setTimeout(()=>{if(me.w=='granada'&&!me.dead)equip(0)},350);return}
  const sp=(ads>.6?W.ads:W.spread)*(me.ground?1:1.7)*(me.sliding?.8:1)+(Math.hypot(me.vel.x,me.vel.z)>6&&id!='escopeta'?.008:0)+(W.auto?Math.min(heat,10)*.0035:0);heat++;
  const s=shoot(me,foe,W,sp);
  sfx(id);recoil=1;shake=Math.max(shake,W.kick*2);me.pitch+=W.kick*.45;me.yaw+=rnd(-1,1)*W.kick*.15;flashT=.05;
  const muzzle=V(.17,-.14,-.8).applyEuler(cam.rotation).add(cam.position);if(ads>.6)muzzle.copy(cam.position).y-=.1;
  for(let i=0;CFG.q<2&&i<s.ends.length;i+=CFG.perf?3:1)tracer(muzzle,s.ends[i]);
  send({t:'shot',w:id,e:s.ends.map(e=>[+e.x.toFixed(2),+e.y.toFixed(2),+e.z.toFixed(2)])});
  if(s.dmg)damageFoe(s.dmg,s.head);
  if(!a.m&&id!='sniper')setTimeout(()=>{if(me.w==id)startReload()},250);
}
function damageFoe(d,head){
  if(foe.dead||M.state!='live')return;hmT=1;sfx(head?'head':'hit');$('hm').style.filter=head?'sepia(1) saturate(9) hue-rotate(-50deg)':'';
  const n=document.createElement('div');n.className='dn';n.textContent=d;n.style.left=(50+rnd(-6,6))+'%';n.style.top=(44+rnd(-4,4))+'%';if(head)n.style.color='#ffd35a';$('hud').appendChild(n);setTimeout(()=>n.remove(),800);
  foe.hp=Math.max(0,foe.hp-d);
  if(mode=='net')send({t:'dmg',d,head});else if(!foe.hp)kill(1,head);
}
function damageMe(d,from){
  if(me.dead||(M.state!='live'&&!(mode=='net'&&M.state=='count')))return;me.hp=Math.max(0,me.hp-d);hurtA=1;shake=Math.max(shake,.06);sfx('dor');if(from){dirFrom=from.clone();dirA=1}
  if(mode=='net'){send({t:'hp',v:me.hp});if(!me.hp){me.dead=true;sfx('morte');if(net.host)kill(0);else send({t:'died'})}}
  else if(!me.hp)kill(0);
}
// ---------- granadas ----------
function throwNade(p,v,mine,remote){const o=gunModel('granada',0);potato(o);o.position.copy(p);WORLD.scene.add(o);nades.push({o,p:p.clone(),v:v.clone(),t:1.8,mine,remote});if(mine&&!remote)send({t:'nade',p:p.toArray(),v:v.toArray()})}
function updNades(dt){for(let i=nades.length-1;i>=0;i--){const n=nades[i];n.t-=dt;n.v.y-=18*dt;const L=n.v.length()*dt;if(L>.001){const d=n.v.clone().normalize(),t=rayWorld(n.p,d,L+.1);
    if(t<L+.1){for(const ax of ['x','y','z']){const q=n.p.clone();q[ax]+=n.v[ax]*dt;if(WORLD.solids.some(s=>q.x>s.x0-.06&&q.x<s.x1+.06&&q.y>s.y0-.06&&q.y<s.y1+.06&&q.z>s.z0-.06&&q.z<s.z1+.06)){n.v[ax]*=-.45;n.v.multiplyScalar(.8)}else n.p[ax]=q[ax]}}else n.p.addScaledVector(n.v,dt)}
    n.o.position.copy(n.p);n.o.rotation.x+=dt*9;
    if(n.t<=0){WORLD.scene.remove(n.o);nades.splice(i,1);explode(n)}}}
function explode(n){const p=n.p.clone().add(V(0,.3,0));sfxAt('boom',p);sprite(WORLD.scene,p,6,0xffcc88,.25,1);for(let i=0;i<8;i++)sprite(WORLD.scene,p.clone().add(V(rnd(-1,1),rnd(0,1.2),rnd(-1,1))),rnd(1,2.2),0x555555,rnd(.4,.9));bits(p,0xffaa33,30,7);
  shake=Math.max(shake,.25/(1+me.pos.distanceTo(p)*.2));
  const dmgAt=a=>{const c=V(a.pos.x,a.pos.y+1,a.pos.z),d=c.distanceTo(p);if(d>6)return 0;const dir=c.sub(p).normalize();return rayWorld(p,dir,d)<d-.1?0:Math.round(110*(1-d/6.5))};
  // cada lado aplica o dano da SUA granada no inimigo e em si mesmo
  if(n.remote)return;const df=dmgAt(foe),dm=dmgAt(me);
  if(n.mine){if(df)damageFoe(df,false);if(dm)damageMe(Math.round(dm*.5),p)}else if(dm)damageMe(dm,p);
}

// ---------- rounds (o anfitrião ou o jogo local manda) ----------
function big(s,c){const e=$('big');e.textContent=s;e.style.color=c||'#fff';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
function newMatch(){M.score=[0,0];M.round=0;startRound()}
function startRound(){
  M.round++;M.state='count';M.t=3.2;M.time=WORLD.time||90;M.last=4;
  const s=WORLD.spawns,mine=(mode=='net'&&!net.host)?1:0;const flip=M.round%2?0:1;
  spawn(me,s[mine^flip]);spawn(foe,s[(1-mine)^flip]);refill();inp.fire=inp.fireEdge=inp.jump=inp.slide=false;equip(0,true);
  for(const n of nades)WORLD.scene.remove(n.o);nades.length=0;
  if(foeModel)WORLD.scene.remove(foeModel);foeModel=charModel(foeInfo.char,foeInfo.primary,foeInfo.skins[foeInfo.primary]);potato(foeModel);WORLD.scene.add(foeModel);foe.w=foeInfo.primary;
  foe.net=[];if(mode=='bot'){foe.ai={seen:0,str:1,strT:0,repath:0,path:[],k:0,fire:false,stuck:0,sp:foe.pos.clone(),cool:0,ammo:WEAPONS[foe.w].mag};}
  hud();warmup();if(mapId=='metro')sfx('trem');
}
// who: 1 = eu venci o round, 0 = o inimigo venceu, -1 = empate
function kill(who,head){
  if(M.state!='live'&&!(mode=='net'&&M.state=='count'))return;
  if(who==1){foe.dead=true}else if(who==0){me.dead=true;if(mode=='bot')sfx('morte')}
  const score=M.score.slice();if(who==1)score[0]++;if(who==0)score[1]++;
  if(mode=='net')send({t:'round',s:[score[1],score[0]],w:who<0?-1:1-who});
  endRound(who,score,head);
}
function endRound(who,score,head){
  M.state='over';M.score=score;M.t=3;
  if(who==1){foe.dead=true;sfx('kill');big(head?'HEADSHOT!':'ELIMINADO!','#6f9');feed('Você ▸ Rival')}
  else if(who==0){me.dead=true;big('VOCÊ CAIU','#f54');feed('Rival ▸ Você')}else big('EMPATE');
  hud();
}
function matchOver(){M.state='end';document.exitPointerLock&&document.exitPointerLock();const win=M.score[0]>M.score[1];$('eres').textContent=win?'VITÓRIA':'DERROTA';$('eres').style.color=win?'#ffd35a':'#e0483a';$('escore').textContent=M.score.join(' × ');$('bAgain').textContent='REVANCHE';$('bAgain').again=false;show('end');sfx(win?'kill':'morte')}
function feed(s){const e=document.createElement('div');e.textContent=s;$('feed').appendChild(e);setTimeout(()=>e.remove(),3500)}

function startGame(m,map){
  mode=m;paused=false;loadMap(map);if(m=='bot'){foe.diff=diff;foeInfo={char:(CFG.char+1)%3,primary:['rifle','escopeta','rifle'][Math.random()*3|0],skins:{rifle:Math.random()*6|0,escopeta:1}}}
  $('hud').style.display='block';$('touch').style.display=TOUCH?'block':'none';$('rot').classList.add('need');show('');newMatch();fullscreen();lock();
  if(TOUCH){const r=document.documentElement.requestFullscreen;r&&r.call(document.documentElement).then(()=>screenOrientationLock()).catch(()=>{})}
}
function screenOrientationLock(){try{window.screen&&0;const o=globalThis.screen.orientation;o&&o.lock&&o.lock('landscape').catch(()=>{})}catch(e){}}
function toMenu(){rain(0);netClose();mode='menu';paused=false;M.state='off';document.exitPointerLock&&document.exitPointerLock();$('hud').style.display='none';$('touch').style.display='none';$('rot').classList.remove('need');loadMap('shopping');show('main')}
// tela cheia no PC + trava de atalhos (Chrome/Edge); aviso antes de fechar a aba em partida
function fullscreen(){if(TOUCH)return;const el=document.documentElement;const lk=()=>navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock(['KeyW','KeyT','KeyN','Tab','Digit1','Digit2','Digit3','Digit4']).catch(()=>{});
  if(document.fullscreenElement)lk();else if(el.requestFullscreen)el.requestFullscreen().then(lk).catch(()=>{})}
addEventListener('beforeunload',e=>{if(playing()&&M.state!='end'){e.preventDefault();e.returnValue=''}});
function lock(){if(!TOUCH&&cv.requestPointerLock){try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}}

// ---------- entrada ----------
const keys={},inp={fire:false,fireEdge:false,ads:false,jump:false,slide:false,joy:null,jx:0,jy:0};
addEventListener('keydown',e=>{if(!playing())return;const k=e.code;if(['Space','Tab'].includes(k)||e.ctrlKey||e.metaKey)e.preventDefault();if(e.repeat){return}keys[k]=1;
  if(k=='Space')inp.jump=true;if(k=='KeyC')inp.slide=true;if(k=='KeyR')startReload();if(k=='KeyF'&&reload<=0)inspect=2;if(k=='KeyG')equip(3);
  if(/^Digit[1-4]$/.test(k))equip(+k[5]-1);if(k=='KeyQ')cycle(1);if(k=='Escape'&&!document.pointerLockElement)setPause(!paused)});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.fire=inp.ads=false});
addEventListener('mousedown',e=>{if(!playing()||paused||TOUCH||screen)return;if(!document.pointerLockElement){lock();return}if(e.button==0){inp.fire=inp.fireEdge=true}if(e.button==2)inp.ads=true});
addEventListener('mouseup',e=>{if(e.button==0)inp.fire=false;if(e.button==2)inp.ads=false});
addEventListener('contextmenu',e=>e.preventDefault());
function look(dx,dy,k){const s=k*CFG.sens*(ads>.5?(me.w=='sniper'?.3:.65):1);me.yaw-=dx*s;me.pitch=clamp(me.pitch-dy*s,-1.5,1.5);swayX=clamp(swayX+dx*.0004,-.06,.06);swayY=clamp(swayY+dy*.0004,-.05,.05)}
addEventListener('mousemove',e=>{if(document.pointerLockElement&&playing()&&!me.dead)look(e.movementX,e.movementY,.0022)});
addEventListener('wheel',e=>{if(playing()&&!paused)cycle(Math.sign(e.deltaY)||1)},{passive:true});
function setPause(v){if(!playing()||M.state=='end')return;paused=v;show(v?'pause':'');if(v){document.exitPointerLock&&document.exitPointerLock();inp.fire=false}}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing()&&!TOUCH&&!screen&&M.state!='end')setPause(true)});
// celular
const touches={},tz=$('touch'),joy=$('joy');
[['ATIRAR','fire',22,74,86],['PULAR','jump',20,172],['DESLIZAR','slide',106,150],['MIRA','ads',132,66],['RECARGA','rel',22,250],['TROCAR','sw',108,232],['II','pz',null,null,40]].forEach(([n,id,r,b,s])=>{
  const e=document.createElement('div');e.className='tb';e.textContent=n;e.dataset.b=id;if(id=='pz'){e.style.left='12px';e.style.top='12px'}else{e.style.right=`calc(${r}px + env(safe-area-inset-right))`;e.style.bottom=b+'px'}if(s){e.style.width=e.style.height=s+'px'}tz.appendChild(e)});
function joyPos(x,y){joy.style.left=x-60+'px';joy.style.top=y-60+'px'}
function joyHome(){joy.style.left='30px';joy.style.top=(innerHeight-170)+'px';$('knob').style.transform=''}
tz.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();const b=e.target.dataset.b;try{tz.setPointerCapture(e.pointerId)}catch(_){}
  const t={x:e.clientX,y:e.clientY,b};touches[e.pointerId]=t;
  if(b){e.target.classList.add('dn2');t.el=e.target;if(b=='fire')inp.fire=inp.fireEdge=true;if(b=='jump')inp.jump=true;if(b=='slide'){inp.slide=true;keys.TS=1}if(b=='ads')inp.ads=!inp.ads;if(b=='rel')startReload();if(b=='sw')cycle(1);if(b=='pz')setPause(true)}
  else if(e.clientX<innerWidth*.4&&inp.joy==null){inp.joy=e.pointerId;joyPos(t.x,t.y)}});
tz.addEventListener('pointermove',e=>{const t=touches[e.pointerId];if(!t)return;
  if(e.pointerId==inp.joy){let dx=e.clientX-t.x,dy=e.clientY-t.y;const l=Math.hypot(dx,dy),m=55;if(l>m){dx*=m/l;dy*=m/l}inp.jx=dx/m;inp.jy=dy/m;$('knob').style.transform=`translate(${dx}px,${dy}px)`}
  else if(!t.b||t.b=='fire'){if(!me.dead)look(e.clientX-t.x,e.clientY-t.y,.0055);t.x=e.clientX;t.y=e.clientY}});
function tEnd(e){const t=touches[e.pointerId];if(!t)return;delete touches[e.pointerId];if(t.el)t.el.classList.remove('dn2');if(t.b=='fire')inp.fire=false;if(t.b=='slide')keys.TS=0;if(e.pointerId==inp.joy){inp.joy=null;inp.jx=inp.jy=0;joyHome()}}
tz.addEventListener('pointerup',tEnd);tz.addEventListener('pointercancel',tEnd);joyHome();addEventListener('resize',joyHome);

// ---------- HUD ----------
const uiC=new Map();function css(el,k,v){const key=(el.id||el.dataset.k)+k;if(uiC.get(key)!==v){uiC.set(key,v);el.style[k]=v}}
function txtSet(id,v){const e=$(id);v=String(v);if(e.textContent!==v)e.textContent=v}
function hud(){
  txtSet('hpn',Math.ceil(me.hp));css($('hpf'),'transform',`scaleX(${me.hp/150})`);css($('hpl'),'transform',`scaleX(${me.hp/150})`);css($('enf'),'transform',`scaleX(${(me.en|0)/100})`);$('enf').style.filter=me.tired?'hue-rotate(150deg)':'';
  const W=WEAPONS[me.w],a=ammo[me.w];txtSet('wn',W.n+(reload>0?' · RECARREGANDO':''));txtSet('am',me.w=='faca'?'∞':a?a.m:0);txtSet('res',W.res?'/ '+a.r:'');
  txtSet('s0',M.score[0]);txtSet('s1',M.score[1]);txtSet('tm',Math.ceil(M.time));$('ehp').firstChild.style.width=(foe.hp/150*100)+'%';
  const x=$('xh'),gap=4+((ads>.6?W.ads:W.spread)||.005)*300+recoil*6+(me.ground?0:6);x.style.display=(me.w=='sniper'||ads>.6)&&me.w!='faca'?'none':'';
  [...x.children].forEach((u,i)=>{const v=i<2;u.dataset.k='x'+i;css(u,'width',v?'2px':'8px');css(u,'height',v?'8px':'2px');css(u,'left',(v?-1:i==2?-gap-8:gap|0)+'px');css(u,'top',(v?(i==0?-gap-8:gap|0):-1)+'px')});
}

// ---------- simulação ----------
function updMe(dt){
  if(me.dead)return;
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),run=keys.ShiftLeft||keys.ShiftRight;
  if(inp.joy!=null){f=-inp.jy;r=inp.jx;run=Math.hypot(f,r)>.95&&f>.5}
  const s=Math.sin(me.yaw),c=Math.cos(me.yaw),live=M.state!='count';
  const ctl={x:live?-s*f+c*r:0,z:live?-c*f-s*r:0,run:run&&!inp.ads,jump:live&&inp.jump,slide:live&&inp.slide,hold:keys.KeyC||keys.TS,ads:inp.ads};
  inp.jump=inp.slide=false;
  physics(me,ctl,dt,e=>{sfx(e);if(e!='passo')send({t:'sfx',n:e});if(e=='queda')shake=.05});
  if(!me.hp&&M.state=='live'){me.hp=1;damageMe(1)}
  const W=WEAPONS[me.w];
  if(inp.fireEdge||(inp.fire&&W.auto))fire();inp.fireEdge=false;
  if(TOUCH&&inp.fire&&!W.auto&&cool<=0)fire();
}
function updFoe(dt,now){
  if(mode=='bot'){
    if(!foe.dead&&M.state!='count'){const c=botThink(foe,me,dt,now);physics(foe,c,dt,e=>sfxAt(e,foe.pos));
      const a=foe.ai,W=WEAPONS[foe.w];a.cool-=dt;heat=Math.max(0,heat-dt*(inp.fire?2:14));
      if(a.fire&&a.cool<=0&&M.state=='live'){const D=DIFF[foe.diff];
        if(!a.ammo){a.ammo=W.mag;a.cool=W.rel}else{a.ammo--;a.cool=W.rate*(W.auto?(a.ammo%6?1.3:4):1.5);
          const s=shoot(foe,me,W,W.spread*.5+D.err);const mz=eyeOf(foe).addScaledVector(dirOf(foe.yaw,foe.pitch),.8);mz.y-=.25;for(const e of s.ends)tracer(mz,e);sprite(WORLD.scene,mz,.5,0xffffff,.05,1);sfxAt(foe.w,foe.pos);
          if(s.dmg)damageMe(Math.round(s.dmg*D.dmg),foe.pos)}}}
  }else{ // interpolação: mostra o rival ~100ms no passado
    const b=foe.net,t=performance.now()-110;while(b.length>2&&b[1].at<t)b.shift();
    if(b.length){const A=b[0],B=b[1]||A,k=clamp((t-A.at)/((B.at-A.at)||1),0,1),L=(i)=>A.p[i]+(B.p[i]-A.p[i])*k;
      const nx=L(0),ny=L(1),nz=L(2);foe.vel.set((B.p[0]-A.p[0])/((B.at-A.at)/1000||1),0,(B.p[2]-A.p[2])/((B.at-A.at)/1000||1));foe.pos.set(nx,ny,nz);
      foe.yaw=A.y+Math.atan2(Math.sin(B.y-A.y),Math.cos(B.y-A.y))*k;foe.pitch=B.pi;foe.sliding=B.sl;foe.ground=B.g;foe.h=B.sl?1:1.8;if(B.w!=foe.w){foe.w=B.w;setHeld(foeModel,foe.w,foeInfo.skins[foe.w]||0);potato(foeModel)}}
  }
  if(foeModel)animChar(foeModel,foe,dt);
}
function updMatch(dt){
  if(M.state=='count'){const n=Math.ceil(M.t-.2);if(n!=M.last&&n>0){M.last=n;big(String(n),'#ffd35a');sfx('bip')}M.t-=dt;if(M.t<=0){M.state='live';big('LUTE!','#fff');sfx('vai');setTimeout(()=>{if(M.state=='live')$('big').textContent=''},800)}}
  else if(M.state=='live'){M.time=Math.max(0,M.time-dt);if(!M.time&&(mode=='bot'||net.host))kill(me.hp>foe.hp?1:me.hp<foe.hp?0:-1)}
  else if(M.state=='over'){M.t-=dt;if(M.t<=0){$('big').textContent='';if(Math.max(...M.score)>=5)matchOver();else if(mode=='bot')startRound();else if(net.host){send({t:'next'});startRound()}}}
}
function updView(dt){
  const W=WEAPONS[me.w],sp=Math.hypot(me.vel.x,me.vel.z);
  cool-=dt;drawT=Math.max(0,drawT-dt);recoil=Math.max(0,recoil-dt*7);swing=Math.max(0,swing-dt*3.2);inspect=Math.max(0,inspect-dt);shake*=Math.exp(-9*dt);hurtA=Math.max(0,hurtA-dt*1.6);hmT=Math.max(0,hmT-dt*4);dirA=Math.max(0,dirA-dt);flashT-=dt;
  if(reload>0){reload-=dt;if(reload<=0){const a=ammo[me.w],n=Math.min(W.mag-a.m,a.r);a.m+=n;a.r-=n}}
  const wantAds=inp.ads&&!me.dead&&reload<=0&&me.w!='faca'&&me.w!='granada'&&!(me.w=='sniper'&&cool>.7);ads+=((wantAds?1:0)-ads)*Math.min(1,dt*14);
  if(me.ground&&!me.sliding)bobT+=dt*sp*1.7;
  const bob=(1-ads*.85)*Math.min(1,sp/7);swayX*=Math.exp(-8*dt);swayY*=Math.exp(-8*dt);
  roll+=((me.sliding?.09:me.wall?me.wall[0]*.04:(keys.KeyA?.015:0)-(keys.KeyD?.015:0))-roll)*Math.min(1,dt*10);
  fovKick+=((me.sliding?12:sp>7?7:0)-fovKick)*Math.min(1,dt*7);
  me.eye=me.eye===undefined?1.62:me.eye+((me.dead?.35:me.h-.18)-me.eye)*Math.min(1,dt*12);
  cam.position.set(me.pos.x,me.pos.y+me.eye+Math.sin(bobT*2)*.035*bob,me.pos.z);
  cam.rotation.set(me.pitch+rnd(-1,1)*shake*.3,me.yaw+rnd(-1,1)*shake*.3,roll+(me.dead?.5:0));
  const fov=78+fovKick+(W.zoom?(W.zoom-78)*ads:0);if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
  if(!vmGun)return;
  const u=vmGun.userData,d=drawT/.35,rl=reload>0?1-reload/W.rel:0,dip=reload>0?Math.sin(Math.min(1,rl*1.15)*Math.PI):0,ins=inspect>0?Math.sin(Math.min(1,(2-inspect)*3,inspect*3)*Math.PI/2):0;
  const base=me.w=='pistola'?V(.17,-.17,-.44):me.w=='faca'?V(.22,-.2,-.42):me.w=='granada'?V(.22,-.2,-.45):me.w=='sniper'?V(.19,-.22,-.52):V(.17,-.19,-.42);
  const aim=me.w=='pistola'?V(0,-.11,-.4):V(0,-.11,-.34);base.lerp(aim,ads);
  vm.position.set(base.x+Math.cos(bobT)*.018*bob-swayX-ins*.1,base.y-Math.abs(Math.sin(bobT))*.016*bob+swayY-d*d*.35-dip*.12+Math.sin(performance.now()/600)*.003-(me.sliding?.03:0),base.z+recoil*(me.w=='pistola'?.07:.1));
  vm.rotation.set(recoil*(me.w=='pistola'?.3:.14)-d*.9-dip*.25+swayY,-swayX*2+ins*1.2+(me.w=='pistola'?.04:.02)*(1-ads),dip*.6+ins*.5+(me.sliding?.25:0)*(1-ads)+(sp>7&&!inp.fire&&ads<.1?.12:0));
  if(swing>0){const k=Math.sin(swing*Math.PI);vm.position.x-=k*.28;vm.position.z-=k*.2;vm.rotation.y+=k*1.3;vm.rotation.z+=k*.7}
  if(u.mag&&me.w!='granada'){u.mag.position.y=u.magY-(rl>.18&&rl<.62?Math.sin((rl-.18)/.44*Math.PI)*.4:0)}
  if(u.slide)u.slide.position.z=u.slideZ+(me.w=='pistola'?recoil*.07+(!ammo[me.w].m?.06:0):Math.sin(clamp(1-cool/W.rate,0,1)*Math.PI)*.09*(me.w!='rifle'&&cool>0?1:0));
  if(u.lh&&reload>0){u.lh.position.y=(me.w=='pistola'?-.13:-.09)-(rl>.15&&rl<.7?Math.sin((rl-.15)/.55*Math.PI)*.3:0)}
  if(flashT>0&&!u.fl){u.fl=new T3.Sprite(new T3.SpriteMaterial({map:dotT,blending:T3.AdditiveBlending,depthTest:false}));vmGun.add(u.fl)}
  if(u.fl){u.fl.visible=flashT>0;u.fl.position.set(0,.03,u.muz-.04);u.fl.scale.setScalar(rnd(.18,.34));u.fl.material.rotation=rnd(0,6)}
  vm.visible=!me.dead&&!(me.w=='sniper'&&ads>.8);
}
function updFx(dt){for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t-=dt;if(f.v){f.v.y-=9*dt;f.o.position.addScaledVector(f.v,dt)}if(f.max)f.o.material.opacity=Math.max(0,f.t/f.max);if(f.t<=0){f.o.parent&&f.o.parent.remove(f.o);(pools[f.o.userData.key]||[]).push(f.o);fx.splice(i,1)}}}

let last=performance.now(),netT=0;
function step(dt,now){
  if(playing()){
    const frozen=(paused&&mode=='bot')||M.state=='end';
    if(!frozen){
      if(!paused)updMe(dt);else physics(me,{x:0,z:0},dt,()=>{});
      updFoe(dt,now);updNades(dt);updMatch(dt);updView(dt);updFx(dt);hud();
      rain(cam.position.x<-9.6&&mapId=='metro'?1:mapId=='metro'?.15:0);css($('hurt'),'opacity',Math.max(hurtA*.8,me.hp<45&&!me.dead?.35+Math.sin(now/180)*.15:0));css($('hm'),'opacity',hmT);css($('hm'),'transform',`scale(${1+hmT*.4})`);
      if(!CFG.perf){$('speed').style.opacity=clamp((Math.hypot(me.vel.x,me.vel.z)-9)/8,0,.6);$('speed').style.transform=`rotate(${Math.random()*9}deg) scale(1.4)`}
      css($('scope'),'display',me.w=='sniper'&&ads>.8?'block':'none');
      if(dirFrom){const a=Math.atan2(dirFrom.x-me.pos.x,-(dirFrom.z-me.pos.z))+me.yaw;$('dir').style.opacity=dirA;$('dir').style.transform=`rotate(${a}rad)`}
      netT+=dt;if(mode=='net'&&netT>.033){netT=0;send({t:'s',p:[+me.pos.x.toFixed(2),+me.pos.y.toFixed(2),+me.pos.z.toFixed(2)],y:+me.yaw.toFixed(3),pi:+me.pitch.toFixed(3),sl:me.sliding,g:me.ground,w:me.w})}
    }
  }else{ // câmera do menu passeia pelo mapa
    updFx(dt);const [a,b]=WORLD.preview,k=now/9000;cam.fov=70;cam.updateProjectionMatrix();cam.position.set(a[0]+Math.sin(k)*3,a[1]+Math.sin(k*1.7)*.5,a[2]+Math.cos(k)*3);cam.lookAt(b[0],b[1],b[2]);
  }
  for(const f of WORLD.anim)f(now/1000);
}
let fpsN=0,fpsT=0;
function frame(now){
  requestAnimationFrame(frame);fpsN++;if(now-fpsT>500){txtSet('fps',Math.round(fpsN*1000/(now-fpsT))+' FPS');fpsN=0;fpsT=now}const dt=Math.min(.05,(now-last)/1000);last=now;step(dt,now);
  ren.clear();ren.render(WORLD.scene,cam);if(playing()&&M.state!='end'){ren.clearDepth();ren.render(vmScene,vmCam)}
  if(screen=='arsenal')prevRender(now);
}
