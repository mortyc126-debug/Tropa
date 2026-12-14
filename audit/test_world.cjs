const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const src = fs.readFileSync(path.join(__dirname, '..', 'engine', 'world.js'), 'utf8');
const {createRegionStream,createBuildQueue,expireTree} = new Function(src+
  '\nreturn {createRegionStream,createBuildQueue,expireTree}')();

const regions=new Map(), key=(x,y)=>x+','+y, history=[];
const stream=createRegionStream({size:256,radius:2,retention:4,regions,key,
  load(i,j) { history.push(key(i,j)); regions.set(key(i,j),{i,j}); },
  release(id) { regions.delete(id); }
});
stream.update(-1,-1,0,true);
assert.equal(regions.size,25);
assert.deepEqual(history.slice(0,5),['-1,-1','-1,-2','-2,-1','0,-1','-1,0']);
assert.equal(stream.update(-1,-1,.1),false);
assert.equal(stream.update(0,0,.2),true);
assert.equal(regions.size,26);
assert.equal(stream.update(0,0,.24),false);
assert.equal(regions.size,26);
for (let t=1;t<=8;t++) {
  const count=history.length;
  stream.update(0,0,t);
  assert.equal(history.length-count,1);
}
assert.equal(regions.size,34);
assert.equal(stream.update(0,0,9),false);
stream.update(4096,0,10);
assert.equal(regions.size,1);
stream.update(-1,-1,10,true);
assert.equal(regions.size,25);

// The five new cells along a straight edge must arrive before the test
// route stops 48 pixels beyond the boundary at 60 pixels/second.
for (const fps of [20,30,60,120]) {
  const tiles = new Map(), order = [];
  const edge = createRegionStream({size:256,radius:2,retention:4,regions:tiles,key,
    load(i,j) { tiles.set(key(i,j),{i,j}); order.push([i,j]); },
    release(id) { tiles.delete(id); }
  });
  edge.update(769,0,0,true);
  order.length = 0;
  for (let frame=0;frame<=fps*.8;frame++) {
    const before = order.length;
    edge.update(767-frame*60/fps,0,frame/fps);
    assert.ok(order.length-before<=1);
  }
  assert.deepEqual(order,[[0,0],[0,-1],[0,1],[0,-2],[0,2]]);
  assert.equal(edge.update(719,0,2),false);
}

const queue=createBuildQueue(), first={x:1,y:0}, second={x:-1,y:0}, far={x:40,y:20};
queue.add(far); queue.add(first); queue.add(second); queue.add(first);
queue.add({ready:true}); queue.add({waiting:true});
queue.prepare(0,0,0);
assert.equal(queue.length,3);
assert.equal(queue.step(()=>false),first,'partial build keeps priority');
queue.prepare(40,20,1501);
assert.equal(queue.step(()=>true),far);
queue.prepare(0,0,3200);
assert.equal(queue.step(()=>true),first,'equal distances respect insertion order');
queue.remove(second);
assert.equal(queue.length,0);
queue.add(far); queue.prepare(0,0,3201);
const added={x:1,y:0};
queue.add(added); queue.prepare(0,0,3202);
assert.equal(queue.step(()=>true),added);
far.ready=true;
queue.step(()=>assert.fail('an externally completed object must not be built twice'));
assert.equal(queue.length,0);

let closed = 0;
const user={fcv:[{tile:{close(){closed++;}}},{tile:{}}]}, entry={key:'birch',users:[user],used:4,fcv:user.fcv,T:{},frm:[2]};
const library=new Map([[entry.key,entry]]), stats={dropped:0};
expireTree(library,entry,29,stats);
assert.ok(entry.fcv);
assert.equal(closed,0);
expireTree(library,entry,30,stats);
assert.ok(!entry.fcv && !entry.T && !entry.frm && !user.fcv);
assert.equal(stats.dropped,1);
assert.equal(closed,1);
assert.equal(library.size,1,'active rest sprite must survive');
entry.users.length=0;
for(const flag of ['asked','fasked']) {
  entry[flag]=true;
  expireTree(library,entry,31,stats);
  assert.equal(library.size,1,'wait for workers');
  entry[flag]=false;
}
expireTree(library,entry,32,stats);
assert.equal(library.size,0);
console.log('Region priority, build queue, worker ownership and tree expiry OK');

