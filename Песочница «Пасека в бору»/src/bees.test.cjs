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
const landings=new Set(), returned=new Set();
for (let frame=0;frame<60*90;frame++) {
  step(1/60);
  for (const b of bees) {
    assert(Math.hypot(b.x-b.hx,b.y-b.hy)<=b.radius+1e-8);
    if (!b.moving && b.goal==='flower') landings.add(b);
    if (home(b) && b.u===1) returned.add(b);
  }
}
assert(landings.size>0);
assert.equal(returned.size,bees.length);
for (const [light,rain] of [[1,.6],[0,0]]) {
  LT.day=light; WX.rain=rain;
  for(let i=0;i<300;i++) step(1/30);
  assert(bees.every(home));
  LT.day=1; WX.rain=0;
  for(let i=0;i<120;i++) step(1/30);
  assert(bees.some(b=>b.moving));
}
console.log(bees.length,'bees returned,',landings.size,'visited flowers. Rain and night OK.');
