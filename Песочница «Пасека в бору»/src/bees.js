// Local coordinates, relative to the hive entrance. Keep the world RNG independent.
const beeRandom = mulberry(Math.floor(Math.random() * 4294967296));
const beeFlowers=PLACES.borovoe.objects.filter(o=>o.p==='aster').map(f=>({
  ...f,visits:0,heads:apiaryBlooms(f.seed).map(h=>({x:f.x+h.tip-14,y:f.y+h.top-13}))
}));
const apiaryBees=apiaryHives.flatMap(h=>Array.from({length:2+Math.floor(beeRandom()*4)},()=>{
  const radius=200+100*beeRandom(),x=h.x,y=h.y-3.5;
  return {x,y,hx:x,hy:y,radius,speed:32+beeRandom()*20,wing:beeRandom()*6,
    threshold:beeRandom()*.93,pitch:198+beeRandom()*56,
    flowers:beeFlowers.filter(f=>f.heads.every(a=>Math.hypot(a.x-x,a.y-y)<=radius)),
    goal:'home',moving:false,wait:beeRandom()*5,hops:0,pollen:false};
}));

function beeActivity(){
  // Mild early October afternoons. A sunlit entrance is warmer than the air.
  const warm=(WX.now?.temp??16)+2*LT.day*(1-(WX.cloud??0));
  const ease=x=>smst(Math.max(0,Math.min(1,x)));
  return ease((warm-9)/6)*ease((LT.day-.43)/.4)*ease(1-WX.rain/.04);
}

function beeTrip(b,home){
  const rand=beeRandom;
  b.x0=b.x;b.y0=b.y;
  if(home){
    if(b.patch){b.patch.visits--;b.previous=b.patch;b.patch=null}
    b.goal='home';b.tx=b.hx;b.ty=b.hy;b.hops=0;
  }else{
    if(!b.patch){
      // A new outing favours unoccupied patches, often across the clearing.
      let best=-1;
      for(const f of b.flowers){
        const score=rand()*(f===b.previous ? .35 : 1)/(1+f.visits);
        if(score>best){best=score;b.patch=f}
      }
      b.patch.visits++;
      b.hops=1+Math.floor(rand()*3);
    }else b.hops--;
    const choices=b.patch.heads.filter(h=>Math.hypot(h.x-b.x,h.y-b.y)>2);
    const head=choices[Math.floor(rand()*choices.length)]||b.patch.heads[0];
    b.goal='flower';b.tx=head.x;b.ty=head.y;
  }
  const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),bend=(rand()-.5)*.8;
  const cx=b.x-b.hx+dx*.5-dy*bend,cy=b.y-b.hy+dy*.5+dx*bend;
  const scale=b.radius/Math.max(b.radius,Math.hypot(cx,cy));
  b.cx=b.hx+cx*scale;b.cy=b.hy+cy*scale;
  b.duration=.23+d/(home?Math.max(36,b.speed):b.speed*(.8+.35*rand()));
  b.lift=Math.min(8,1+d*.05);b.u=0;b.moving=true;
}

function stepApiary(dt){
  const activity=beeActivity();
  for(const b of apiaryBees){
    const shelter=activity<=b.threshold;
    if(shelter&&b.goal!=='home')beeTrip(b,true);
    if(!b.moving){
      if(shelter||(b.wait-=dt)>0)continue;
      if(b.goal==='flower')b.pollen=true;
      beeTrip(b,b.goal!=='home'&&b.hops<=0);
    }
    b.wing+=dt*(64+b.speed);
    b.u=Math.min(1,b.u+dt/b.duration);
    const u=.55*b.u+.45*smst(b.u),v=1-u;
    b.x=v*v*b.x0+2*v*u*b.cx+u*u*b.tx;
    b.y=v*v*b.y0+2*v*u*b.cy+u*u*b.ty;
    if(b.u===1){
      b.moving=false;
      if(b.goal==='home')b.pollen=false;
      b.wait=b.goal==='home'?1+4*beeRandom():.85+1.6*beeRandom();
    }
  }
}

function drawApiaryBees() {
  const place=PLACES.borovoe.W;
  if (!place) return;
  for (const b of apiaryBees) {
    if (!b.moving && b.goal==='home') continue;
    const lift=b.moving?Math.sin(Math.PI*b.u):0;
    const px=Math.round(place.ox+b.x+lift*1.35*Math.sin(b.wing*.048));
    const py=Math.round(place.oy+b.y-lift*(b.lift+Math.sin(b.wing*.065)));
    if (px<CAM.x-2 || px>CAM.x+W || py<CAM.y || py>CAM.y+H+1) continue;
    ctx.fillStyle='#553319'; ctx.fillRect(px,py,2,1);
    ctx.fillStyle='#ffd05a'; ctx.fillRect(px+(b.tx<b.x0?1:0),py,1,1);
    if(b.pollen)ctx.fillRect(px,py+1,1,1);
    if (b.moving && Math.sin(b.wing)>0) {
      ctx.fillStyle='#ffefd2'; ctx.fillRect(px,py-1,1,1);
    }
  }
}

