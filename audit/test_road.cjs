// Fixed straight road. Run the same braking manoeuvre on its centre, ruts,
// verge and timber bridge. Travel is measured at the tyre, in world px.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync(path.join(__dirname,'..','engine',name+'.js'),'utf8');
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smst=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)};
const create=new Function(source('physics')+';return createPhysics')();
const {ride}=create({objectsIn:()=>[],bucketSize:64,terrainHit:()=>false,clamp,wrapA:a=>a,wheelbase:14});
function section(id){
  const road=new Function('clamp','smst','id',`
    const deckLift=()=>0,SEED=101,standAt=()=>({id}),layerAt=x=>({L:{w:10},d:x-10});
    ${source('road')}
    return roadContact;
  `)(clamp,smst,id);
  return (u=0,wet=0,mat='road')=>road(u*10,0,mat,wet);
}
const clay=section('meadow'),flat={a:0,dx:0,dy:0,k:1};
const lane=clay(.48),mid=clay(),verge=clay(.98),wet=clay(.98,1);
assert.ok(lane.speed>mid.speed&&mid.speed>verge.speed&&verge.speed>wet.speed);
assert.ok(lane.drag<mid.drag&&mid.drag<wet.drag);
assert.equal(section('bor')().tone,'needle');
assert.equal(section('scree')().tone,'stone');
assert.equal(wet.tone,'mud');
function stop(road,hz,brake=true){
  const r={road,v:50,x:0,y:0,psi:0,steer:0,autoRev:0};
  for(let i=0;r.v>0&&i<hz*15;i++)ride(r,1/hz,null,brake,false,56,flat,0);
  assert.equal(r.v,0);return -r.y/10;
}
const boards=clay(0,0,'bridge'),slick=clay(0,1,'bridge');
for(const hz of [30,60,120]){
  assert.ok(stop(wet,hz)>stop(verge,hz));
  assert.ok(stop(slick,hz)>stop(boards,hz)*1.8);
  assert.ok(stop(lane,hz,false)>stop(wet,hz,false));
  assert.ok(Math.abs(stop(boards,hz)-50**2/1600)<.1);
}
console.log('18 km/h stopping distance (m), dry/wet timber and dry/wet clay:',
  [boards,slick,verge,wet].map(m=>stop(m,60).toFixed(2)));

// Reverse on the same hill and settle on flat ground. Extra poses are
// requested asynchronously. Here the worker records only the pose data.
const poses=[];
const rider={yi:0,li:0,f:0,crank:.2,pedalling:true,coast:false};
const grade={f:0};
const pose=new Function('R','SLOPE','smst','poses',`
  const SPND=new Set(),rJob=()=>({}),TAU=Math.PI*2,t=.6;
  const RWORK=[{busy:0,postMessage(j){poses.push(j);this.busy--}}];
  ${source('road')}
  return roadPose;
`)(rider,grade,smst,poses);
function settle(f){
  grade.f=f;
  for(let i=0;i<60;i++)pose(1/60,.72);
  return rider.effort;
}
assert.ok(settle(.032)>.24);
assert.ok(settle(.085)>.95);
assert.ok(settle(-.085)<.01);
assert.ok(poses.some(j=>j.effort===1));
rider.pedalling=false;rider.coast=true;
const pedal=rider.crank;
assert.ok(settle(-.085)<-.98);
assert.equal(rider.crank,pedal);
assert.ok(new Set(poses.filter(j=>j.effort===-1).map(j=>j.roll)).size>=6);
rider.pedalling=true;rider.coast=false;
assert.ok(Math.abs(settle(0))<.01);
