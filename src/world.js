// ===== TEXTURAS PIXELADAS E MAPAS =====
const T3=THREE, V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z), rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v;
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tex(w,h,fn){const t=new T3.CanvasTexture(canvas(w,h,fn));t.magFilter=T3.NearestFilter;t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
function grain(g,w,h,base,v,n){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<(n||w*h/3);i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${Math.random()*v})`:`rgba(255,255,255,${Math.random()*v*.5})`;g.fillRect(rnd(0,w)|0,rnd(0,h)|0,rnd(1,3)|0,rnd(1,3)|0)}}
const lam=(map,o)=>new T3.MeshLambertMaterial(Object.assign({map},o)), col=(c,o)=>new T3.MeshLambertMaterial(Object.assign({color:c},o)), glow=(map,c)=>new T3.MeshBasicMaterial({map,color:c||0xffffff});
function txt(w,h,bg,lines,o={}){return tex(w,h,g=>{grain(g,w,h,bg,.18);g.textAlign='center';g.textBaseline='middle';lines.forEach(([s,sz,c,y])=>{g.fillStyle=c;g.font=`900 ${sz}px ${o.f||'Arial Black,Impact,sans-serif'}`;g.fillText(s,w/2,y,w-6)})})}
function graffiti(){return tex(128,64,g=>{g.lineWidth=3;g.lineCap='round';g.strokeStyle=['#111','#1c2b22','#ddd'][rnd(0,3)|0];for(let k=0;k<4;k++){g.beginPath();g.moveTo(rnd(5,120),rnd(5,60));for(let i=0;i<4;i++)g.quadraticCurveTo(rnd(0,128),rnd(0,64),rnd(5,120),rnd(5,60));g.stroke()}})}

// Construtor: junta caixas por material (poucos draw calls) e gera colisores
function Builder(){
  const groups=new Map(), solids=[], scene=new T3.Scene(), pads=[], anim=[];
  function push(geo,mat){let g=groups.get(mat);if(!g)groups.set(mat,g={p:[],n:[],u:[]});const n=geo.index?geo.toNonIndexed():geo;g.p.push(...n.attributes.position.array);g.n.push(...n.attributes.normal.array);g.u.push(...n.attributes.uv.array)}
  function box(x,y,z,w,h,d,mat,solid=1,ts=2){
    if(mat){const g=new T3.BoxGeometry(w,h,d),uv=g.attributes.uv,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
      if(ts)for(let i=0;i<24;i++){const s=dim[i/4|0];uv.setXY(i,uv.getX(i)*s[0]/ts,uv.getY(i)*s[1]/ts)}
      g.translate(x,y+h/2,z);push(g,mat)}
    if(solid)solids.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});
  }
  function plane(x,y,z,w,h,ry,mat,rx=0){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m}
  function pad(x,z,y=0){box(x,y,z,1.6,.08,1.6,col(0x222a22),0);const m=plane(x,y+.1,z,1.3,1.3,0,glow(tex(32,32,g=>{g.fillStyle='#062';g.fillRect(0,0,32,32);g.fillStyle='#6f9';for(let i=0;i<3;i++){g.beginPath();g.moveTo(6,12+i*8);g.lineTo(16,3+i*8);g.lineTo(26,12+i*8);g.lineTo(16,9+i*8);g.fill()}})),-Math.PI/2);pads.push({x,y,z});anim.push(t=>m.scale.setScalar(1+Math.sin(t*5)*.07))}
  function finish(){for(const [mat,g] of groups){const b=new T3.BufferGeometry();b.setAttribute('position',new T3.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T3.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T3.Float32BufferAttribute(g.u,2));scene.add(new T3.Mesh(b,mat))}}
  return {scene,solids,pads,anim,box,plane,pad,finish};
}
function lamp(B,x,y,z,c,i,d){const l=new T3.PointLight(c,i,d,1.6);l.position.set(x,y,z);B.scene.add(l);return l}

const MAPS={
 shopping:{name:'SHOPPING ABANDONADO',make(){
  const B=Builder(),{box,plane}=B,S=B.scene;
  S.background=new T3.Color(0x0b0d12);S.fog=new T3.Fog(0x0b0d12,14,58);
  S.add(new T3.HemisphereLight(0xaab2d0,0x3c362e,1.05));
  const floor=lam(tex(64,64,g=>{for(let i=0;i<4;i++){const d=(i%3==0);grain(g,32,32,d?'#3c4044':'#8b8d88',.3);g.drawImage(g.canvas,0,0,32,32,(i%2)*32,(i>>1)*32,32,32)}
     g.fillStyle='#3c4044';g.fillRect(32,0,32,32);g.fillRect(0,32,32,32);for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${rnd(0,.2)})`;g.fillRect(rnd(0,64)|0,rnd(0,64)|0,2,2)}}));
  const wall=lam(tex(64,64,g=>{grain(g,64,64,'#77756c',.25);g.fillStyle='#0004';for(let y=0;y<64;y+=16){g.fillRect(0,y,64,1);for(let x=(y/16%2)*16;x<64;x+=32)g.fillRect(x,y,1,16)}}));
  const dark=lam(tex(32,32,g=>grain(g,32,32,'#35373a',.3))), metal=col(0x22252a), red=col(0x5a2420), leaf=col(0x3f6b25), soil=col(0x1d1712), cloth=[0xb9a89a,0x6d7a91,0x8a5a55,0xc4bda8].map(c=>col(c)), glass=col(0x8fb0c0,{transparent:true,opacity:.16});
  box(0,-1,0,40,1,48,floor);
  box(0,0,-24.5,42,11,1,wall);box(0,0,24.5,42,11,1,wall);box(-20.5,0,0,1,11,48,wall);box(20.5,0,0,1,11,48,wall);
  box(0,11,0,42,.5,50,dark,0,4);
  // mezanino
  box(0,3.7,-21,40,.3,6,dark);
  for(const s of [-1,1]){
    box(17.5*s,3.7,-4,5,.3,28,dark);
    for(let z=-17;z<=9;z+=6.5){box(15.4*s,0,z,.7,3.7,.7,wall);box(15.4*s,4,z,.5,5,.5,wall)}
    for(let z=-18;z<10;z+=2){box(15.1*s,4,z,.08,1,.08,metal,0)}
    box(15.1*s,4.95,-4,.14,.12,28,metal,0);box(15.1*s,4,-11,.1,.9,8,null);box(15.1*s,4,4,.1,.9,8,null);
  }
  for(const [a,b] of [[-15,-7],[-3,3],[7,15]]){box((a+b)/2,4.95,-18.1,b-a,.12,.14,metal,0);box((a+b)/2,4,-18.1,b-a,.9,.1,null);for(let x=a;x<=b;x+=2)box(x,4,-18.1,.08,1,.08,metal,0)}
  // escadas rolantes
  for(const x of [-5,5]){
    for(let i=0;i<16;i++){const h=(i+1)*.25,z=-10.25-i*.5;box(x,0,z,2.6,h,.5,i%2?metal:dark,1,1);box(x,h,z+.22,2.6,.02,.06,col(0x998a30),0)
      for(const s of [-1,1])box(x+1.45*s,h,z,.22,.85,.5,metal,0)}
  }
  // escada lateral para o mezanino
  for(let i=0;i<16;i++)box(-13.5,0,18-i*.5,3,(i+1)*.25,.5,wall);
  box(-15.5,3.7,10.25,7,.3,1.5,dark);box(17.5,0,10.8,5,3.3,1.6,dark);box(17.5,0,12.4,5,2.2,1.6,dark);box(17.5,0,14,5,1.1,1.6,dark);
  // lojas (oeste) com vitrine e roupas
  for(let z=-16;z<=4;z+=8){
    box(-16,0,z-3.5,.6,3.7,1,wall);box(-16,2.8,z,.4,.9,6,dark);
    plane(-19.95,1.8,z,6,3,Math.PI/2,col(0x2a2e38));
    box(-18.5,1.75,z,.06,.06,4,metal,0);for(let i=0;i<8;i++)box(-18.5,.75,z-1.75+i*.5,.55,1,.3,cloth[(i+z+16)%4],0,0);
    box(-16,0,z+1.6,.08,2.8,2.6,glass);
    lamp(B,-17.5,2.8,z,0x9fb4ff,.35,6);
  }
  box(-16,0,8,.6,3.7,1,wall);
  const sale=glow(txt(128,80,'#c9b98a',[['SALE',40,'#a3201c',28],['50% OFF',21,'#15130f',60]]),0xcccccc);
  plane(-15.75,3.25,-8,2.6,1.6,Math.PI/2,sale);plane(-15.75,3.25,0,2.6,1.6,Math.PI/2,sale);
  // placas
  plane(14.6,6,-6,1.8,3,0,new T3.MeshBasicMaterial({map:txt(64,108,'#7a1f1a',[['FOOD',20,'#eee',28],['COURT',17,'#eee',52],['◀',30,'#eee',82]]),side:2,color:0xbbbbbb}));
  plane(0,8.4,-8,3,4,0,new T3.MeshLambertMaterial({map:txt(64,86,'#1a1c3a',[['★',30,'#cfb53b',22],['★',20,'#cfb53b',52],['★',14,'#cfb53b',72]]),side:2}));
  box(0,0,-6,2,2.6,.25,metal);plane(0,1.5,-5.86,1.7,2,0,glow(txt(64,76,'#1c3550',[['VOCÊ',12,'#9cd',14],['ESTÁ',12,'#9cd',28],['AQUI ●',12,'#f66',48]])));
  // canteiros com plantas, quiosques e caixotes
  function planter(x,z,w,d){box(x,0,z,w,1,d,red,1,1);box(x,1,z,w-.2,.05,d-.2,soil,0);for(let i=0;i<w*d*5;i++){const h=rnd(.25,.8);box(x+rnd(-w/2+.2,w/2-.2),1,z+rnd(-d/2+.2,d/2-.2),.09,h,.09,leaf,0,0);box(x+rnd(-w/2+.3,w/2-.3),1+h*.6,z+rnd(-d/2+.2,d/2-.2),.4,.07,.12,leaf,0,0)}}
  planter(7,1,4,1.6);planter(-7,6,1.6,4);planter(6,13,5,1.4);planter(-3,-1,3,1.4);
  box(0,0,8,3,1.2,3,wall,1,1.5);box(0,3,8,3.4,.3,3.4,red,0);box(-1.4,1.2,6.6,.15,1.8,.15,metal);box(1.4,1.2,9.4,.15,1.8,.15,metal);
  const wood=lam(tex(32,32,g=>{grain(g,32,32,'#6b5234',.3);g.strokeStyle='#2c2015';g.lineWidth=3;g.strokeRect(1,1,30,30);g.beginPath();g.moveTo(0,0);g.lineTo(32,32);g.stroke()}));
  for(const [x,y,z,s] of [[11,0,-7,1.2],[12.2,0,-7,1.2],[11.6,1.2,-7,1.2],[-10,0,-5,1.4],[10,0,19,1.4],[-9,0,-14,1.2],[8,0,-21,1.2],[18,4,-6,1.1],[-18,4,-14,1.1],[0,4,-22,1.3]])box(x,y,z,s,s,s,wood,1,s);
  for(const x of [-10,10])for(const z of [-2,12])box(x,0,z,.9,8,.9,wall);
  B.pad(12,6);B.pad(-11,-15,0);B.pad(0,19);
  lamp(B,0,8,4,0xbfc6ff,.9,30);lamp(B,-8,6,-16,0xffd9a0,.7,22);lamp(B,12,6,14,0xff8866,.5,20);const fl=lamp(B,8,3,-21,0xddeeff,.9,14);
  B.anim.push(t=>fl.intensity=Math.sin(t*23)+Math.sin(t*7.3)>.9?.1:.9);
  B.finish();
  return Object.assign(B,{spawns:[[-9,0,20,0],[9,0,-21,Math.PI]],bounds:[-20,20,-24,24],maxY:9.1,levels:[0,4],preview:[[13,6,18],[-6,2,-8]]});
 }},
 metro:{name:'TÓQUIO + METRÔ',make(){
  const B=Builder(),{box,plane}=B,S=B.scene;
  S.background=new T3.Color(0x0c130e);S.fog=new T3.Fog(0x14211a,10,55);
  S.add(new T3.HemisphereLight(0xb8e0bc,0x2a382c,1));
  const tile=(c,n,l)=>lam(tex(64,64,g=>{grain(g,64,64,c,.22);g.fillStyle=l;for(let i=0;i<64;i+=64/n){g.fillRect(i,0,1,64);g.fillRect(0,i,64,1)}}));
  const floor=tile('#6e7d6d',2,'#2c382e'), wall=tile('#7f9079',4,'#4c5a48'), conc=lam(tex(64,64,g=>{grain(g,64,64,'#5a6350',.4);for(let i=0;i<14;i++){g.fillStyle='rgba(20,24,12,.25)';g.fillRect(rnd(0,64),0,rnd(1,4),rnd(10,60))}})), dark=col(0x1b211d), steel=col(0x78807c), yellow=col(0xb8a828), bin=col(0x1d2b24), red=col(0xb02018), paper=col(0xc9cdb8), blue=col(0x2d5668);
  box(-2,-2,0,14,2,62,floor);box(8,-2,0,6,.9,62,dark);
  box(5.6,0,0,.4,.02,60,yellow,0);
  for(const x of [7.4,9.2])box(x,-1.1,0,.12,.14,60,steel,0);for(let z=-29;z<30;z+=1.2)box(8.3,-1.1,z,3,.06,.35,dark,0);
  for(const [z,d] of [[-25.5,11],[0,32],[25.5,11]])box(-9.5,0,z,1,6,d,wall);for(const z of [-18,18])box(-9.5,3.2,z,1,2.8,4,wall);box(11.5,-2,0,1,8,62,wall);box(1,-2,-30.5,22,8,1,wall);box(1,-2,30.5,22,8,1,wall);
  box(1,5.2,0,22,.5,62,conc,1,4);
  for(const x of [-3.5,3.5]){box(x,4.6,0,.6,.6,60,conc,0);for(let z=-24;z<=24;z+=8){box(x,0,z,.75,5.2,.75,conc,1,1.5);box(x,4.2,z,1.05,.4,1.05,conc,0);
    for(let i=0;i<3;i++)box(x+rnd(-1,1),.01+i*.004,z+rnd(-1,1),.35,.01,.28,paper,0,0)}}
  for(let z=-26;z<30;z+=8)box(1,4.8,z,20,.4,.5,conc,0);
  // extintores, portas, pichações, anúncios
  for(const z of [-16,0,16]){box(-3.05,1,z,.22,.7,.22,red,0);box(-3.05,1.7,z,.1,.15,.1,dark,0)}
  for(const z of [-23,-6,9,22])box(-8.98,0,z,.1,2.6,1.5,bin,0);
  for(const z of [-25,-13,2,10,26])plane(-8.93,rnd(1,1.8),z,3,1.5,Math.PI/2,new T3.MeshLambertMaterial({map:graffiti(),transparent:true}));
  const ads=[['METRÔ','#dfe8d0'],['COLA-K','#ffd9c0'],['CINEMA','#d0e0ff'],['SAÍDA →','#e8ffd8']];
  for(let i=0;i<7;i++){const a=ads[i%4];box(10.95,1.1,-24+i*8,.06,1.8,4,dark,0);plane(10.9,2,-24+i*8,3.7,1.5,-Math.PI/2,glow(txt(128,56,a[1],[[a[0],26,'#1c3324',24],['linha verde · 1999',9,'#355',46]])))}
  // trem parado (dá para subir)
  box(8.4,-1.1,-18,2.9,3.1,13,blue,1,0);box(8.4,2,-18,2.7,.15,12.6,steel,0);
  for(let z=-23;z<=-13;z+=2){plane(6.93,.9,z,1.4,.8,-Math.PI/2,glow(null,0xbfd8b0))}
  plane(7.6,.9,-11.47,.7,.6,0,glow(null,0xfff6c0));plane(9.2,.9,-11.47,.7,.6,0,glow(null,0xfff6c0));
  plane(8.4,1.6,-11.46,1.6,.4,0,glow(txt(64,16,'#111',[['CENTRO',11,'#fb3',9]])));
  // cobertura
  const crate=tile('#59502f',1,'#1c180c');
  for(const [x,z,s] of [[-6,-12,1.2],[-6,-10.8,1.2],[0,4,1.3],[1.3,4,1.3],[0,4,1.3],[-7,12,1.4],[1,-20,1.2],[2,18,1.2]])box(x,0,z,s,s,s,crate,1,s);
  box(.6,1.3,4,1.1,1.1,1.1,crate,1,1.1);
  for(const [x,z] of [[-1,-8],[1,14],[-7,-24],[4.4,24]]){box(x,0,z,.8,1.05,.8,bin,1,0);box(x,1.05,z,.9,.1,.9,steel,0)}
  box(-7,0,0,1.2,.5,4,steel,1,0);box(-7.55,.5,0,.15,.8,4,steel,1,0);
  box(-6.5,0,-3.5,4.4,2.4,.4,wall);box(-1,0,23,3,2.6,1.2,wall);
  box(-8,2.5,12,2,.3,8,conc);box(-8,2.5,-16,2,.3,8,conc);
  B.pad(-6,7.5);B.pad(-6,-8.5);
  for(let z=-24;z<=24;z+=12){box(0,4.95,z,.4,.1,2.4,glow(null,0xe8ffe0),0);if(Math.abs(z)!=12)lamp(B,0,4.4,z,0xcfffd0,.75,17);else lamp(B,-6,4,z,0xa0e0b0,.5,11)}
  lamp(B,9,3,6,0xd8ffd8,.8,16);
  tokyo(B);B.finish();
  return Object.assign(B,{spawns:[[-6,0,27,0],[-30,6,-27,Math.PI]],bounds:[-46,11,-30,30],maxY:12.5,maxX:y=>y>5.3&&y!==undefined?-10.36:11,preview:[[-29,9.5,13],[-37,7.6,-12]],time:150,noNav:(x,y)=>x>-9.8&&y>4.9});
 }}
};
