// Exercise the actual motion code without rendering the forest.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=['fur','squirrels'].map(name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n');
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
 // The front kit must clear the lip as the adult comes out.
 d.delay=3.25;
 until(()=>d.kits.every(k=>k.lift>.9),3.2);
 until(()=>d.state==='descend'&&d.elapsed>.16,2);
 assert(d.kits.every(k=>k.lift===0));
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

// Exercise the first peek (before a kit has ever turned), both profiles,
// clipping behind the rim and full retreat.
{
 const kits=[{lift:0,blink:2},{lift:0,blink:3}],pixels=[];
 const ctx={save(){},restore(){},translate(){},fillRect(x,y,w,h){
  for(let i=0;i<w;i++)pixels.push([x+i,y]);
 }};
 const read=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8');
 const {drawKits,oakCavity,kitFaces}=vm.runInNewContext(
  read('oak')+'\n'+read('fur')+'\n;({drawKits,oakCavity,kitFaces})',
  {PF:{},ctx,smst:x=>x*x*(3-2*x),den:{kits,oak:{x:13,y:49}}});
 // Keep the v10 kit sizes independent of the adult scale.
 for(const [index,face] of kitFaces.entries()){
  const width=index<2?3:2;
  assert(face.every(row=>row.length===width));
  assert(face.some(row=>row.includes('e'))&&face.some(row=>row.includes('c')));
 }
 for(const look of [undefined,true,false]){
  for(let i=0;i<=10;i++){
   for(const k of kits)Object.assign(k,{lift:i/10,look});
   pixels.length=0;drawKits();
   if(!i)assert.equal(pixels.length,0);
   if(i===10)assert(pixels.length>40);
   for(const [x,y] of pixels){
    const toe=y>=16&&y<=17&&[6,8].includes(x);
    assert(toe||'0123'.includes(oakCavity[y][x]),'fur outside opening');
   }
  }
 }
 console.log('Hollow and kits OK');
}
