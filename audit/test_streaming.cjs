// Exercise the real scheduler and cleanup routines with a deterministic clock and a tiny viewport.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'Осенняя тропа (2)', 'index.html'), 'utf8');
function section(first, last) {
  const i = src.indexOf(first);
  const j = src.indexOf(last, i);
  assert.ok(i >= 0 && j > i, first);
  return src.slice(i, j);
}

const engine = new Function(`
  const CAM = {x:-96, y:32}, CK=128, W=64, H=64;
  const ckey = (i,j) => (j+32768)*65536 + (i+32768);
  const CHUNKS=new Set(), CBAND=new Map(), performance={now:()=>0}, jobs=[];
  function bakeStep(i,j) {
    jobs.push([i,j]);
    CHUNKS.add(ckey(i,j));
    return true;
  }
  const SHSET=[[0,1],[9,.3]], SHCH=new Map(), SHM=140;
  const PC={sh:0,shMs:0}, objects=[], objsIn=()=>objects;
  const document={createElement:()=>({getContext:()=>({drawImage(){}})})};
  function objShadow() { return {dx:0,dy:0}; }
  const RG=256, REGIONS=new Map(), OBJS=[], BRUSH=new Set(), FLK=new Map();
  ${section('function createBuildQueue()', '// END engine/world.js')}
  const BQ=createBuildQueue(), INB=new Set(), PUDS=[];
  function bucketRemove() {}
  ${section('const SUNV=', 'const SUNB=')}
  ${section('function shadowSize(', '// ---- from the game: rim light')}
  ${section('const SHDIRTY = ', 'function objShadow(')}
  ${section('function tileEntry(', 'function buildSome(ms)')}
  ${section('function regionDrop(', 'function regionsAbout(')}
  return {warmGround,tileEntry,CHUNKS,CBAND,ckey,jobs,objects,shadowObjects,shadowDirty,
    shadowBuild,shadowWork,SHCH,SHQ,SHJOB,SHDIRTY,REGIONS,OBJS,FLK,BRUSH,INB,PUDS,regionDrop,
    get BQ(){return BQ}};
`)();
const {warmGround, tileEntry, CHUNKS, CBAND, ckey, jobs, objects, shadowObjects,
  shadowDirty, shadowBuild, shadowWork, SHCH, SHQ, SHJOB, SHDIRTY} = engine;

assert.equal(tileEntry(-128,0,1,0),Infinity,'do not prefetch behind the camera');
assert.equal(tileEntry(-128,0,-1,0),0);
assert.equal(tileEntry(96,0,0,-1),Infinity);
assert.equal(tileEntry(96,96,.6,.8),32/.6);
assert.equal(tileEntry(96,-120,.6,.8),Infinity,'exits the other axis first');

CBAND.set(ckey(-2,0),{});
warmGround(0,1,1,0);
assert.deepEqual(jobs.shift(),[-1,0],'visible wins');
for (const [vx,vy,i,j] of [[1,0,0,0],[-1,0,-2,0],[0,1,-1,1],[0,-1,-1,-1]]) {
  SHQ.clear();
  warmGround(0,1,vx,vy);
  assert.deepEqual(jobs.shift(),[i,j],'leading edge wins');
  const key = ckey(i,j)*16;
  assert.deepEqual([...SHQ],[key,key+9],'only active light directions');
  SHQ.clear();
  SHCH.set(key,{});
  SHCH.set(key+9,{});
  SHDIRTY.add(key);
  warmGround(0,0,vx,vy);
  assert.deepEqual([...SHQ],[key],'only dirty shadows for finished ground');
  SHCH.clear();
  SHDIRTY.clear();
}
SHQ.clear();
warmGround(0,0,Math.SQRT1_2,Math.SQRT1_2);
assert.equal(SHQ.size,6,'two edges and their shared corner');
assert.ok(SHQ.has(ckey(0,1)*16));
SHQ.clear();

