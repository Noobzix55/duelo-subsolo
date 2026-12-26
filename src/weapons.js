// ===== MODELOS DAS ARMAS: silhuetas reais extrudadas (frente = +f, altura = y) =====
const phong=(c,sh,sp,o)=>new T3.MeshPhongMaterial(Object.assign({color:c,shininess:sh,specular:sp},o));
const gSteel=phong(0x34373d,55,0x777c85),gBlack=phong(0x1b1c1f,18,0x333333),gBright=phong(0xa8adb5,90,0xffffff),gOlive=phong(0x3f4a2c,20,0x333333),gLens=phong(0x2a6a9a,120,0xffffff,{emissive:0x0a2038}),gRed=phong(0xa0231a,25,0x444444),gBrass=phong(0xb98d3a,80,0xffe0a0);
const gWood=phong(0xffffff,30,0x554433,{map:tex(64,64,g=>{g.fillStyle='#8a4c1f';g.fillRect(0,0,64,64);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${Math.random()<.6?'45,18,4':'200,130,60'},${rnd(.15,.5)})`;g.lineWidth=rnd(.5,2);const y=rnd(0,64);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(20,y+rnd(-5,5),44,y+rnd(-5,5),64,y);g.stroke()}})});
gWood.map.repeat.set(5,5);
const gSkins=skinCv.map((c,i)=>{if(!i)return null;const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(7,7);return phong(0xffffff,i==2?90:40,i==2?0xfff0b0:0x666666,{map:t,emissive:i==3?0x441038:i==4?0x141048:i==2?0x2a1c00:0})});

// polígono lateral extrudado com chanfro
function ext(p,pts,w,m,f=0,y=0,hole){const sh=new T3.Shape(pts.map(a=>new T3.Vector2(a[0],a[1])));if(hole)sh.holes.push(new T3.Path(hole.map(a=>new T3.Vector2(a[0],a[1]))));
  const b=Math.min(.006,w*.22),g=new T3.ExtrudeGeometry(sh,{depth:w-2*b,bevelThickness:b,bevelSize:b*.7,bevelOffset:-b*.7,bevelSegments:1,curveSegments:4});
  g.translate(0,0,-(w-2*b)/2);g.rotateY(Math.PI/2);const o=new T3.Mesh(g,m);o.position.set(0,y,-f);p.add(o);return o}
function rod(p,r,len,m,f,y,x=0,seg=10,r2){const o=new T3.Mesh(new T3.CylinderGeometry(r2===undefined?r:r2,r,len,seg),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,-f);p.add(o);return o}
const guard=(g,f,y)=>ext(g,[[f-.045,y],[f+.04,y],[f+.035,y-.045],[f-.04,y-.045]],.012,gBlack,0,0,[[f-.035,y-.006],[f+.03,y-.006],[f+.026,y-.036],[f-.032,y-.036]]);
const trigger=(g,f,y)=>ext(g,[[f,y],[f+.012,y],[f+.004,y-.018],[f+.01,y-.032],[f,y-.028]],.008,gSteel);

const BUILD={
 pistola(g,S,part){ // estilo Glock 17
  const sl=part('slide');ext(sl,[[-.075,.025],[.205,.025],[.215,.035],[.215,.07],[.205,.078],[-.065,.078],[-.075,.068]],.052,S||gSteel);
  for(let i=0;i<5;i++)B3(sl,.055,.038,.004,gBlack,0,.05,.055-i*.011);
  B3(sl,.03,.006,.06,gBright,.012,.078,-.07);B3(sl,.008,.012,.012,gBlack,0,.085,-.19);B3(sl,.03,.012,.012,gBlack,0,.085,.055);rod(sl,.011,.02,gBlack,.215,.052);
  ext(g,[[-.06,.026],[.2,.026],[.2,.008],[.19,-.004],[.05,-.006],[.04,-.02],[-.01,-.022],[-.035,-.07],[-.06,-.165],[-.115,-.158],[-.1,-.07],[-.09,-.005],[-.095,.018]],.046,gBlack);
  for(let i=0;i<3;i++)B3(g,.05,.008,.008,gBlack,0,.002,-.12-i*.022);
  guard(g,.012,-.018);trigger(g,.005,-.012);
  const m=part('mag');ext(m,[[-.062,-.155],[-.112,-.148],[-.117,-.172],[-.06,-.182]],.05,gBlack);
  return .23},
 rifle(g,S,part){ // estilo AK
  const wood=S||gWood,met=S||gSteel;
  ext(g,[[-.17,-.035],[.16,-.035],[.16,.03],[-.17,.03]],.06,met);
  ext(g,[[-.165,.03],[.11,.03],[.11,.05],[.08,.064],[-.13,.064],[-.165,.045]],.052,gSteel);
  for(let i=0;i<4;i++)B3(g,.054,.004,.008,gBlack,0,.065,.08-i*.04);
  ext(g,[[.16,-.04],[.35,-.032],[.36,.012],[.16,.012]],.066,wood);for(let i=0;i<3;i++)B3(g,.069,.01,.04,gBlack,0,-.012,-.2-i*.055);
  ext(g,[[.17,.024],[.33,.024],[.33,.058],[.19,.062]],.048,wood);
  rod(g,.014,.3,gSteel,.5,.008);rod(g,.012,.11,gSteel,.415,.045);ext(g,[[.45,0],[.48,0],[.47,.058],[.455,.058]],.026,gSteel);
  ext(g,[[.6,.012],[.635,.012],[.625,.09],[.612,.09]],.014,gBlack);rod(g,.02,.05,gBlack,.665,.008);rod(g,.004,.3,gBright,.5,-.018);
  ext(g,[[.1,.064],[.15,.064],[.15,.082],[.11,.09],[.1,.075]],.03,gBlack);
  ext(g,[[-.17,.03],[-.2,.018],[-.43,-.015],[-.44,-.125],[-.4,-.128],[-.23,-.055],[-.17,-.04]],.048,wood);B3(g,.05,.116,.012,gBlack,0,-.07,.442);
  ext(g,[[-.11,-.03],[-.06,-.03],[-.095,-.15],[-.15,-.14],[-.13,-.08]],.038,S||gWood);
  guard(g,-.025,-.03);trigger(g,-.035,-.025);rod(g,.009,.05,gBright,.0,.038,.045).rotation.set(0,0,Math.PI/2);
  const m=part('mag');ext(m,[[.025,-.03],[.105,-.03],[.118,-.09],[.145,-.155],[.185,-.215],[.12,-.255],[.078,-.19],[.045,-.11]],.042,S||gBlack);
  for(const [f,y] of [[.075,-.09],[.1,-.15]])B3(m,.045,.008,.05,gSteel,0,y,-f);
  return .7},
 escopeta(g,S,part){ // estilo Remington 870
  const met=S||gSteel;
  ext(g,[[-.13,-.045],[.14,-.045],[.14,.05],[.09,.062],[-.1,.062],[-.14,.03]],.066,met);B3(g,.07,.03,.08,gBlack,0,.018,-.04);
  rod(g,.022,.56,gSteel,.42,.028);rod(g,.02,.46,gBlack,.37,-.024);rod(g,.024,.03,gSteel,.6,-.024);B3(g,.012,.014,.014,gBrass,0,.056,-.685);
  ext(g,[[.56,-.04],[.59,-.04],[.59,.04],[.56,.04]],.03,gSteel);
  ext(g,[[-.13,.032],[-.2,.0],[-.44,-.02],[-.45,-.135],[-.4,-.138],[-.22,-.075],[-.12,-.045]],.052,S||gWood);B3(g,.055,.125,.016,gBlack,0,-.077,.452);
  guard(g,-.045,-.043);trigger(g,-.055,-.04);
  for(let i=0;i<4;i++){rod(g,.012,.045,gRed,-.075+0,.03-i*.022,-.045,8);rod(g,.0125,.012,gBrass,-.1,.03-i*.022,-.045,8)}
  const p=part('slide');ext(p,[[.24,-.056],[.43,-.056],[.445,-.03],[.43,-.004],[.24,-.004],[.23,-.03]],.074,S||gWood);for(let i=0;i<7;i++)B3(p,.078,.04,.007,gBlack,0,-.033,-.265-i*.024);
  const m=part('mag');rod(m,.015,.05,gRed,0,-.05);
  return .72},
 sniper(g,S,part){ // estilo AWP
  const body=S||gOlive;
  ext(g,[[-.42,.035],[-.17,.045],[.3,.035],[.32,-.02],[.1,-.045],[-.07,-.045],[-.12,-.15],[-.17,-.14],[-.155,-.065],[-.23,-.06],[-.3,-.12],[-.43,-.125]],.066,body,0,0,[[-.335,-.015],[-.21,-.012],[-.22,-.042],[-.3,-.075]]);
  B3(g,.07,.165,.018,gBlack,0,-.045,.434);ext(g,[[-.36,.04],[-.22,.047],[-.23,.07],[-.35,.064]],.05,gBlack);
  rod(g,.026,.3,gSteel,.03,.047);rod(g,.017,.55,gSteel,.57,.03);rod(g,.028,.075,gBlack,.875,.03,0,8);for(let i=0;i<3;i++)B3(g,.06,.008,.008,gSteel,0,.03,-.85-i*.022);
  rod(g,.028,.2,gBlack,.015,.125);rod(g,.028,.07,gBlack,.15,.125,0,12,.045);rod(g,.045,.04,gBlack,.205,.125,0,12);rod(g,.04,.06,gBlack,-.115,.125,0,12);rod(g,.028,.02,gBlack,-.085,.125,0,12,.04);
  rod(g,.038,.004,gLens,.227,.125,0,12);rod(g,.033,.004,gLens,-.147,.125,0,12);
  B3(g,.03,.035,.03,gBlack,0,.163,-.02);B3(g,.035,.03,.03,gBlack,.04,.125,-.02);for(const f of [-.04,.08])B3(g,.03,.055,.022,gSteel,0,.085,-f);
  for(const x of [-.022,.022])rod(g,.008,.23,gBlack,.43,-.015,x);
  guard(g,-.02,-.042);trigger(g,-.03,-.04);
  const b=part('slide');B3(b,.07,.016,.016,gBright,.055,.045,.09);const k=new T3.Mesh(new T3.SphereGeometry(.018,8,6),gBlack);k.position.set(.095,.045,.09);b.add(k);
  const m=part('mag');ext(m,[[.02,-.04],[.1,-.04],[.095,-.13],[.03,-.135]],.045,gBlack);
  return .92},
 faca(g,S){ // baioneta / faca tática
  ext(g,[[.075,-.012],[.25,-.012],[.305,.004],[.345,.042],[.28,.034],[.255,.046],[.075,.046]],.01,S||gBright);
  B3(g,.012,.006,.17,gSteel,0,.028,-.165);for(let i=0;i<5;i++)B3(g,.012,.012,.008,gBlack,0,.047,-.11-i*.018);
  ext(g,[[.055,-.035],[.078,-.035],[.078,.065],[.055,.065]],.028,gSteel);
  ext(g,[[-.085,-.012],[.055,-.016],[.055,.042],[-.085,.036]],.036,gOlive);for(let i=0;i<4;i++)B3(g,.04,.05,.008,gBlack,0,.012,.055-i*.028);
  ext(g,[[-.11,-.016],[-.085,-.012],[-.085,.036],[-.11,.042]],.034,gSteel);return .3},
 granada(g,S){ // granada de fragmentação
  const s=new T3.Mesh(new T3.SphereGeometry(.062,12,9),S||gOlive);s.scale.y=1.18;s.position.z=-.05;g.add(s);
  for(const y of [-.035,0,.035]){const t=new T3.Mesh(new T3.TorusGeometry(Math.sqrt(.062*.062-(y/1.18)**2),.004,4,14),gBlack);t.rotation.x=Math.PI/2;t.position.set(0,y,-.05);g.add(t)}
  B3(g,.036,.035,.036,gSteel,0,.085,-.05);ext(g,[[.04,.1],[.065,.106],[.11,.03],[.112,-.03],[.1,-.03],[.096,.028]],.022,gSteel);
  const r=new T3.Mesh(new T3.TorusGeometry(.022,.004,5,12),gBright);r.position.set(-.035,.092,-.05);g.add(r);return .1}
};
// junta as peças fixas por material (menos chamadas de desenho)
function mergeParts(g){const by=new Map();for(const o of [...g.children])if(o.isMesh){o.updateMatrix();const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);let a=by.get(o.material);if(!a)by.set(o.material,a=[]);a.push(geo);g.remove(o);o.geometry.dispose()}
  for(const [m,list] of by){const out=new T3.BufferGeometry();for(const n of ['position','normal','uv']){let len=0;for(const q of list)len+=q.attributes[n].array.length;const arr=new Float32Array(len);let i=0;for(const q of list){arr.set(q.attributes[n].array,i);i+=q.attributes[n].array.length}out.setAttribute(n,new T3.BufferAttribute(arr,n=='uv'?2:3))}list.forEach(q=>q.dispose());g.add(new T3.Mesh(out,m))}}
// arma apontando para -z; com hands=true cria braços e mãos enluvadas
function gunModel(id,skin,hands){
  const g=new T3.Group(),parts={},part=n=>{const p=new T3.Group();g.add(p);return parts[n]=p};
  const muz=-BUILD[id](g,gSkins[skin],part);mergeParts(g);Object.values(parts).forEach(mergeParts);
  const mag=parts.mag||null,slide=parts.slide||null;
  if(hands){const hand=(x,y,z,rx,ry)=>{const h=new T3.Group();B3(h,.085,.08,.1,mGlove,0,0,0);for(let i=0;i<3;i++)rod(h,.014,.095,mGlove,.058,.025-i*.028,0,6).rotation.set(0,0,Math.PI/2);rod(h,.013,.055,mSkin,.015,.04,-.042,6);rod(h,.062,.34,mGlove,-.2,-.02,0,8,.045);rod(h,.08,.3,mSleeve,-.48,-.03,0,8,.064);mergeParts(h);h.position.set(x,y,z);h.rotation.set(rx+.62,ry,0);g.add(h);return h};
    const knife=id=='faca'||id=='granada';
    g.userData.rh=hand(.01,knife?-.02:-.11,knife?.05:.12,-.25,.22);
    if(!knife)g.userData.lh=id=='pistola'?hand(-.05,-.13,.09,-.3,-.55):hand(-.05,-.09,id=='sniper'?-.2:-.27,-.3,-.75);
  }
  Object.assign(g.userData,{mag,slide,muz,magY:0,slideZ:0});return g;
}
