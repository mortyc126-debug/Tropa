// Test the physics module independently of game assets and the browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'engine', 'physics.js'), 'utf8');
const create = new Function(src + '\nreturn createPhysics;')();
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const flat = { a:0, k:1, dx:0, dy:0 };

function world(objectsIn, terrainHit = () => false) {
  return create({
    bucketSize:64, objectsIn, terrainHit, prepare() {}, clamp, wrapA, wheelbase:14,
    inSolid: ([l,t,r,b],x,y,d) => x>l-d && x<r+d && y>t-d && y<b+d,
    gateBlocks: o => !o.open
  });
}
const circle = {circle:[-2,0,2]}, wall = {solids:[[-4,-3,1,1]]};
const capsule = {caps:[[10,10,20,10,2],[30,-2,30,-2,1]]};
const gate = {p:'wgate',open:false};
const collisions = world(()=>[circle,wall,capsule]);
assert.equal(collisions.blocked(-2,0,1),circle,'preserve first hit');
assert.equal(collisions.blocked(0,0,0),wall,'strict circle boundary');
assert.equal(collisions.blocked(15,13,1),false);
assert.equal(collisions.blocked(15,12.99,1),capsule);
assert.equal(collisions.blocked(21,10,0),capsule);
assert.equal(collisions.blocked(30,-2,0),capsule,'zero-length capsule');
assert.equal(world(()=>[circle],()=>true).blocked(-2,0,1),true,'water priority');

let calls = 0;
const open = world(()=>{calls++;return [];});
assert.equal(open.bikeBlocked(-64,-64,0),false);
assert.equal(calls,1,'coincident bucket ranges share one lookup');
assert.equal(open.bikeBlocked(-64,-64,0),false);
assert.equal(calls,2,'a new movement starts fresh');
const crossing = world((x0,y0,x1,y1)=>Math.floor(y1/64)>=0?[gate]:[]);
assert.equal(crossing.bikeBlocked(-64,-32,0),gate,'rear tyre crosses bucket edge');
gate.open=true;
assert.equal(crossing.bikeBlocked(-64,-32,0),false);

const foot={x:0,y:0,v:10};
const slide=world(()=>[],(x,y)=>x>0);
slide.moveFoot(foot,1,2,2.4);
assert.deepEqual(foot,{x:0,y:2,v:8.5});
const rider = () => ({x:0,y:0,psi:0,v:0,steer:0,forceTurn:0,autoRev:0,blockT:0});
const r=rider();
open.ride(r,.05,[0,-1,1],false,false,40,flat,0);
assert.ok(r.y<0 && r.v>0);
open.ride(r,.05,null,true,false,40,flat,0);
assert.equal(r.v,0);
open.ride(r,.05,null,false,true,40,flat,0);
assert.ok(r.v<0 && r.walk);
const wedged=rider();
const obstacle={circle:[0,0,4]};
const trapped=world(()=>[obstacle]);
for(let i=0;i<10;i++) trapped.ride(wedged,.05,[0,-1,1],false,false,0,flat,0);
assert.equal(wedged.autoRev,0,'no automatic reverse without forward demand');
const blocked=world(()=>[],(x,y)=>y < -12 ? obstacle : false);
for(let i=0;i<10;i++) blocked.ride(wedged,.05,[0,-1,1],false,false,40,flat,0);
assert.ok(wedged.autoRev>0 && wedged.v<0 && wedged.y>0,'reverse after sustained obstruction');
blocked.ride(wedged,.05,null,true,false,40,flat,0);
assert.equal(wedged.autoRev,0,'brake cancels automatic reverse');
for (const hz of [30,60,120]) for (const speed of [0,-9,50]) {
  const bike={...rider(),v:speed,autoRev:.9};
  const slope={...flat,a:12,dx:1,dy:1};
  for(let i=0;i<hz;i++){
    const before=bike.v;
    open.ride(bike,1/hz,[1,0,1],true,true,50,slope,0);
    assert.ok(bike.v*before>=0 && Math.abs(bike.v)<=Math.abs(before));
  }
  assert.equal(bike.v,0);
  assert.equal(bike.walk,false);
  const stopped={...bike};
  for(let i=0;i<hz;i++)open.ride(bike,1/hz,[1,0,1],true,true,50,slope,0);
  assert.deepEqual(bike,stopped);
  open.ride(bike,1/hz,null,false,true,50,flat,0);
  assert.ok(bike.v<0);
}
const sliding=rider();
sliding.v=20;
const side=world(()=>[],(x,y)=>x>0 ? obstacle : false);
side.ride(sliding,.05,[0,-1,1],false,false,40,{...flat,dx:1},0);
assert.ok(sliding.x===0 && sliding.y<0 && sliding.v>0 && !sliding.blockT,'nonzero slides still move');
const corner=rider();
corner.v=20;
world(()=>[],(x,y)=>y < -12 ? obstacle : false)
  .ride(corner,.05,[0,-1,1],false,false,40,{...flat,dx:1},0);
assert.ok(corner.x>0 && corner.y===0 && corner.v>0 && !corner.blockT);
console.log('Physics: bucket reuse, first hit, gates, capsules, sliding and reverse OK');
