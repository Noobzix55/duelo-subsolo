// ===== ARMAS, SKINS, PERSONAGENS E FÍSICA =====
const WEAPONS={
 rifle:{n:'FUZIL AK',slot:0,dmg:24,head:1.6,rate:.1,mag:30,res:120,rel:1.7,spread:.018,ads:.004,kick:.022,auto:1,pel:1,zoom:55,desc:'Automático e equilibrado.'},
 escopeta:{n:'ESCOPETA',slot:0,dmg:14,head:1.4,rate:.8,mag:6,res:36,rel:1.9,spread:.075,ads:.055,kick:.09,auto:0,pel:9,zoom:62,desc:'Devastadora de perto.'},
 sniper:{n:'RIFLE DE PRECISÃO',slot:0,dmg:105,head:1.8,rate:1.25,mag:5,res:25,rel:2.2,spread:.07,ads:0,kick:.11,auto:0,pel:1,zoom:22,desc:'Um tiro na cabeça decide.'},
 pistola:{n:'PISTOLA 9MM',slot:1,dmg:32,head:1.7,rate:.19,mag:17,res:68,rel:1.35,spread:.012,ads:.003,kick:.03,auto:0,pel:1,zoom:58,desc:'Rápida e precisa.'},
 faca:{n:'FACA',slot:2,dmg:55,head:1,rate:.55,mag:0,res:0,rel:0,range:2.4,desc:'Corre mais rápido com ela. Mata rápido pelas costas.'},
 granada:{n:'GRANADA',slot:3,dmg:110,rate:1,mag:1,res:0,rel:0,desc:'Uma por round.'}
};
const SKINS=[['PADRÃO','#23252a','#555a63'],['CAMUFLADA','#4a5a2a','#1f2a12','camo'],['OURO','#d9a520','#fff1a0','shine'],['NEON','#111018','#ff2bd6','grid'],['GALÁXIA','#1a1050','#8ad8ff','stars'],['SANGUE','#2a0808','#d41f10','stripe']];
const skinCv=SKINS.map(([n,a,b,p])=>canvas(32,32,g=>{g.fillStyle=a;g.fillRect(0,0,32,32);g.fillStyle=b;
  if(!p){g.globalAlpha=.35;for(let i=0;i<60;i++)g.fillRect(rnd(0,32)|0,rnd(0,32)|0,2,1)}
  if(p=='camo'){for(let i=0;i<16;i++){g.fillStyle=[b,'#8a7a48','#2e3818'][i%3];g.beginPath();g.ellipse(rnd(0,32),rnd(0,32),rnd(3,8),rnd(2,5),rnd(0,3),0,7);g.fill()}}
  if(p=='shine'){g.globalAlpha=.7;for(let i=-32;i<32;i+=11){g.beginPath();g.moveTo(i,32);g.lineTo(i+32,0);g.lineTo(i+36,0);g.lineTo(i+4,32);g.fill()}}
  if(p=='grid')for(let i=0;i<32;i+=8){g.fillRect(i,0,1,32);g.fillRect(0,i,32,1)}
  if(p=='stars')for(let i=0;i<30;i++){g.fillStyle=Math.random()<.5?b:'#fff';g.fillRect(rnd(0,32)|0,rnd(0,32)|0,1,1)}
  if(p=='stripe')for(let i=0;i<5;i++){g.save();g.translate(rnd(0,32),rnd(0,32));g.rotate(.7);g.fillRect(-12,0,24,rnd(2,4));g.restore()}}));
