// Run with node bees.test.cjs. Use a fixed test RNG for repeatable flight traces.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname+'/'+name+'.js','utf8');
const LT={day:1}, WX={rain:0};
const {apiaryBees:bees,stepApiary:step}=vm.runInNewContext(
  read('apiary')+'\n'+read('bees')+'\n;({apiaryBees, stepApiary})', {
    LT,WX,PF:{},PLACES:{},smst:u=>u*u*(3-2*u),
    mulberry:()=>{let seed=17;return ()=> (seed=seed*16807%2147483647)/2147483647}
  });
const home=b=>!b.moving && b.goal==='home' && b.x===b.hx && b.y===b.hy;
const landings=new Set(), returned=new Set(), far=new Set(), loaded=new Set();
for (let frame=0;frame<60*90;frame++) {
  step(1/60);
  for (const b of bees) {
    assert(Math.hypot(b.x-b.hx,b.y-b.hy)<=b.radius+1e-8);
    if (!b.moving && b.goal==='flower') {
      assert(b.patch.heads.some(h=>h.x===b.x && h.y===b.y));
      landings.add(b);
      if(Math.hypot(b.x-b.hx,b.y-b.hy)>=200) far.add(b);
    }
    if(b.goal==='home'&&b.pollen)loaded.add(b);
    if (home(b) && b.u===1) returned.add(b);
  }
}
assert.equal(landings.size,bees.length);
assert.equal(loaded.size,bees.length);
assert(far.size>bees.length/4);
assert.equal(returned.size,bees.length);
for (const [light,rain,temp] of [[1,.6,17],[1,.04,17],[0,0,17],[1,0,5]]) {
  WX.now={temp}; LT.day=light; WX.rain=rain;
  for(let i=0;i<300;i++) step(1/30);
  assert(bees.every(home));
  WX.now.temp=16; LT.day=1; WX.rain=0;
  for(let i=0;i<120;i++) step(1/30);
  assert(bees.some(b=>b.moving));
}
console.log(bees.length,'bees returned,',landings.size,'visited flowers,',far.size,'ranged beyond 20 m. Rain, cold and night OK.');
