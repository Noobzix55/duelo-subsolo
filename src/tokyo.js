// ===== TÓQUIO NA CHUVA: bairro acima do metrô (rua em y=6), ligado por 2 escadarias =====
function tokyo(B){
  const {box,solids,pads,anim}=B,S=B.scene,G=6;
  const noise=(c,v,extra)=>lam(tex(64,64,g=>{grain(g,64,64,c,v);extra&&extra(g)}));
  const lines=(c,step,vert,w=1)=>g=>{g.fillStyle=c;for(let i=0;i<64;i+=step)vert?g.fillRect(i,0,w,64):g.fillRect(0,i,64,w)};
  const bricks=(c,l)=>noise(c,.3,g=>{g.fillStyle=l;for(let y=0;y<64;y+=8){g.fillRect(0,y,64,1);for(let x=(y/8%2)*8;x<64;x+=16)g.fillRect(x,y,1,8)}});
  const asphalt=noise('#2a2d33',.35,g=>{for(let i=0;i<25;i++){g.fillStyle='rgba(120,140,180,.13)';g.fillRect(rnd(0,60),rnd(0,60),rnd(1,3),rnd(5,18))}}),
   pave=noise('#55564f',.3,lines('#2a2a28',16,1)),block=bricks('#74766f','#34362f'),plaster=noise('#857a62',.2),gray=noise('#6a6d6a',.25,lines('#0003',8,0)),
   boards=noise('#3a3c3e',.25,lines('#111',10,0,3)),brown=noise('#3d2c20',.3,lines('#1a110a',8,1,2)),tileB=bricks('#4a4c46','#90928a'),corr=noise('#6f86a0',.2,lines('#334a63',6,1,2)),
   shutter=noise('#7b7d78',.15,lines('#3a3c38',5,0,2)),roof=noise('#2c3440',.3,lines('#10141a',8,1,3)),
   white=col(0xb9bcb4),dark=col(0x17191c),metal=col(0x5c6266),red=col(0xa3201a),pink=col(0x8d4a5e),blue=col(0x2a4d86),green=col(0x27452a),wood=col(0x5a4028);
  const sign=(w,h,bg,ls)=>glow(txt(w,h,bg,ls,{f:'sans-serif'}),0xd8d8d8), vert=(bg,c,s)=>sign(32,28*s.length+8,bg,[...s].map((ch,i)=>[ch,24,c,18+28*i]));
  // placa fina virada para o eixo ax (entra na malha junta: sem custo extra por placa)
  const card=(x,y,z,w,h,ax,m)=>box(x,y-h/2,z,ax=='x'?.06:w,h,ax=='x'?w:.06,m,0,0);
  const win=(c,l)=>glow(tex(32,32,g=>{g.fillStyle=c;g.fillRect(0,0,32,32);g.fillStyle=l;g.fillRect(15,0,2,32);g.fillRect(0,15,32,2);g.fillRect(0,0,32,2);g.fillRect(0,30,32,2);g.fillRect(0,0,2,32);g.fillRect(30,0,2,32)}));
  const lit=win('#c9a860','#3a2c18'),off=win('#1b2330','#0a0d12'),cold=win('#7f98a8','#202c34');
  const windows=(x,z0,z1,y0,floors,face)=>{for(let f=0;f<floors;f++)for(let z=z0+1.2;z<z1-.8;z+=2.2){const r=Math.random();card(x+face*.04,y0+f*2.6,z,1.3,1,'x',r<.22?lit:r<.3?cold:off);box(x+face*.15,y0+f*2.6-.65,z,.3,.08,1.5,metal,0)}};
  function house(x0,x1,z0,z1,h,m,face){ // face: lado da fachada (+1 = leste, -1 = oeste)
    const cx=(x0+x1)/2,cz=(z0+z1)/2;box(cx,G,cz,x1-x0,h,z1-z0,m);box(cx,G+h,cz,x1-x0+.5,.18,z1-z0+.3,roof,1,1.5);
    const fx=face>0?x1:x0;windows(fx,z0,z1,G+(h>5?4:2.2),Math.max(1,Math.floor((h-2)/2.6)),face);return fx}
  const ac=(x,y,z)=>{box(x,y,z,.6,.6,.9,white);box(x+.31,y+.1,z,.02,.4,.4,dark,0)};
  // chão, calçadas, meio-fio e faixas
  box(-33.75,5.5,0,24.5,.5,60,asphalt,1,4);
  for(const [z,d] of [[-25,10],[0,32],[25,10]])box(-15.75,5.5,z,11.5,.5,d,asphalt,1,4);
  for(const x of [-35.3,-24.8]){box(x,G,0,2.4,.12,60,pave);box(x+(x<-30?1.25:-1.25),G,0,.14,.15,60,white)}
  for(let z=-28;z<29;z+=4)box(-30,G,z,.16,.012,2,white,0);
  for(let i=0;i<8;i++)box(-33+i*.9,G,4,.45,.014,3,white,0);
  // limites
  box(-46.5,G,0,1,8,62,block);for(const z of [-30.5,30.5])box(-28,G,z,37,8,1,block);box(-9.6,G,0,.8,9,62,gray);
  // escadarias do metrô (azulejo, corrimão, cartazes e placa SAÍDA)
  const tile=bricks('#8f968c','#333a30'),step=noise('#6b5c50',.3,lines('#2a221c',16,1)),poster=sign(64,80,'#d8c8a0',[['夏祭り',17,'#a3201c',24],['7月21日',11,'#222',52]]);
  for(const s of [-1,1]){const z=18*s;
    for(let i=0;i<24;i++)box(i?-9.75-i*.5:-9.5,0,z,i?.5:1,(i+1)*.25,4,step);
    for(const e of [15.8,20.2])box(-15.75,0,e*s,11.5,7.1,.4,tile,1,1.5);
    for(let i=0;i<22;i+=2)for(const e of [16.08,19.92])box(-10.25-i*.5,(i+1)*.25+.9,e*s,1.05,.08,.06,green,0);
    card(-9.55,3.9,z,3,.8,'x',sign(128,34,'#1f5a32',[['出口 SAÍDA ➜',19,'#fff',18]]));card(-12,3,16.02*s,1.3,1.6,'z',poster);card(-16,4.6,19.98*s,1.3,1.6,'z',poster);
    card(-21.4,8.3,15.55*s,1.8,.6,'z',sign(96,32,'#0d3a8a',[['地下鉄 M',20,'#fff',17]]));box(-21.3,G,15.55*s,.12,2,.12,metal,0)}
  // loja de conveniência + estacionamento + máquinas
  box(-44,G,-20,4,3.4,12,shutter);box(-43.6,G+3.4,-20,5.2,.7,12.4,white);
  card(-40.95,G+3.75,-20,12,.55,'x',glow(tex(128,16,g=>{g.fillStyle='#e8e8e0';g.fillRect(0,0,128,16);for(let i=0;i<8;i++){g.fillStyle='#8fc43a';g.fillRect(i*16+1,1,14,6);g.fillStyle='#c4468a';g.fillRect(i*16+1,9,14,6)}}),0xcfcfcf));
  card(-40.9,G+3.75,-20,1.3,.65,'x',sign(48,32,'#fff',[['✚ 24',17,'#178a4a',17]]));box(-41.4,G+3.25,-20,.5,.08,11,glow(null,0xeef6e0),0);
  const vm=(c)=>glow(tex(32,64,g=>{g.fillStyle=c;g.fillRect(0,0,32,64);g.fillStyle='#dfe8ea';g.fillRect(3,5,26,28);for(let y=8;y<32;y+=8)for(let x=5;x<28;x+=5){g.fillStyle=`hsl(${rnd(0,360)},70%,45%)`;g.fillRect(x,y,3,6)}g.fillStyle='#111';g.fillRect(5,50,22,8)}),0xd0d0d0);
  const machine=(x,z,c,face)=>{box(x,G,z,.85,2,1.2,c=='#b01c14'?red:blue,1,0);card(x+.44*face,G+1,z,1.15,1.9,'x',vm(c))};
  machine(-41.55,-23.5,'#b01c14',1);machine(-41.55,-17,'#b01c14',1);machine(-41.55,-15.4,'#1c3f8a',1);
  for(let z=-26;z<=-14;z+=3)box(-39,G,z,4,.014,.14,white,0);box(-37,G,-20,.14,.014,12,white,0);
  box(-38,G+.45,-13.5,.9,.55,1.2,metal,1,0);for(const a of [-.4,.4])for(const b of [-.5,.5])box(-38+a,G,-13.5+b,.06,.45,.06,dark,0);
  // 平田商店: tabacaria com toldo listrado e caixa de correio vermelha
  house(-46,-39,-11,-2,7,boards,1);box(-38.85,G,-6.5,.3,2.7,7,tileB,0,1);card(-38.66,G+1.25,-7.6,1.6,2.3,'x',dark);card(-38.66,G+1.6,-5,2.4,1.2,'x',cold);box(-38.6,G+.8,-5,.35,.15,2.6,wood,0);
  for(let i=0;i<14;i++)box(-38.2,G+2.75,-9.75+i*.5,1.6,.14,.5,i%2?white:dark);
  card(-38.3,G+3.45,-7,4,.9,'x',sign(128,32,'#d9d9cf',[['平田商店',25,'#14140f',17]]));card(-38.4,G+2.3,-5,2,.45,'x',sign(96,24,'#e6e6dc',[['た ば こ',17,'#14140f',13]]));
  card(-38.3,G+4.6,-3,1.2,1.2,'x',sign(48,48,'#a3201c',[['たば',17,'#fff',17],['こ',17,'#fff',36]]));ac(-38.7,G+3,-2.8);
  box(-36.6,G,-2.6,.2,.6,.2,white,0);box(-36.6,G+.6,-2.6,.7,.95,.8,red,1,0);card(-36.23,G+1.25,-2.6,.55,.3,'x',sign(32,16,'#ddd',[['郵便',11,'#a3201c',9]]));
  // casa bege (telhado acessível pelos ar-condicionados) e muro de blocos
  house(-45,-39,2,11,3.4,plaster,1);box(-42,G+3.55,6.5,3,2.4,5,plaster);box(-42,G+5.95,6.5,3.5,.18,5.4,roof,1,1.5);windows(-40.5,4,9,G+4.8,1,1);
  ac(-38.6,G,3);ac(-38.6,G+1.2,4);box(-37.2,G,8,.3,1.5,6,block,1,1.5);card(-37,G+1,7,.9,1.2,'x',poster);
  // prédio alto com letreiro de soba
  const f=house(-46,-38,13,29,10,gray,1);for(let z=15;z<28;z+=3.2){card(f+.05,G+1.1,z,2.6,2.2,'x',shutter)}
  box(-37.7,G+2.5,20,.6,.15,14,roof);card(-37.4,G+5.2,14.5,.9,3.6,'x',vert('#dcd6c4','#111','蕎麦処やま路'));
  // contêiner azul sobre base (lado leste)
  box(-19,G,-26,8,2.6,6,block);box(-19,G+2.6,-26,7.4,2.6,5.4,corr,1,1.5);card(-23.05,G+1.3,-26,2.4,.8,'x',poster);
  box(-22.2,G,-22.3,1.4,.9,1.2,wood,1,1);box(-20.8,G,-22.3,1.4,1.8,1.2,wood,1,1);
  // 世界旅行社
  house(-18,-10,-14,-4,8,plaster,-1);card(-18.45,G+4.6,-13,1,4.2,'x',vert('#e8e4d4','#8a1a14','世界旅行社'));card(-18.08,G+1.3,-9,6,2.4,'x',shutter);box(-18.6,G+2.8,-9,1.2,.16,8,roof);
  // parquinho すずめ公園
  for(let z=-2;z<=8;z+=.5)box(-21,G,z,.06,1.2,.06,metal,0);box(-21,G+1.2,3,.1,.08,10,metal,0);box(-21,G,-.5,.12,1.2,3,null);box(-21,G,6.5,.12,1.2,3,null);
  box(-21.5,G,1.6,.3,2.4,.3,white);card(-21.67,G+1.4,1.6,.28,1.7,'x',vert('#d8d4c0','#222','すずめ公園'));box(-15,G,3,3,1,3,block);box(-13,G,7,1.5,2,1.5,wood,1,1.5);
  // cabine telefônica
  const glass=col(0x9fc8d0,{transparent:true,opacity:.25});box(-22.6,G,11,1.1,.15,1.1,metal);box(-22.6,G+2.3,11,1.3,.25,1.3,red);for(const a of [-.55,.55])for(const b of [-.55,.55])box(-22.6+a,G,11+b,.09,2.3,.09,white,0);
  box(-22.6,G,11,1.1,2.3,1.1,glass,0);box(-22.6,G,11,1.1,2.3,1.1,null);box(-22.6,G+1,11,.3,.5,.3,green,0);
  // eletrônicos, casa sul e fundos
  house(-17,-10,9,15,3.2,brown,-1);card(-17.05,G+1.2,12,4,2.2,'x',shutter);card(-17.08,G+2.75,12,4.5,.7,'x',sign(128,24,'#1c4a9a',[['電器 ELECTRONICS',13,'#fff',13]]));
  house(-18,-10,22,30,3.2,plaster,-1);card(-18.05,G+1.2,26,3,2,'x',dark);box(-18.6,G+2.5,26,1.2,.16,6,roof);ac(-18.4,G,21.4);
  card(-18.1,G+2,23,.5,1.4,'x',vert('#7a1f1a','#fff','らーめん'));
  // caminhão rosa (cobertura) e barreiras
  box(-32,G+.5,-8,2.4,2.4,4.4,pink,1,0);box(-32,G+.5,-4.8,2.3,1.7,1.8,pink,1,0);card(-32,G+1.65,-3.87,2,.7,'z',off);
  for(const x of [-33,-31])for(const z of [-9.5,-4.8])box(x,G,z,.35,.8,.8,dark,0);box(-32,G,-7,2.2,.5,5.8,null);
  for(const [x,z] of [[-28,14],[-31,-18],[-27.5,22]])box(x,G,z,2.2,1.1,.6,block,1,1);
  // postes, fios, lanternas e enfeites
  for(const x of [-36,-24])for(let z=-23;z<=25;z+=16){box(x,G,z,.3,8.5,.3,brown);box(x,G+7.6,z,1.6,.12,.12,brown,0);box(x+.3,G+6.4,z,.35,.6,.35,metal,0);
    const d=x<-30?.7:-.7;box(x+d,G+4.6,z,.5,.55,.5,glow(null,0xffd98a),0);box(x+d/2,G+5.2,z,.75,.06,.06,dark,0)}
  for(const x of [-36.6,-36,-24,-23.4])box(x,G+7.7+Math.abs(x%1)*.3,0,.02,.02,60,dark,0);
  for(const z of [-23,9]){card(-23.55,G+3,z,.5,1.3,'x',vert('#b01c14','#fff','祝年末'))}
  // silhueta da cidade além dos muros
  const sky=col(0x161a26);for(let z=-36;z<=36;z+=12){for(const x of [-55,-2]){const h=rnd(9,19);box(x,G,z,8,h,9,sky,0,0);const e=x<-30?4.05:-4.05;for(let i=0;i<9;i++)card(x+e,G+rnd(3,h-1),z+rnd(-3.5,3.5),.8,.7,'x',Math.random()<.5?lit:off)}}
  for(let x=-44;x<-8;x+=11)for(const z of [-37,37]){const h=rnd(9,17);box(x,G,z,9,h,8,sky,0,0);for(let i=0;i<7;i++)card(x+rnd(-4,4),G+rnd(3,h-1),z+(z<0?4.05:-4.05),.8,.7,'z',Math.random()<.5?lit:off)}
  card(-44,G+10,-29.9,6,2.4,'z',sign(128,48,'#2233aa',[['ゲーム',32,'#fff',26]]));
  // poças
  const wet=new T3.MeshBasicMaterial({color:0x6a7cb0,transparent:true,opacity:.17,depthWrite:false});
  for(let i=0;i<30;i++)box(rnd(-34,-26),G+.004+i*.0004,rnd(-28,28),rnd(.6,2.2),.002,rnd(.4,1.8),wet,0,0);
  B.pad(-27,-25,G);B.pad(-42,-2+2,G);
  lamp(B,-35,G+4.5,-19,0xdfe8ff,1,18);lamp(B,-30,G+6,2,0xffc880,.8,24);lamp(B,-22,G+5,22,0xff9a70,.7,18);
  // chuva: um único objeto que acompanha a câmera (leve até no celular)
  const N=CFG.q==2?220:CFG.q==1?550:1300,pts=[];
  for(let i=0;i<N;i++){const x=rnd(-14,14),y=rnd(0,9),z=rnd(-14,14);for(const o of [0,9])pts.push(x,y+o,z,x+.03,y+o+.55,z)}
  const rain=new T3.LineSegments(new T3.BufferGeometry().setFromPoints(Array.from({length:pts.length/3},(_,i)=>V(pts[i*3],pts[i*3+1],pts[i*3+2]))),new T3.LineBasicMaterial({color:0x9fb0d0,transparent:true,opacity:.45}));
  rain.frustumCulled=false;S.add(rain);
  const out=new T3.Color(0x141626),inside=new T3.Color(0x14211a),hemi=S.children.find(o=>o.isHemisphereLight),hOut=new T3.Color(0x9aa4d0),hIn=new T3.Color(0xb8e0bc);
  S.fog.color.copy(out);S.background.copy(out);hemi.color.copy(hOut);S.fog.far=70;
  anim.push(t=>{const o=cam.position.x<-9.6;rain.visible=o;rain.position.set(cam.position.x,cam.position.y-4-(t*15)%9,cam.position.z);
    S.fog.color.lerp(o?out:inside,.06);S.background.copy(S.fog.color);hemi.color.lerp(o?hOut:hIn,.06);S.fog.far+=((o?70:50)-S.fog.far)*.06});
}