const skinMat=skinCv.map((c,i)=>{const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;return lam(t,{emissive:i==3?0x441038:i==4?0x141048:i==2?0x3a2800:0})});
const mDark=col(0x16171a),mSteel=col(0x8a8f96),mWood=col(0x7a4a22),mGlove=col(0x17201f),mSleeve=col(0x2b3426),mSkin=col(0xc08a64);
function B3(p,w,h,d,m,x,y,z,rx=0,ry=0,rz=0){const o=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o}
function CY(p,r,l,m,x,y,z){const o=new T3.Mesh(new T3.CylinderGeometry(r,r,l,8),m);o.position.set(x,y,z);o.rotation.x=Math.PI/2;p.add(o);return o}
// arma apontando para -z; com hands=true cria braços e mãos enluvadas
function gunModel(id,skin,hands){
  const g=new T3.Group(),S=skinMat[skin]||skinMat[0];let mag=null,muz=-.3,slide=null;
  if(id=='pistola'){slide=B3(g,.055,.065,.29,S,0,.045,-.07);B3(g,.05,.035,.25,mDark,0,0,-.06);B3(g,.05,.15,.075,mDark,0,-.08,.045,.25);mag=B3(g,.04,.05,.06,S,0,-.16,.066,.25);B3(g,.01,.02,.02,mDark,0,.088,-.2);B3(g,.03,.02,.02,mDark,0,.088,.06);B3(g,.012,.012,.08,mDark,0,-.045,-.035);muz=-.23}
  if(id=='rifle'){B3(g,.07,.1,.34,S,0,0,0);B3(g,.075,.07,.2,mWood,0,-.005,-.27);CY(g,.018,.3,mDark,0,.015,-.49);CY(g,.014,.2,mDark,0,.055,-.3);mag=B3(g,.05,.2,.08,S,0,-.13,-.07,-.35);B3(g,.05,.12,.06,mDark,0,-.09,.11,.35);B3(g,.065,.1,.24,mWood,0,-.03,.29,.13);B3(g,.012,.06,.015,mDark,0,.075,-.6);B3(g,.03,.03,.05,mDark,0,.065,-.08);muz=-.65}
  if(id=='escopeta'){B3(g,.08,.1,.3,S,0,0,0);CY(g,.028,.55,mDark,0,.025,-.42);CY(g,.022,.45,mSteel,0,-.03,-.37);slide=B3(g,.085,.07,.18,mWood,0,-.03,-.36);B3(g,.055,.13,.07,mDark,0,-.09,.11,.35);B3(g,.07,.11,.27,S,0,-.04,.28,.15);mag=B3(g,.04,.04,.07,col(0xb02018),0,-.05,0);muz=-.7}
  if(id=='sniper'){B3(g,.07,.1,.42,S,0,0,0);CY(g,.017,.62,mDark,0,.02,-.52);CY(g,.03,.06,mDark,0,.02,-.84);CY(g,.035,.3,S,0,.11,-.04);CY(g,.045,.06,mDark,0,.11,-.2);CY(g,.042,.05,mDark,0,.11,.12);B3(g,.02,.05,.02,mDark,0,.07,-.1);mag=B3(g,.05,.1,.09,mDark,0,-.09,-.05);B3(g,.055,.13,.06,mDark,0,-.09,.15,.3);B3(g,.065,.12,.3,S,0,-.03,.36,.08);slide=B3(g,.09,.02,.02,mSteel,.06,.02,.1);muz=-.88}
  if(id=='faca'){B3(g,.012,.055,.24,skin?S:mSteel,0,.02,-.19);B3(g,.012,.04,.06,skin?S:mSteel,0,.02,-.33,.6);B3(g,.05,.09,.02,mDark,0,.01,-.06);B3(g,.035,.045,.14,mDark,0,0,.02);muz=-.3}
  if(id=='granada'){const s=new T3.Mesh(new T3.IcosahedronGeometry(.07,0),S);s.position.set(0,0,-.05);g.add(s);B3(g,.04,.04,.04,mSteel,0,.08,-.05);B3(g,.015,.09,.02,mSteel,.035,.05,-.05,0,0,.3);muz=-.1}
  if(hands){ // mão direita no punho, esquerda no apoio
    const hand=(x,y,z,rx,ry)=>{const h=new T3.Group();B3(h,.095,.09,.11,mGlove,0,0,0);for(let i=0;i<3;i++)B3(h,.1,.022,.035,mGlove,0,.025-i*.028,-.065);B3(h,.03,.035,.09,mSkin,-.05,.045,-.03);B3(h,.12,.11,.34,mGlove,0,-.02,.2);B3(h,.14,.13,.3,mSleeve,0,-.03,.48);h.position.set(x,y,z);h.rotation.set(rx+.62,ry,0);g.add(h);return h};
    const knife=id=='faca'||id=='granada';
    g.userData.rh=hand(.01,knife?-.02:-.11,knife?.05:.12,-.25,.22);
    if(!knife)g.userData.lh=id=='pistola'?hand(-.05,-.13,.09,-.3,-.55):hand(-.05,-.09,id=='sniper'?-.2:-.27,-.3,-.75);
  }
  Object.assign(g.userData,{mag,slide,muz,magY:mag?mag.position.y:0,slideZ:slide?slide.position.z:0});return g;
}

