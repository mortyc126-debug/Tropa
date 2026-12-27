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
