const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'../engine/trail_audio.js'),'utf8');
const frames=[];
const R={foot:true,stepN:0,gk:'walk'};
const SND={T:{},knock:{},grains:{leaves:[],gravel:[]},
  buf:{leaves:{duration:8},gravel:{duration:12},water:{duration:15}}};
function shot(b,offset,duration,gain,params){
  assert.ok(b&&offset>=0&&duration>0&&gain>0&&params.rate>0);
  frames.push(b);
}
const trees=[];
const {motion,material,canopy}=new Function('R','SND','shot','trees',`
  const CROWN_R={spruce:16},objsIn=()=>trees;
  const SURF={gravel:{snd:'gravel'},glade:{snd:'grass'}},WET=.2;
  const WSPL=[6.7],rp=()=>0,cents=()=>1;
  ${src}
  return {motion:trailMotion,material:trailMaterial,canopy:trailCanopy};
`)(R,SND,shot,trees);
trees.push({t:'bush',x:0,y:0},{t:'spruce',x:0,y:0,gone:true});
assert.equal(canopy(0,0),0);
trees.push({t:'spruce',x:0,y:0});
assert.ok(canopy(0,0)>canopy(80,0)&&canopy(80,0)>0);
assert.equal(canopy(115,0),0);
for(let i=1;i<=10;i++)trees.push({t:'spruce',x:i*3,y:i});
assert.equal(canopy(0,0),1);
for(const [surface,id,open,expected] of [
  ['glade',null,true,'grass'],['forest','meadow',true,'grass'],
  ['forest','oak',false,'leaf'],['forest','bor',false,'needle'],
  ['forest','scree',false,'stone'],['bog',null,false,'mud'],
  ['bridge',null,false,'timber'],['pond',null,false,'water'],
  ['gravel',null,false,'stone'],['beach',null,false,'sand']
])assert.equal(material(surface,{id,open},false),expected);
assert.equal(material('road',null,true),'water');
assert.equal(material('bridge',null,true),'timber');
motion(1/60,0,'grass');
assert.equal(frames.length,0,'no phantom footstep on startup');
R.stepN++;motion(1/60,0,'grass');motion(1/60,0,'grass');
assert.deepEqual(frames,[SND.knock,SND.buf.leaves]);
R.foot=false;
for(const hz of [30,60,120]){
  frames.length=0;
  motion(.1,0,'timber');
  assert.equal(frames.length,0);
  for(let i=0;i<2*hz;i++)motion(1/hz,1,'timber');
  assert.ok(Math.abs(frames.length-12)<=1);
  assert.ok(frames.every(b=>b===SND.knock));
}
frames.length=0;
for(const k of ['needle','grass','leaf']){
  for(let i=0;i<120;i++)motion(1/60,1,k);
}
assert.ok(frames.length&&frames.every(b=>b===SND.buf.leaves));
console.log('Nine materials, stationary silence, step and plank cadence OK');

const soundField = new Function(`
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const smst=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const DAMR={culverts:[{x:0,y:0,tx:1,ty:0,nx:0,ny:-1,k:3}]}, DAMK={st:34}, CULV_OFF={3:[-10,0,10]};
  const VIS=[{x:0,y:0,sp:{drip:[[-23,-23,21,-23,26]]}}];
  ${src}
  return {culvertSound,roofSound};
`)();
const pipeAt=x=>soundField.culvertSound(x,34);
assert.ok(pipeAt(0).low>pipeAt(120).low && pipeAt(120).low>pipeAt(220).low);
assert.ok(pipeAt(-45).pan>0 && pipeAt(45).pan<0);
assert.equal(pipeAt(180).high,0);
assert.equal(pipeAt(365).low,0);
assert.equal(soundField.roofSound(15,3).level,1);
assert.ok(soundField.roofSound(50,3).pan<0);
assert.equal(soundField.roofSound(150,0).level,0);

// A freewheel click depends on distance, with no trailing ticks after drive.
const testHub=new Function('R','SND','shot',`
  const TAU=Math.PI*2,cents=()=>1;
  ${src}
  return freehub;
`)(R,SND,shot);
SND.pawl={};
for(const hz of [30,60,120]){
  frames.length=0;
  Object.assign(R,{foot:false,coast:true,v:50,braking:false,travel:50/hz,clickDistance:0});
  for(let i=0;i<hz;i++)testHub('stone');
  const ticks=Math.floor(50*12/(6.5*Math.PI*2));
  assert.equal(frames.length,ticks);
  R.coast=false;testHub('stone');
  assert.equal(frames.length,ticks);
  assert.equal(R.clickDistance,0);
}