const CHARS=[{n:'BALACLAVA',shirt:'#242c3a',pant:'#3a3830',vest:'#2b2f22'},{n:'MÁSCARA DE GÁS',shirt:'#3c4a26',pant:'#2f3a20',vest:'#222a18'},{n:'SEGURANÇA',shirt:'#7c2a22',pant:'#1d1f24',vest:'#15161a'}];
function faceTex(k){return tex(32,32,g=>{
  if(k==0){grain(g,32,32,'#14161a',.3);g.fillStyle='#b98662';g.fillRect(5,9,22,9);g.fillRect(11,23,10,4);g.fillStyle='#eee';g.fillRect(8,12,6,3);g.fillRect(18,12,6,3);g.fillStyle='#2a1a0c';g.fillRect(11,12,3,3);g.fillRect(19,12,3,3);g.fillRect(7,9,8,2);g.fillRect(17,9,8,2);g.fillStyle='#8a5a40';g.fillRect(15,13,2,5);g.fillStyle='#5a2a20';g.fillRect(12,25,8,1)}
  else if(k==1){grain(g,32,32,'#16181a',.3);for(const x of [9,23]){g.fillStyle='#8a9088';g.beginPath();g.arc(x,12,7,0,7);g.fill();g.fillStyle='#2fae3a';g.beginPath();g.arc(x,12,5,0,7);g.fill();g.fillStyle='#bfffb0';g.fillRect(x-3,9,2,2)}g.fillStyle='#777e7a';g.beginPath();g.arc(16,25,6,0,7);g.fill();g.fillStyle='#111';for(let i=0;i<7;i++)g.fillRect(13+(i%3)*3,22+(i/3|0)*3,1,1)}
  else{grain(g,32,32,'#b98662',.2);g.fillStyle='#111';g.fillRect(3,10,26,6);g.fillStyle='#456';g.fillRect(6,11,8,3);g.fillRect(18,11,8,3);g.fillStyle='#3a2416';g.fillRect(8,22,16,3);g.fillRect(0,0,32,5)}})}
function charModel(k,gun,skin){
  const c=CHARS[k],cloth=b=>lam(tex(32,32,g=>{grain(g,32,32,b,.35);if(k==1)for(let i=0;i<14;i++){g.fillStyle=['#1c240f','#6a6a3a','#12160a'][i%3];g.fillRect(rnd(0,28),rnd(0,28),rnd(3,9),rnd(2,6))}}));
  const sh=cloth(c.shirt),pn=cloth(c.pant),vs=col(c.vest),skinM=col(k==1?0x17201f:0xb98662),root=new T3.Group(),body=new T3.Group();root.add(body);
  const hips=new T3.Group();hips.position.y=.92;body.add(hips);
  const legs=[-.13,.13].map(x=>{const l=new T3.Group();l.position.x=x;hips.add(l);B3(l,.21,.46,.24,pn,0,-.23,0);const s=new T3.Group();s.position.y=-.46;l.add(s);B3(s,.18,.4,.21,pn,0,-.2,0);B3(s,.2,.14,.32,mDark,0,-.4,-.04);B3(s,.2,.1,.06,vs,0,0,-.11);l.userData.knee=s;return l});
  const torso=new T3.Group();hips.add(torso);
  B3(torso,.46,.56,.27,sh,0,.3,0);B3(torso,.5,.36,.32,vs,0,.34,0);for(const x of [-.14,0,.14])B3(torso,.11,.13,.06,mDark,x,.2,-.18);B3(torso,.48,.08,.3,mDark,0,.04,0);
  const head=new T3.Group();head.position.y=.6;torso.add(head);
  const plain=lam(faceTex(k).clone());const side=col(k==2?0xb98662:0x15171a);
  B3(head,.29,.31,.29,[side,side,side,side,side,new T3.MeshLambertMaterial({map:faceTex(k)})],0,.16,0);B3(head,.13,.07,.13,skinM,0,0,0);
  if(k==1){B3(head,.34,.13,.34,cloth(c.shirt),0,.32,0);CY(head,.07,.07,vs,.13,.07,-.16)}
  if(k==2){B3(head,.31,.09,.31,vs,0,.33,0);B3(head,.3,.03,.14,vs,0,.29,-.19)}
  const arms=new T3.Group();arms.position.y=.45;torso.add(arms);
  const arm=(x,ax,ay,az,rx,ry)=>{const a=new T3.Group();a.position.set(x,0,0);a.lookAt(V(x-(ax-x),-ay,-az));B3(a,.13,.13,.34,sh,0,0,-.15);B3(a,.11,.11,.26,sh,0,0,-.42);B3(a,.1,.1,.11,mGlove,0,0,-.58);arms.add(a)};
  arm(.27,.1,-.13,-.4);arm(-.27,.04,-.1,-.55);
  const hold=new T3.Group();hold.position.set(.1,-.09,-.45);arms.add(hold);
  root.userData={legs,torso,head,arms,hold,hips,body,w:'',phase:0};
  setHeld(root,gun||'rifle',skin||0);return root;
}
function setHeld(m,id,skin){const u=m.userData;if(u.w==id+skin)return;u.w=id+skin;u.hold.clear();const g=gunModel(id,skin);g.scale.setScalar(1.15);u.hold.add(g)}
// animação: andar, correr, pular, slide e morte
function animChar(m,a,dt){
  const u=m.userData,sp=Math.hypot(a.vel.x,a.vel.z);m.position.copy(a.pos);m.rotation.y=a.yaw;
  if(a.dead){a.deadT=(a.deadT||0)+dt;const k=Math.min(1,a.deadT*2.2);u.body.rotation.x=k*k*1.5;u.body.position.y=k*.15;return}
  u.body.rotation.x=0;u.body.position.y=0;u.phase+=dt*sp*2;
  const s=a.sliding,air=!a.ground,amp=Math.min(1,sp/6);
  u.hips.position.y=s?.42:.92+Math.abs(Math.cos(u.phase))*.05*amp;
  u.hips.rotation.x=s?.6:0;u.torso.rotation.x=s?-.25:-Math.min(.25,sp*.02);
  u.legs.forEach((l,i)=>{const ph=u.phase+i*Math.PI;l.rotation.x=s?(i?1.2:.9):air?(i?.7:-.2):Math.sin(ph)*.9*amp;l.userData.knee.rotation.x=s?-.3:air?-1:-Math.max(0,Math.cos(ph))*1.1*amp});
  u.arms.rotation.x=a.pitch+(s?-.3:0);u.head.rotation.x=a.pitch*.5;
}

