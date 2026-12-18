// Local coordinates, relative to the hive entrance. Keep the world RNG independent.
const beeRandom = mulberry(Math.floor(Math.random() * 4294967296));
const beeFlowers = PLACES.borovoe.objects.filter(o => o.p === 'aster');
const apiaryBees = apiaryHives.flatMap(h => Array.from({length:2+Math.floor(beeRandom()*4)}, () => {
  const radius = 19 + 34*beeRandom(), x = h.x, y = h.y-5;
  return {x,y,hx:x,hy:y,radius,speed:14+beeRandom()*20, wing:beeRandom()*6,
    flowers:beeFlowers.filter(f => Math.hypot(f.x-x,f.y-6-y) <= radius-4),
    goal:'home', moving:false, wait:beeRandom()*3, hops:0};
}));

function beeTrip(b,home) {
  const rand = beeRandom;
  b.x0=b.x; b.y0=b.y;
  if (home) {
    b.goal='home'; b.tx=b.hx; b.ty=b.hy; b.hops=0;
  } else {
    if (b.goal==='home') b.hops=3+Math.floor(rand()*7);
    b.hops--;
    if (b.goal!=='flower' && b.flowers.length && rand()<.32) {
      const f=b.flowers[Math.floor(rand()*b.flowers.length)];
      b.goal='flower'; b.tx=f.x+rand()*6-3; b.ty=f.y-5-rand()*2;
    } else {
      b.goal='air';
      const a=rand()*Math.PI*2, r=b.radius*Math.sqrt(rand());
      // Alternate short darts and foraging flights.
      const k=rand()<.48 ? .2+.24*rand() : 1;
      b.tx=b.x+k*(b.hx+r*Math.cos(a)-b.x);
      b.ty=b.y+k*(b.hy+r*Math.sin(a)-b.y);
    }
  }
  // All three points of the quadratic curve stay inside the flight disc.
  const dx=b.tx-b.x, dy=b.ty-b.y, bend=(rand()-.5)*1.3;
  const cx=b.x-b.hx+dx*.5-dy*bend, cy=b.y-b.hy+dy*.5+dx*bend;
  const scale=b.radius/Math.max(b.radius,Math.hypot(cx,cy));
  b.cx=b.hx+cx*scale; b.cy=b.hy+cy*scale;
  b.duration=.14+Math.hypot(dx,dy)/(b.speed*(.75+.6*rand()));
  b.u=0; b.moving=true;
}

function stepApiary(dt) {
  for (const b of apiaryBees) {
    const shelter=LT.day<.45+.003*b.radius || WX.rain>.06+.003*b.radius;
    if (shelter && b.goal!=='home') beeTrip(b,true);
    if (!b.moving) {
      if (shelter || (b.wait-=dt)>0) continue;
      beeTrip(b,b.goal!=='home' && b.hops<=0);
    }
    b.wing+=dt*(64+b.speed);
    b.u=Math.min(1,b.u+dt/b.duration);
    const u=smst(b.u), v=1-u;
    b.x=v*v*b.x0+2*v*u*b.cx+u*u*b.tx;
    b.y=v*v*b.y0+2*v*u*b.cy+u*u*b.ty;
    if (b.u===1) {
      b.moving=false;
      b.wait=b.goal==='home' ? .6+3*beeRandom() :
        b.goal==='flower' ? .5+1.6*beeRandom() : .05+.38*beeRandom();
    }
  }
}

function drawApiaryBees() {
  const place=PLACES.borovoe.W;
  if (!place) return;
  for (const b of apiaryBees) {
    if (!b.moving && b.goal==='home') continue;
    const px=Math.round(place.ox+b.x), py=Math.round(place.oy+b.y);
    if (px<CAM.x-2 || px>CAM.x+W || py<CAM.y || py>CAM.y+H+1) continue;
    ctx.fillStyle='#553319'; ctx.fillRect(px,py,2,1);
    ctx.fillStyle='#ffd05a'; ctx.fillRect(px+(b.tx<b.x0?1:0),py,1,1);
    if ((b.moving || b.goal==='air') && Math.sin(b.wing)>0) {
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

// One small voice bank for the whole yard, plus a single close pass.
let beeAudio=null, beeTick=0;
function createBeeAudio(A) {
  const bus=A.createGain(), sources=[];
  bus.connect(SND.master);
  const harmonics=[0,1,.62,.38,.28,.16,.13,.09,.04];
  const wave=A.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics));
  function layer(pitches) {
    const gain=A.createGain(), pan=A.createStereoPanner ? A.createStereoPanner() : null;
    gain.gain.value=0;
    if (pan) { gain.connect(pan); pan.connect(bus) } else gain.connect(bus);
    let voice;
    for (const hz of pitches) {
      voice=A.createOscillator(); voice.setPeriodicWave(wave);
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
  return {bus,sources,hive:layer([183,196,209,221,233]),pass:layer([250]),idle:0};
}

function updateApiaryAudio(dt) {
  const w=PLACES.borovoe.W, A=SND.ctx;
  const live=w && SND.on && A && SND.ready && !paused && !document.hidden;
  if (!live && !beeAudio) return;
  beeTick+=dt;
  if (beeTick<.05 && live) return;
  const step=beeTick; beeTick=0;
  let volume=0, side=0, nearest=32, fly=null;
  if (live) {
    const x=R.x-w.ox, y=R.y-w.oy-5;
    for (const h of apiaryHives) {
      const dx=h.x-x, d=Math.hypot(dx,h.y-5-y);
      const weight=smst(1-d/125)**2;
      volume+=weight; side+=weight*clamp(dx/60,-.85,.85);
    }
    for (const b of apiaryBees) {
      if (!b.moving && b.goal!=='air') continue;
      const d=Math.hypot(b.x-x,b.y-y);
      if (d<nearest) { nearest=d; fly=b }
    }
  }
  const activity=smst((LT.day-.44)/.28)*smst(1-WX.rain/.32);
  const hum=.017*(1-Math.exp(-volume)) * activity;
  const pass=.044*smst(1-nearest/32);
  if (!beeAudio && !(hum+pass)) return;
  const m=beeAudio ||= createBeeAudio(A), now=A.currentTime;
  m.hive.gain.setTargetAtTime(hum,now,live ? .23 : .04);
  m.pass.gain.setTargetAtTime(pass,now,.065);
  if (volume) m.hive.pan?.setTargetAtTime(side/volume,now,.17);
  if (fly) {
    m.pass.pan?.setTargetAtTime(clamp((w.ox+fly.x-R.x)/20,-.9,.9),now,.08);
    m.pass.pitch.setTargetAtTime(209+fly.speed+27*Math.sin(Math.PI*fly.u),now,.09);
  }
  m.idle=hum+pass ? 0 : m.idle+step;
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
