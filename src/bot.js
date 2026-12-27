// ===== BOT: grade de navegação automática + A* =====
let NAV=[];
function buildNav(){
  NAV=[];const [x0,x1,z0,z1]=WORLD.bounds,S=1.25,grid={};
  for(let i=0,x=x0+.6;x<x1;x+=S,i++)for(let j=0,z=z0+.6;z<z1;z+=S,j++){
    const tops=new Set();for(const s of WORLD.solids)if(x>s.x0-.2&&x<s.x1+.2&&z>s.z0-.2&&z<s.z1+.2&&s.y1<11&&!(WORLD.noNav&&WORLD.noNav(x,s.y1)))tops.add(s.y1);
    for(const y of tops)if(!hits(x,y+.02,z,1.75)){const n={x,y,z,i,j,e:[]};NAV.push(n);(grid[i+','+j]=grid[i+','+j]||[]).push(n)}}
  for(const n of NAV)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(const m of grid[(n.i+a)+','+(n.j+b)]||[]){
    const dy=m.y-n.y;if(dy>1.25||dy<-5)continue;
    if(a&&b&&(Math.abs(dy)>.3||hits(n.x,n.y+.02,m.z,1.7)||hits(m.x,n.y+.02,n.z,1.7)))continue;
    if(hits((n.x+m.x)/2,Math.max(n.y,m.y)+.02,(n.z+m.z)/2,1.6))continue;
    n.e.push([m,Math.hypot(m.x-n.x,m.z-n.z)+(dy>.5?2:0)])}
}
function nearest(p){let b=null,d=1e9;for(const n of NAV){const q=(n.x-p.x)**2+(n.z-p.z)**2+(n.y-p.y)**2*6;if(q<d){d=q;b=n}}return b}
function path(a,b){const s=nearest(a),t=nearest(b);if(!s||!t)return[];
  const open=[s],g=new Map([[s,0]]),from=new Map(),f=new Map([[s,0]]),done=new Set();
  while(open.length){let k=0;for(let i=1;i<open.length;i++)if(f.get(open[i])<f.get(open[k]))k=i;const n=open.splice(k,1)[0];
    if(n==t){const p=[n];let c=n;while(from.has(c))p.unshift(c=from.get(c));return p}
    done.add(n);for(const [m,w] of n.e){if(done.has(m))continue;const q=g.get(n)+w;if(!g.has(m)||q<g.get(m)){if(!g.has(m))open.push(m);g.set(m,q);from.set(m,n);f.set(m,q+Math.hypot(m.x-t.x,m.y-t.y,m.z-t.z))}}}
  return[]}
const DIFF=[{react:.75,err:.09,turn:4,dmg:.55,jump:.2},{react:.42,err:.045,turn:7,dmg:.75,jump:.6},{react:.22,err:.022,turn:11,dmg:1,jump:1.2}];
function botThink(b,p,dt,now){
  const D=DIFF[b.diff],m=b.ai,c={x:0,z:0},eye=V(b.pos.x,b.pos.y+b.h-.18,b.pos.z),tgt=V(p.pos.x,p.pos.y+p.h*.7,p.pos.z),to=tgt.clone().sub(eye),dist=to.length();to.normalize();
  const see=!p.dead&&rayWorld(eye,to,dist)>=dist-.05;
  m.seen=see?m.seen+dt:0;if(see){m.last=p.pos.clone()}
  const W=WEAPONS[b.w];
  if(see){
    m.strT-=dt;if(m.strT<0){m.str=Math.random()<.5?-1:1;m.strT=rnd(.35,1.1)}
    const fw=dist>(b.w=='escopeta'?5:14)?1:dist<4?-.6:0,h=Math.hypot(to.x,to.z)||1,fx=to.x/h,fz=to.z/h;
    c.x=fx*fw-fz*m.str*.9;c.z=fz*fw+fx*m.str*.9;
    if(Math.random()<D.jump*dt)c.jump=1;if(b.diff>0&&Math.random()<D.jump*dt*.5){c.slide=1}
    if(hits(b.pos.x+c.x*.6,b.pos.y+.5,b.pos.z+c.z*.6,1.2))m.str*=-1;
    if(!hits(b.pos.x+c.x,b.pos.y-1.6,b.pos.z+c.z,1.6))m.str*=-1;
  }else{
    m.repath-=dt;if(m.repath<0){m.repath=.8;m.path=path(b.pos,p.pos);m.k=1}
    let n=m.path[m.k];while(n&&Math.hypot(n.x-b.pos.x,n.z-b.pos.z)<.5&&Math.abs(n.y-b.pos.y)<.8)n=m.path[++m.k];
    const g=n||p.pos,h=Math.hypot(g.x-b.pos.x,g.z-b.pos.z)||1;c.x=(g.x-b.pos.x)/h;c.z=(g.z-b.pos.z)/h;c.run=1;
    if(n&&n.y>b.pos.y+.5&&b.ground&&h<1.8)c.jump=1;
    m.stuck+=dt;if(m.stuck>1.2){if(b.pos.distanceTo(m.sp)<1){c.jump=1;m.repath=0;c.x+=rnd(-1,1);c.z+=rnd(-1,1)}m.sp.copy(b.pos);m.stuck=0}
  }
  // mira com giro limitado
  const aim=see?to:V(c.x,0,c.z),wy=Math.atan2(-aim.x,-aim.z),wp=see?Math.asin(to.y):0;
  let dy=Math.atan2(Math.sin(wy-b.yaw),Math.cos(wy-b.yaw));const k=Math.min(1,D.turn*dt);
  b.yaw+=dy*k;b.pitch+=(wp-b.pitch)*k;
  m.fire=see&&m.seen>D.react&&Math.abs(dy)<.2;
  return c;
}