// Compare the loaded set and creation order with the previous distance sort after
// rapid turns, stops, jumps across the origin, and forced refreshes.
const old = new Map(), current = new Map(), expected = [], actual = [];
const replay = createRegionStream({size:256,radius:2,retention:4,regions:current,key,
  load(i,j) { current.set(key(i,j),{i,j}); actual.push(key(i,j)); },
  release(id) { current.delete(id); }
});
for (let t=0;t<240;t++) {
  const x = Math.floor(Math.sin(t*.07)*1200), y = Math.floor(Math.cos(t*.17)*800);
  const a = Math.floor(x/256), b = Math.floor(y/256), force=t%71===0;
  const want=[];
  for (let j=b-2;j<=b+2;j++) for(let i=a-2;i<=a+2;i++)
    if(!old.has(key(i,j))) want.push([Math.hypot(i-a,j-b),i,j]);
  want.sort((u,v)=>u[0]-v[0]);
  for(const [,i,j] of want.slice(0,force?99:1)) {
    old.set(key(i,j),{i,j});
    expected.push(key(i,j));
  }
  for(const [id,r] of old) if(Math.abs(r.i-a)>4 || Math.abs(r.j-b)>4) old.delete(id);
  replay.update(x,y,t,force);
  assert.deepEqual([...current.keys()],[...old.keys()]);
}
assert.deepEqual(actual,expected);

const game=fs.readFileSync(path.join(__dirname,'..','Осенняя тропа (2)','index.html'),'utf8');
const pf=game.slice(game.indexOf('const PF_CACHE ='),game.indexOf('const PF_SOLIDS ='));
const {pfBuild,PF_CACHE}=new Function('PF',pf+'\nreturn {pfBuild,PF_CACHE}')({
  bike:params=>({rot:params.rot})
});
assert.ok(PF_CACHE instanceof WeakMap);
const bike={p:'bike',id:'bike-own-1',params:{rot:1}};
assert.equal(pfBuild(bike),pfBuild(bike));
assert.equal(pfBuild({...bike,params:{rot:2}}).rot,2,'a regenerated prefab owns its own data');
console.log('240 region transitions and prefab cache ownership OK');

// Initial road phases are computed before the game starts. They must use the
// saved seed even when the previous page load consumed different random values.
const seedStart=game.indexOf('let SEED;'), seedEnd=game.indexOf('const rngFor=',seedStart);
assert.ok(seedStart>0 && seedEnd>seedStart && seedEnd<game.indexOf('const GWW ='));
const loadSeed=new Function('localStorage','GAMEMODE','Math',
  game.slice(seedStart,seedEnd)+'\nreturn SEED;');
const values=new Map();
const storage={
  getItem:key=>values.get(key),
  setItem:(key,value)=>values.set(key,String(value))
};
assert.equal(loadSeed(storage,true,{random:()=>.123}),123000000);
assert.equal(loadSeed(storage,true,{random:()=>.456}),123000000);
values.set('trail.seed','0');
assert.equal(loadSeed(storage,true,{random:()=>.789}),0);
assert.equal(loadSeed(storage,false,Math),1234567);
const denied={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}};
assert.equal(loadSeed(denied,true,{random:()=>.125}),125000000);
console.log('Seed persistence, zero seed, fixed sandbox and storage denial OK');

// Many equal distances and a moving priority center. Each live candidate
// costs one distance calculation, including when a partial job is re-ranked.
let distances=0, baselineDistances=0;
const counted = new Function('Math',src+'\nreturn createBuildQueue();')({
  hypot(dx,dy) { distances++; return Math.hypot(dx,dy); }
});
const targets=Array.from({length:512},(_,n)=>({x:n*13%31-15,y:n*7%25-12}));
for (const o of targets) counted.add(o);
for (let n=0;n<12;n++) {
  const x=n-6, y=2*n-8;
  const before=distances;
  counted.prepare(x,y,1600*n);
  assert.equal(distances-before,targets.length);
  const expected=targets.slice().sort((a,b)=>{
    baselineDistances+=2;
    return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y);
  });
  for (const o of expected.slice(0,20)) {
    assert.equal(counted.step(()=>true),o);
    targets.splice(targets.indexOf(o),1);
  }
  assert.equal(counted.step(()=>false),expected[20]);
}
assert.ok(distances < baselineDistances);
console.log('Queue priorities match, distance calls:',baselineDistances,'->',distances);

{
  const q = createBuildQueue();
  const point = x => ({x, y:0});
  const a = point(7), b = point(13), c = point(9), d = point(19);
  q.resume(a);
  q.prepare(10,0,0);
  q.resume(b);
  q.resume(b);
  q.resume(d);
  q.resume(c);
  q.prepare(12,0,10);
  for (const expected of [c,a,b,d]) assert.equal(q.step(()=>true),expected);
  assert.equal(q.length,0);
  q.add(d);
  q.resume(b);
  q.prepare(20,0,30);
  q.remove(b);
  q.resume(c);
  q.prepare(20,0,31);
  assert.equal(q.step(()=>true),d);
  assert.equal(q.step(()=>true),c);
  assert.equal(q.length,0);
}