// ===== FÍSICA: colisão por eixos (AABB), degraus e parkour =====
let WORLD=null;
const R=.34;
function hits(x,y,z,h){for(const s of WORLD.solids)if(x+R>s.x0&&x-R<s.x1&&z+R>s.z0&&z-R<s.z1&&y+h>s.y0&&y<s.y1)return s;return null}
function Actor(){return{pos:V(),vel:V(),yaw:0,pitch:0,hp:150,en:100,ground:false,sliding:false,slideT:0,jumps:0,coy:0,wall:null,dead:false,h:1.8,step:0,w:'rifle'}}
function spawn(a,s){a.pos.set(s[0],s[1],s[2]);a.vel.set(0,0,0);a.yaw=s[3];a.pitch=0;a.hp=150;a.en=100;a.dead=false;a.deadT=0;a.sliding=false;a.h=1.8}
// c = {x,z (direção no mundo), run, jump(borda), slide(borda), hold(slide segurado)}
function physics(a,c,dt,ev){
  const P=a.pos,v=a.vel,len=Math.hypot(c.x,c.z),dx=len?c.x/Math.max(1,len):0,dz=len?c.z/Math.max(1,len):0;
  const run=c.run&&len>.1&&a.en>1&&!a.tired;
  if(a.en<=1)a.tired=true;if(a.en>25)a.tired=false;
  let max=run?8.6:5.2;if(a.w=='faca')max*=1.15;if(c.ads)max*=.55;
  if(c.slide&&a.ground&&!a.sliding&&len>.1&&a.en>=15){a.sliding=true;a.slideT=.75;a.en-=15;const s=Math.max(12,Math.hypot(v.x,v.z)+3);v.x=dx*s;v.z=dz*s;ev('slide')}
  if(a.sliding){a.slideT-=dt;const k=Math.exp(-1.1*dt);v.x*=k;v.z*=k;if(a.slideT<=0||(!c.hold&&a.slideT<.45)){if(!hits(P.x,P.y,P.z,1.8))a.sliding=false;else{a.slideT=.1;if(Math.hypot(v.x,v.z)<4){v.x=dx*4;v.z=dz*4}}}}
  else{const acc=a.ground?14:(len?3.2:.3);const sp=Math.hypot(v.x,v.z);
    let tx=dx*max,tz=dz*max;if(!a.ground&&sp>max){tx=dx*sp;tz=dz*sp} // mantém impulso no ar
    const k=Math.min(1,acc*dt);v.x+=(tx-v.x)*k;v.z+=(tz-v.z)*k}
  a.h=a.sliding?1:1.8;
  if(run&&!a.sliding&&a.ground)a.en-=13*dt;else if(a.ground&&!a.sliding)a.en+=24*dt;else a.en+=6*dt;
  a.en=clamp(a.en,0,100);
  a.coy=a.ground?.12:a.coy-dt;
  if(c.jump){
    if(a.coy>0&&!(a.sliding&&hits(P.x,P.y,P.z,1.8))){v.y=7.6;a.coy=0;a.jumps=1;if(a.sliding){a.sliding=false;v.x*=1.18;v.z*=1.18;v.y=8.2}ev('pulo')}
    else if(a.wall&&a.en>=12){v.y=7.8;v.x=a.wall[0]*7+dx*4;v.z=a.wall[1]*7+dz*4;a.en-=12;a.jumps=1;a.wall=null;ev('pulo')}
    else if(a.jumps<2&&a.en>=15){v.y=7.2;a.jumps=2;a.en-=15;if(len){const s=Math.max(Math.hypot(v.x,v.z),max);v.x=dx*s;v.z=dz*s}ev('duplo')}
  }
  v.y-=(a.wall&&v.y<0&&len?7:21)*dt;v.y=Math.max(v.y,-25);
  const wasG=a.ground;a.wall=null;a.ground=false;
  const n=Math.ceil(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))*dt/.2)||1,h=dt/n;
  for(let i=0;i<n;i++){
    for(const ax of ['x','z']){const o=P[ax];P[ax]+=v[ax]*h;const s=hits(P.x,P.y,P.z,a.h);if(!s)continue;
      const up=s.y1-P.y;
      if(up<=.45&&(wasG||a.ground)&&!hits(P.x,s.y1+.001,P.z,a.h)){P.y=s.y1+.001;continue} // degrau
      if(up>.45&&up<=1.35&&!wasG&&c.z*c.z+c.x*c.x>.2&&v.y<3&&!hits(P.x,s.y1+.01,P.z,a.h)){v.y=Math.sqrt(2*21*(up+.15));ev('pulo')} // escalar borda
      P[ax]=o;if(!a.ground&&up>1.35){a.wall=ax=='x'?[-Math.sign(v.x),0]:[0,-Math.sign(v.z)]}v[ax]=0}
    P.y+=v.y*h;const s=hits(P.x,P.y,P.z,a.h);
    if(s){if(v.y<=0){if(v.y<-11)ev('queda');P.y=s.y1+.0005;a.ground=true;a.jumps=0}else P.y=s.y0-a.h-.001;v.y=0}
  }
  if(!a.ground&&v.y<=0&&wasG){const s=hits(P.x,P.y-.4,P.z,.4);if(s&&P.y-s.y1<.42){P.y=s.y1+.0005;a.ground=true;v.y=0}} // gruda ao descer escada
  for(const p of WORLD.pads)if(Math.abs(P.x-p.x)<.9&&Math.abs(P.z-p.z)<.9&&Math.abs(P.y-p.y)<.3){v.y=13;a.jumps=1;ev('pad')}
  if(P.y<-8)a.hp=0;
  if(a.ground&&!a.sliding){a.step+=Math.hypot(v.x,v.z)*dt;if(a.step>2.3){a.step=0;ev('passo')}}
}
// raio contra caixas (método slab)
function rayBox(o,d,x0,y0,z0,x1,y1,z1){let a=0,b=1e9;for(const [p,q,l,h] of [[o.x,d.x,x0,x1],[o.y,d.y,y0,y1],[o.z,d.z,z0,z1]]){if(Math.abs(q)<1e-8){if(p<l||p>h)return 1e9;continue}let t0=(l-p)/q,t1=(h-p)/q;if(t0>t1){const t=t0;t0=t1;t1=t}a=Math.max(a,t0);b=Math.min(b,t1);if(a>b)return 1e9}return a}
function rayWorld(o,d,max=100){let m=max;for(const s of WORLD.solids){const t=rayBox(o,d,s.x0,s.y0,s.z0,s.x1,s.y1,s.z1);if(t<m)m=t}return m}
function rayActor(o,d,a){const p=a.pos,top=p.y+a.h;const h=rayBox(o,d,p.x-.2,top-.34,p.z-.2,p.x+.2,top+.06,p.z+.2),b=rayBox(o,d,p.x-.38,p.y,p.z-.38,p.x+.38,top-.34,p.z+.38);return h<=b?{t:h,head:h<1e9}:{t:b,head:false}}
