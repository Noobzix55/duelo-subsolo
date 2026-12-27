// ===== ÁUDIO: tiros em camadas (estalo, corpo, grave, mecânica, cauda) =====
let AC,master,verb,noise,VOL=.7;
function audioInit(){
  if(AC){AC.resume();return}
  AC=new (window.AudioContext||window.webkitAudioContext)();
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=8;comp.release.value=.18;
  master=AC.createGain();master.gain.value=VOL;master.connect(comp);comp.connect(AC.destination);
  const sr=AC.sampleRate;
  noise=AC.createBuffer(1,sr*2,sr);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
  const ir=AC.createBuffer(2,sr*1.8,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l=l*.55+(Math.random()*2-1)*.45;d[i]=l*Math.pow(1-i/d.length,3.2)}
    for(const t of [.031,.057,.093,.14])d[(t*sr*(1+c*.13))|0]+=.6;}
  verb=AC.createConvolver();verb.buffer=ir;const vg=AC.createGain();vg.gain.value=.55;verb.connect(vg);vg.connect(master);
  bake(ir);
}
const BAKED={};
function bake(ir){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return;
  for(const name of [...Object.keys(GUNS),'boom']){const off=new OC(1,AC.sampleRate*2|0,AC.sampleRate),real=AC,rv=verb;
    AC=off;verb=off.createConvolver();verb.buffer=ir;const vg=off.createGain();vg.gain.value=.55;verb.connect(vg);vg.connect(off.destination);
    const g=off.createGain();g.gain.value=.8;g.connect(off.destination);synth(name,g,0,0);AC=real;verb=rv;
    off.oncomplete=e=>BAKED[name]=e.renderedBuffer;off.startRendering()}}
function out(pan,dist){const g=AC.createGain();g.gain.value=1/(1+dist*.07);
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(900,19000-dist*520);g.connect(f);
  let e=f;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;f.connect(p);e=p}
  e.connect(master);return g}
function nz(dst,t,dur,vol,type,f,q,f2){const s=AC.createBufferSource();s.buffer=noise;s.playbackRate.value=.9+Math.random()*.2;
  const b=AC.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);b.Q.value=q||.7;
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random());s.stop(t+dur+.02);return g}
function tone(dst,t,dur,vol,f,f2,type){const o=AC.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2||f),t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+.02)}
const GUNS={ // estalo, corpo(freq,dur), grave(freq,dur), cauda
  pistola:{crack:.9,bf:1700,bd:.13,sf:170,sd:.11,tail:.45},
  rifle:{crack:1,bf:1150,bd:.17,sf:135,sd:.15,tail:.55},
  escopeta:{crack:1,bf:700,bd:.32,sf:95,sd:.3,tail:.9},
  sniper:{crack:1.3,bf:900,bd:.4,sf:80,sd:.42,tail:1.3}};
function sfx(name,pan=0,dist=0){
  if(!AC)return;const t=AC.currentTime,d=out(pan,dist),b=BAKED[name];
  if(b){const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=.95+Math.random()*.1;const g=AC.createGain();g.gain.value=1.25;s.connect(g);g.connect(d);s.start(t);return}
  synth(name,d,t,dist);
}
function synth(name,d,t,dist){
  const G=GUNS[name];
  if(G){const r=.95+Math.random()*.1;
    nz(d,t,.018,G.crack,'highpass',2800);
    nz(d,t,G.bd,1.1,'lowpass',G.bf*3*r,1,G.bf*.25);
    nz(d,t,G.bd*.6,.7,'bandpass',G.bf*r,1.2);
    tone(d,t,G.sd,1,G.sf*r,35);tone(d,t,.05,.35,G.sf*4,G.sf,'square');
    nz(d,t+.045,.025,.18,'bandpass',4200,6);
    const w=AC.createGain();w.gain.value=G.tail/(1+dist*.03);w.connect(verb);nz(w,t,.09,.8,'lowpass',3500);
    if(name=='escopeta'){click(d,t+.34,1500);click(d,t+.48,2300)}
    if(name=='sniper'){click(d,t+.5,1900);click(d,t+.72,1200);click(d,t+.9,2600)}
    return}
  switch(name){
    case 'vazio':click(d,t,3000);break;
    case 'recarga':click(d,t+.05,1400);nz(d,t+.15,.1,.2,'bandpass',900,2);click(d,t+.7,900);click(d,t+.73,2400);click(d,t+1.15,1800);click(d,t+1.22,3100);break;
    case 'troca':nz(d,t,.14,.25,'bandpass',600,1,2400);click(d,t+.13,2200);break;
    case 'faca':nz(d,t,.18,.7,'bandpass',900,3,5000);break;
    case 'corte':nz(d,t,.12,.9,'lowpass',2500,1,300);tone(d,t,.1,.5,200,60);break;
    case 'passo':nz(d,t,.07,.22,'lowpass',600+Math.random()*500);tone(d,t,.05,.12,110,60);break;
    case 'pulo':nz(d,t,.1,.2,'bandpass',500,1,1500);tone(d,t,.1,.1,180,300);break;
    case 'duplo':tone(d,t,.18,.18,300,800,'triangle');nz(d,t,.15,.25,'highpass',2000);break;
    case 'slide':nz(d,t,.55,.4,'bandpass',1800,.8,300);break;
    case 'queda':tone(d,t,.14,.45,100,40);nz(d,t,.1,.3,'lowpass',500);break;
    case 'pad':tone(d,t,.4,.4,120,900,'sawtooth');break;
    case 'hit':tone(d,t,.05,.35,1900,1500,'square');break;
    case 'head':tone(d,t,.25,.4,2600,2500,'triangle');tone(d,t,.18,.25,3900,3800);break;
    case 'dor':tone(d,t,.2,.35,160,70,'sawtooth');nz(d,t,.1,.4,'lowpass',900);break;
    case 'kill':[523,659,784,1046].forEach((f,i)=>tone(d,t+i*.07,.25,.2,f,f,'square'));break;
    case 'morte':tone(d,t,.9,.35,220,45,'sawtooth');break;
    case 'bip':tone(d,t,.12,.25,660,660,'square');break;
    case 'vai':tone(d,t,.45,.3,990,1320,'square');break;
    case 'ui':tone(d,t,.04,.12,700,900,'square');break;
    case 'ok':tone(d,t,.09,.2,500,1000,'square');nz(d,t,.05,.2,'highpass',3000);break;
    case 'pino':click(d,t,3500);break;
    case 'boom':nz(d,t,.9,1.4,'lowpass',2500,.7,80);tone(d,t,.7,1.3,90,25);{const w=AC.createGain();w.connect(verb);nz(w,t,.3,1,'lowpass',1500)}break;
    case 'trem':nz(d,t,3,.25,'lowpass',180);break;
  }
}
function click(d,t,f){nz(d,t,.025,.45,'bandpass',f,8);tone(d,t,.02,.12,f*.6,f*.4,'square')}
// chuva contínua (um ruído em loop; só o volume muda)
let rainG,rainL=-1;
function rain(l){if(!AC||l===rainL)return;rainL=l;if(!rainG){const s=AC.createBufferSource();s.buffer=noise;s.loop=true;const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=900;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=6500;rainG=AC.createGain();rainG.gain.value=0;s.connect(h);h.connect(f);f.connect(rainG);rainG.connect(master);s.start()}
  rainG.gain.setTargetAtTime(l*.11,AC.currentTime,.4)}