// A fractional anchor projects onto both sides of the boundary. Its neighbour stays clean.
const tree={ready:true, x:129.4, y:32, mw:5, mh:10, ax:1.5, ay:8};
objects.push(tree,{...tree,noShadow:true},{...tree,ready:false});
assert.deepEqual(shadowObjects(0,0,0),[tree]);
assert.deepEqual(shadowObjects(128,0,0),[tree]);
assert.deepEqual(shadowObjects(256,0,0),[]);
const k=ckey(0,0)*16, other=ckey(2,0)*16;
for (const key of [k,other]) {
  SHCH.set(key,{});
  SHQ.add(key);
  SHJOB.set(key,{});
}
shadowDirty(tree);
assert.deepEqual([...SHDIRTY],[k]);
assert.deepEqual([...SHJOB.keys()],[other]);
assert.ok(SHQ.has(k),'restart interrupted work with a fresh object list');
shadowBuild(other);
assert.ok(!SHQ.has(other) && !SHJOB.has(other),'foreground replacement releases the pending canvas');
shadowWork(1);
assert.ok(!SHDIRTY.size && !SHJOB.size && !SHQ.size);

// Dropping a negative-coordinate region must not discard a neighbouring region's work.
const departing={waiting:true,E:{users:[]}}, staying={};
departing.E.users.push(departing,staying);
engine.REGIONS.set(1,{i:-1,j:0,list:[departing],pl:[]});
engine.OBJS.push(departing,staying);
engine.BQ.add(departing);
engine.BQ.add(staying);
engine.INB.add(departing);
engine.PUDS.push(departing,staying);
engine.REGIONS.get(1).pl.push(departing);
engine.BRUSH.add(departing);
const dropped=ckey(-1,1), kept=ckey(0,1);
for (const key of [dropped,kept]) {
  CHUNKS.add(key);
  CBAND.set(key,{});
  engine.FLK.set(key*2+1,{});
  SHQ.add(key*16+9);
  SHCH.set(key*16+9,{});
  SHJOB.set(key*16+9,{});
  SHDIRTY.add(key*16+9);
}
engine.regionDrop(1);
assert.ok(!engine.REGIONS.size && !engine.BRUSH.size && !engine.INB.size);
assert.equal(engine.BQ.length,1);
engine.BQ.prepare(0,0,100);
assert.equal(engine.BQ.step(()=>true),staying);
for (const list of [departing.E.users,engine.OBJS,engine.PUDS]) assert.deepEqual(list,[staying]);
for (const store of [CHUNKS,CBAND]) assert.ok(!store.has(dropped) && store.has(kept));
for (const store of [SHCH,SHJOB,SHDIRTY,SHQ])
  assert.ok(!store.has(dropped*16+9) && store.has(kept*16+9));
assert.ok(!engine.FLK.has(dropped*2+1) && engine.FLK.has(kept*2+1));
// Two interrupted bakes must keep separate slopes, including the denser relief grid.
const ground = new Function(`
  const CK=128, LAYERS=[{relief:true,bb:[5,5,50,50]}], PC={chunk:0};
  const terrH=(x,y)=>Math.sin(x*.03)+Math.cos(y*.11);
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const siteSurface=([r,g,b],x,y)=>[r+(x&3),g+(y&7),b];
  const layerAt=()=>({L:null}), smst=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)};
  const groundColor=(x,y)=>[128+x%43,140+y%51,194];
  const ckey=(x,y)=>x+','+y, tiles=new Map();
  class ImageData { constructor(w,h) {this.data=new Uint8ClampedArray(w*h*4)} }
  ${section('function terrGrid(', '// the slope under the rider')}
  ${section('const CBAND = ', 'function bakeChunk0(')}
  function bakeChunk0(i,j,img) { tiles.set(ckey(i,j),img.data); }
  function full(i,j) {
    const img=new ImageData(CK,CK);
    bakeRows(img,terrGrid(i,j),0,CK);
    return img.data;
  }
  return {bakeStep,full,CBAND,tiles};
`)();
for (let n=0; n<16; n++) {
  for (const i of [-2,0]) assert.equal(ground.bakeStep(i,0),n===15);
  if (!n) assert.deepEqual([...ground.CBAND.values()].map(b=>b.grid.st),[4,2]);
}
assert.equal(ground.CBAND.size,0);
for (const i of [-2,0]) assert.deepEqual(ground.tiles.get(i+',0'),ground.full(i,0));
console.log('Directional streaming, shadow invalidation, interleaved bakes and region cleanup OK');
