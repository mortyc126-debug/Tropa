// Surface, tyre resonance, cutoff, rolling level, contacts per 30 px.
// The last value controls isolated sounds by distance, not time at rest.
const trailMaterials={
  dirt:    [320, 900,.030, 6],
  stone:   [480,1550,.046,14],
  sand:    [365, 770,.021, 5],
  leaf:    [270,1160,.021, 4],
  needle:  [245, 870,.018, 3],
  grass:   [215, 690,.015, 2],
  timber:  [175, 620,.037, 6],
  mud:     [135, 500,.016, 2],
  water:   [150, 490,.009, 2]
};

function trailMaterial(surface,stand,puddle){
  if(surface==='bridge')return 'timber';
  if(puddle||['river','lake','brook','pond'].includes(surface))return 'water';
  if(surface==='bog')return 'mud';
  if(surface==='beach')return 'sand';
  if(surface==='forest'){
    if(stand.id==='scree')return 'stone';
    if(stand.open)return 'grass';
    return ['spruce','bor','ridge','heath'].includes(stand.id)?'needle':'leaf';
  }
  const base=SURF[surface]?.snd;
  return base==='gravel'?'stone':base==='grass'?'grass':'dirt';
}

// Sample the surroundings as well as the road. Crossfade at edges instead
// of switching every time a wheel crosses a 12 px patch of vegetation.
function trailCanopy(x,y){
  // The regional stand alone cannot tell an open yard from the surrounding
  // wood. Use trunks already loaded around the listener, with a soft edge.
  let shade=0;
  for(const o of objsIn(x-115,y-115,x+115,y+115)){
    const radius=CROWN_R[o.t];
    if(!radius||o.gone)continue;
    const dx=o.x-x,dy=o.y-y,w=1-(dx*dx+dy*dy)/(115*115);
    if(w>0)shade+=w*Math.min(1.35,radius*(o.sz||1)/16);
  }
  return Math.min(1,shade/9);
}

// Prepare short effects once. Select real noisy stretches for the small
// grains, excluding both silence and hard transients at the cut.
function makeTrailContacts(A){
  const sr=A.sampleRate;
  SND.grains={};
  for(const name of ['leaves','gravel']){
    const b=SND.buf[name],data=b.getChannelData(0),step=Math.round(sr*.032);
    const cuts=[];
    for(let i=0;i+step*5<data.length;i+=step){
      let sum=0;
      for(let j=0;j<step*2;j+=4)sum+=data[i+j]**2;
      const rms=Math.sqrt(2*sum/step);
      if(rms>.043&&rms<.135)cuts.push(i/sr);
    }
    SND.grains[name]=cuts;
  }
  // Body flex, a second short rattle and a muted edge over the board joint.
  const n=Math.floor(.12*sr),knock=A.createBuffer(1,n,sr),out=knock.getChannelData(0);
  let dull=0;
  for(let i=0;i<n;i++){
    const t=i/sr,noise=Math.random()*2-1;
    dull+=.105*(noise-dull);
    out[i]=(.58*Math.sin(662*t)+.21*Math.sin(1450*t)+dull*1.6)*Math.exp(-t*53)
      +noise*(.45*Math.exp(-t*370)+.15*Math.exp(-Math.abs(t-.017)*480));
  }
  SND.knock=knock;
  const pawl=A.createBuffer(1,Math.floor(sr*.026),sr),click=pawl.getChannelData(0);
  for(let i=0;i<click.length;i++){
    const u=i/sr;
    click[i]=(.38*Math.sin(11530*u)+.28*Math.sin(19350*u)+.32*(2*Math.random()-1))
      *(Math.exp(-u*238)+.25*Math.exp(-Math.abs(u-.003)*670));
  }
  SND.pawl=pawl;
}

function trailContact(kind,foot,strength,pan){
  const B=SND.buf;
  const level=strength*(.82+.3*Math.random());
  if(kind==='timber'){
    shot(SND.knock,0,.115,level*(foot ? .096:.045),{
      rate:(foot ? .84:1.04)*cents(135),pan,lp:3400,fade:.002,wet:.09});
    return;
  }
  if(kind==='water'){
    const off=WSPL[Math.floor(Math.random()*WSPL.length)];
    shot(B.water,off,foot ? .2:.135,level*(foot ? .092:.071),{
      rate:cents(225)*1.12,pan,fade:.014});
    return;
  }
  if(kind==='mud'){
    // A soft push into mud, then a smaller suction sound as the sole lifts.
    const off=WSPL[Math.floor(Math.random()*WSPL.length)];
    shot(B.water,off,.108,level*(foot ? .075:.043),{rate:cents(155)*.7,pan,lp:1240,fade:.017});
    shot(B.water,off+.11,.075,level*.046,{at:foot ? .135:.081,rate:cents(170),pan,lp:1950,fade:.012});
    return;
  }
  const grass=kind==='grass',needle=kind==='needle',leaf=kind==='leaf';
  const soft=grass||needle||leaf;
  const b=soft?B.leaves:B.gravel;
  const stone=kind==='stone',sand=kind==='sand';
  const rate=(grass?1.18:needle ? .82:leaf?1:stone?1.1:sand ? .84:.68)*cents(195);
  const dur=(foot ? .097:.054)*(.8+Math.random()*.55);
  const volume=stone ? .078:leaf ? .083:needle ? .066:grass ? .054:sand ? .053:.052;
  // Damp needles and wet leaves have little high-frequency crackle.
  const lp=(stone?6000:leaf?5200:needle?2600:grass?2400:sand?1600:1250)*(1-.45*WET);
  const cuts=soft?SND.grains.leaves:SND.grains.gravel;
  const offset=cuts.length?cuts[Math.floor(Math.random()*cuts.length)]:Math.random()*(b.duration-dur-.025);
  shot(b,offset,dur,level*volume*(1-.46*WET),{
    rate,pan,lp,fade:.008,to:foot?null:SND.crunchIn});
}

