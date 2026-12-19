// Exercise the actual motion code without rendering the forest.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/../src/squirrels.js','utf8');
for(const fps of [25,60,120]){
 let seed=501;
 const math=Object.create(Math);
 math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const R={x:100,y:100},blocked=(x,y)=>Math.hypot(x+34,y-35)<9;
 const {step,d}=vm.runInNewContext(source+'\n;({step:stepSquirrels,d:den})',{
  Math:math,TAU:Math.PI*2,clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),
  smst:x=>x>=1?1:x<=0?0:x*x*(3-2*x),bRand:(a,b)=>a+(b-a)*math.random(),
  R,blocked,OBJS:[{x:0,y:0,p:'ancientOak',ready:true,leafPts:[]}],
  WX:{rain:0},LT:{day:1},leaves:Array(240),oakWind(){}
 });
 function tick(){
  const {x,y,z}=d;
  step(1/fps);
  assert(d.z>=0&&Number.isFinite(d.pitch));
  assert(Math.hypot(d.x-x,d.y-y,d.z-z)<90/fps,'position discontinuity');
  if(!d.z)assert(!blocked(d.x,d.y),'crossed obstacle');
 }
 function until(test,seconds){
  for(let i=0;i<fps*seconds;i++){tick();if(test())return}
  assert.fail('timeout in '+d.state);
 }
 for(const state of ['descend','jumpDown','turn','run','search','jumpUp','ascend']){
  until(()=>d.state===state&&d.elapsed>.07,45);
  R.x=0;R.y=22;tick();
  assert(d.kits.every(k=>!k.lift));
  until(()=>d.state==='home',15);
  R.x=R.y=100;
 }
 const before=d.delivered;
 until(()=>d.delivered>before,45);
 console.log(fps+' fps OK');
}
