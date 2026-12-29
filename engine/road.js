// The same cross section drives the painted ruts, tyre noise and resistance.
// A road is sampled in world coordinates, including when a tile is rebuilt.
const roadSoils={
  clay:   {tint:[134,90,62], fleck:[88,60,47], drag:.050, soak:.45, sound:'dirt'},
  gravel: {tint:[151,142,129],fleck:[194,183,161],drag:.075,soak:.13,sound:'stone'},
  needle: {tint:[159,122,78],fleck:[97,71,42],drag:.035,soak:.19,sound:'needle'},
  silt:   {tint:[112,96,66], fleck:[79,73,53],drag:.085,soak:.5,sound:'mud'},
  loam:   {tint:[136,102,72],fleck:[189,124,49],drag:.045,soak:.29,sound:'leaf'},
  sand:   {tint:[198,163,105],fleck:[224,195,137],drag:.1,soak:.08,sound:'sand'}
};
function standSoil(x,y){
  switch(standAt(x,y)?.id){
    case 'bank':case 'flood':return roadSoils.silt;
    case 'scree':case 'ridge':return roadSoils.gravel;
    case 'heath':case 'wind':return roadSoils.sand;
    case 'bor':case 'spruce':return roadSoils.needle;
    case 'oak':case 'mixed':case 'birch':case 'hazel':return roadSoils.loam;
    default:return roadSoils.clay;
  }
}
// Blend the soil under adjacent stands without painting a square grid on
// the road. Cache only the last cell, never a world-sized texture.
let soilPatch;
function mixSoil(a,b,k){
  if(a===b)return a;
  return {tint:cmix(a.tint,b.tint,k),fleck:k<.5?a.fleck:b.fleck,
    drag:a.drag+(b.drag-a.drag)*k,soak:a.soak+(b.soak-a.soak)*k,
    sound:k<.5?a.sound:b.sound};
}
function roadSoil(x,y){
  const pitch=36,i=Math.floor(x/pitch)*pitch,j=Math.floor(y/pitch)*pitch;
  if(!soilPatch||soilPatch.i!==i||soilPatch.j!==j||soilPatch.seed!==SEED){
    soilPatch={i,j,seed:SEED,a:standSoil(i,j),b:standSoil(i+pitch,j),
      c:standSoil(i,j+pitch),d:standSoil(i+pitch,j+pitch)};
  }
  const {a,b,c,d}=soilPatch;
  if(a===b&&b===c&&c===d)return a;
  const u=smst((x-i)/pitch),v=smst((y-j)/pitch);
  return mixSoil(mixSoil(a,b,u),mixSoil(c,d,u),v);
}
function wheelTrack(u){return smst(1-Math.abs(u-.48)/.225)}
function roadPaint(c,x,y,u){
  const soil=roadSoil(x,y),packed=wheelTrack(u),edge=smst((u-.66)/.32);
  const scatter=h2(x,y,SEED+1891),patch=vn(x*.053,y*.053,SEED+1892);
  if(scatter<(.013+.075*edge+.055*patch)*(1-.88*packed))return soil.fleck;
  const base=cmix(c,soil.tint,.19+.24*patch+.09*edge);
  return cmix(base,[73,58,43],edge*(.08+soil.soak*.46)+packed*.045);
}
function roadContact(x,y,mat,wet){
  const timber=mat==='bridge'||deckLift(x,y)>0;
  if(timber)return {speed:1-.09*wet,grip:1-.49*wet,drag:7,tone:'timber',rough:.15};
  if(mat!=='road'&&mat!=='path'&&mat!=='dirt'&&mat!=='rut'){
    const soft=mat==='beach'||mat==='bog'||mat==='forest';
    return {speed:1,grip:soft ? .85-.18*wet : 1-.14*wet,drag:soft?17:9,rough:.4};
  }
  const h=layerAt(x,y),w=h.w||h.L?.w||1;
  const u=clamp(1+h.d/w,0,1),lane=mat==='road'?wheelTrack(u):1-smst(u);
  const edge=smst((u-.66)/.32),soil=roadSoil(x,y);
  const loose=(1-lane)*(h.L?.grassy?1:.86),rough=.12+.43*loose+.31*edge+soil.drag*1.3;
  const water=wet*soil.soak*(.72+.35*edge+.19*loose);
  return {speed:1.04-soil.drag-.093*loose-.13*edge-.53*water,
    grip:1-.11*loose-.08*edge-.86*water,drag:6+rough*7+water*10,
    tone:water>.23?'mud':lane>.64&&soil.sound!=='stone'?'dirt':soil.sound==='mud'?'grass':soil.sound,rough};
}

// Only generate the extra poses actually seen on the road. Wheels have their
// own phase when the clutch is free. The cranks keep their last exact frame.
const rollingSprites=new Map();
function roadPose(dt,ds){
  R.roadPose=null;
  // A shallow sustained grade shifts the shoulders. Save standing on the
  // pedals for the steep traverses and lift in time with a downstroke.
  const grade=R.pedalling?SLOPE.f:0;
  const lean=smst((grade-.01)/.028);
  const rise=smst((grade-.04)/.044)*smst((Math.sin(t*1.65)+.2)*1.6);
  const effort=R.coast?-1:.43*lean+.57*rise;
  R.effort=(R.effort||0)+(effort-(R.effort||0))*Math.min(1,dt*6);
  R.spin=R.pedalling?-R.crank/2:((R.spin||0)-ds/6.5)%TAU;
  const pose=Math.round(R.effort*3);
  if(!pose&&!R.coast)return;
  const phase=R.pedalling?-1:((Math.round(R.spin*12/Math.PI)%12)+12)%12;
  const key=['roll',R.yi,R.li,R.f,pose,phase].join('|');
  if(!rollingSprites.has(key)&&!SPND.has(key)){
    const j=rJob(R.yi,R.li,R.f);
    j.effort=pose/3;j.roll=phase<0?null:phase*Math.PI/12;j.sk=key;
    if(RWORK.length){
      const worker=RWORK.reduce((a,b)=>a.busy<=b.busy?a:b);
      if(worker.busy<9){SPND.add(key);worker.busy++;worker.postMessage(j)}
    }else stStore(key,riderLocal(j.f,j.yaw,j.lean,j.steer,0,0,-1,0,0,j.hr,0,0,0,j.effort,j.roll).d);
  }
  R.roadPose=rollingSprites.get(key);
}