function trailMotion(dt,sp,kind){
  const T=SND.T;
  if(R.foot){
    T.distance=0;
    if(T.stepN!==undefined&&T.stepN!==R.stepN){
      const pan=(R.stepN%2?1:-1)*.095,force=R.gk==='run'?1.32:1;
      // The low sole impact gives the step weight even in soft grass.
      if(kind!=='water'&&kind!=='timber')
        shot(SND.knock,0,.09,.038*force,{pan,rate:.66*cents(85),lp:235,fade:.006});
      trailContact(kind,true,force,pan);
    }
    T.stepN=R.stepN;
    T.lastSurface=null;
    return;
  }
  T.stepN=R.stepN;
  if(sp<.035){T.distance=0;T.lastSurface=null;return}
  if(T.lastSurface!==kind){
    T.lastSurface=kind;
    T.distance=0;
  }
  T.distance-=sp*30*dt;
  if(T.distance>0)return;
  // Planks have a five-pixel pitch. Loose surfaces are irregular.
  const gap=30/trailMaterials[kind][3];
  T.distance+=gap*(kind==='timber'?1:.55+Math.random()*.95);
  trailContact(kind,false,Math.min(1,Math.sqrt(sp)),rp(.16));
}

// In the concrete tubes the low resonance carries farther than the spray.
// Locate the outlets with the same normal and offsets as drawCulvertFlow.
function culvertSound(x,y){
  let power=0,side=0,spray=0;
  for(const c of DAMR.culverts){
    if(Math.abs(x-c.x)>400||Math.abs(y-c.y)>400)continue;
    for(const offset of CULV_OFF[c.k]){
      const dx=c.x+c.tx*offset-c.nx*DAMK.st-x;
      const dy=c.y+c.ty*offset-c.ny*DAMK.st-y;
      const d=Math.hypot(dx,dy),weight=smst(1-d/350)**2;
      power+=weight;
      side+=weight*clamp(dx/75,-.85,.85);
      spray+=smst(1-d/145)**2;
    }
  }
  return {low:1-Math.exp(-power),high:1-Math.exp(-spray),pan:side/(power||1)};
}

function roofSound(x,y){
  let nearest=100,pan=0;
  for(const o of VIS){
    if(!o.sp?.drip||o.gone)continue;
    for(const [x0,y0,x1,y1,h] of o.sp.drip){
      // Project each eave back down to the ground near the listener.
      const ax=o.x+x0-x,ay=o.y+y0+h-y,dx=x1-x0,dy=y1-y0;
      const u=clamp(-(ax*dx+ay*dy)/(dx*dx+dy*dy||1),0,1);
      const d=Math.hypot(ax+u*dx,ay+u*dy);
      if(d<nearest){nearest=d;pan=clamp((ax+u*dx)/42,-.8,.8)}
    }
  }
  return {level:smst(1-nearest/100)**2,pan};
}

function localWeatherSound(lvl,set,rain,trees,now){
  const c=culvertSound(R.x,R.y);
  const roof=rain>.005?roofSound(R.x,R.y):{level:0,pan:0};
  const patter=roof.level*Math.sqrt(rain);
  function stereo(layer,level,pan){
    lvl(layer,level,.32);
    if(!layer.on)return;
    for(let i=0;i<2;i++)set(layer.parts[i].gain,Math.sqrt(.5*(1+(i?pan:-pan))),.22);
  }
  stereo(SND.pipe,.34*c.low*(1+.07*Math.sin(now*1.8)),c.pan);
  stereo(SND.outflow,.48*c.high,c.pan);
  stereo(SND.roof,.46*patter,roof.pan);
  if(patter>.02&&Math.random()<patter*.86)
    shot(SND.knock,0,.065,(.018+.046*Math.random())*patter,
      {rate:1.75*cents(360),pan:roof.pan+rp(.15),hp:380,at:Math.random()*.09,fade:.002});
  if(trees*rain>.01&&Math.random()<trees*rain*.64&&SND.hits?.length)
    shot(SND.buf.rain_leaves,SND.hits[Math.floor(Math.random()*SND.hits.length)],.1,
      .16*trees*Math.sqrt(rain),{rate:cents(240),pan:rp(.9),lp:3900,fade:.004});
}

// Twelve teeth per wheel revolution. Count distance so slowing down also
// changes the timing. A little runout makes every twelfth click stronger.
function freehub(material){
  if(!SND.pawl||R.foot||!R.coast){R.clickDistance=0;return}
  const spacing=6.5*TAU/12;
  R.clickDistance=(R.clickDistance||0)+R.travel;
  while(R.clickDistance>=spacing){
    R.clickDistance-=spacing;
    R.tooth=((R.tooth||0)+1)%12;
    const speed=Math.min(1,R.v/40);
    shot(SND.pawl,0,.024,(R.tooth?.043:.064)*(.32+.68*speed),
      {rate:cents(60),lp:3050+1200*speed,pan:-.06,fade:.00045});
    if(R.braking&&R.v>10&&!(R.tooth%3)){
      const wood=material==='timber',soft=material==='mud';
      if(SX.buf.white)shot(SX.buf.white,0,.09,(wood?.043:soft?.034:.02)*speed,
        {lp:wood?2020:soft?540:1210,hp:wood?1150:120,fade:.02});
    }
  }
}