function apiaryPresence() {
  const w=PLACES.borovoe.W;
  if (!w) return 0;
  const [a,z]=PLACES.borovoe.ground[0].ellipse;
  return smst(1-Math.hypot((R.x-w.ox-a)/220,(R.y-w.oy-z)/150));
}

// A muted hive chorus, soft distant flights and three individually panned voices.
let beeAudio=null, beeTick=0;
function createBeeAudio(A) {
  const bus=A.createGain(), sources=[];
  bus.connect(SND.master);
  const harmonics=[0,1,.62,.38,.28,.16,.13,.09,.04];
  const wave=A.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics));
  function layer(pitches,soft=false) {
    const gain=A.createGain(), pan=A.createStereoPanner ? A.createStereoPanner() : null;
    gain.gain.value=0;
    if (pan) { gain.connect(pan); pan.connect(bus) } else gain.connect(bus);
    let voice;
    for (const hz of pitches) {
      voice=A.createOscillator(); if(soft)voice.type='triangle';else voice.setPeriodicWave(wave);
      voice.frequency.value=hz;
      const wobble=A.createOscillator(), depth=A.createGain();
      wobble.frequency.value=.9+Math.random()*5;
      depth.gain.value=38+Math.random()*58;
      wobble.connect(depth); depth.connect(voice.detune);
      voice.connect(gain); voice.start(); wobble.start();
      sources.push(voice,wobble);
    }
    return {gain:gain.gain,pan:pan?.pan,pitch:voice.frequency};
  }
  return {bus,sources,hive:layer([169,186,202,214],true),far:layer([196,218,237],true),passes:[222,235,248].map(p=>layer([p])),idle:0};
}

function updateApiaryAudio(dt) {
  const w=PLACES.borovoe.W, A=SND.ctx;
  const live=w && SND.on && A && SND.ready && !paused && !document.hidden;
  if (!live && !beeAudio) return;
  beeTick+=dt;
  if (beeTick<.05 && live) return;
  const step=beeTick; beeTick=0;
  let volume=0,side=0,far=0,farSide=0,airborne=0;
  const close=[];
  if(live){
    const x=R.x-w.ox,y=R.y-w.oy-5;
    for(const h of apiaryHives){
      const dx=h.x-x,d=Math.hypot(dx,h.y-3.5-y);
      const weight=smst(1-d/112)**2;
      volume+=weight;side+=weight*clamp(dx/60,-.85,.85);
    }
    for(const b of apiaryBees){
      if(!b.moving)continue;
      airborne++;
      const dx=b.x-x,d=Math.hypot(dx,b.y-y);
      if(d>112)continue;
      const weight=smst(1-d/112)*smst(d/38);
      far+=weight;farSide+=weight*clamp(dx/66,-.8,.8);
      if(d<40)close.push({b,dx,d});
    }
  }
  const hum=.016*(1-Math.exp(-volume))*Math.min(1,airborne/10);
  const distant=.007*(1-Math.exp(-far*.56));
  if(!beeAudio&&!(hum+distant+close.length))return;
  const m=beeAudio ||= createBeeAudio(A),now=A.currentTime;
  m.hive.gain.setTargetAtTime(hum,now,live ? .23 : .04);
  m.far.gain.setTargetAtTime(distant,now,.14);
  if(volume)m.hive.pan?.setTargetAtTime(side/volume,now,.17);
  if(far)m.far.pan?.setTargetAtTime(farSide/far,now,.17);
  close.sort((a,b)=>a.d-b.d);close.length=Math.min(3,close.length);
  // Keep the same oscillator on each bee when two cross paths.
  for(const voice of m.passes){
    if(!close.some(q=>q.b===voice.b))voice.b=null;
  }
  for(const q of close){
    const voice=m.passes.find(v=>v.b===q.b)||m.passes.find(v=>!v.b);
    const approach=voice.b?clamp((voice.d-q.d)/step,-65,65):0;
    voice.b=q.b;voice.d=q.d;
    voice.pan?.setTargetAtTime(clamp(q.dx/17,-.94,.94),now,.045);
    voice.pitch.setTargetAtTime(q.b.pitch+approach*.23+13*Math.sin(Math.PI*q.b.u),now,.075);
  }
  for(const voice of m.passes)
    voice.gain.setTargetAtTime(voice.b ? .038*smst(1-voice.d/40)**2:0,now,.06);
  m.idle=hum+distant+close.length ? 0 : m.idle+step;
  if (m.idle>2) {
    for (const source of m.sources) source.stop();
    m.bus.disconnect(); beeAudio=null;
  }
}

function muteApiaryMaster() {
  const gain=SND.master.gain;
  gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
  gain._last=0;
}
