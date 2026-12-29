// Test the actual timing code in the game and its three generated sandboxes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

for (const scene of ['Осенняя тропа (2)', 'Песочница «Дамба»', 'Песочница «Мельница»', 'Песочница «Рыбацкая деревушка»']) {
  const html = fs.readFileSync(path.join(__dirname, '..', scene, 'index.html'), 'utf8');
  const begin = html.indexOf('const PERF = { last: null');
  const end = html.indexOf('// still growing things', begin);
  assert.ok(begin > 0 && end > begin, scene);
  const timing = new Function(`
    let GFXLOW = false;
    const DEV = {};
    ${html.slice(begin, end)}
    return {sampleFrameTiming, resetFrameTiming, DEV, low: () => GFXLOW};
  `)();
  let time = 0;
  timing.sampleFrameTiming(time, false);
  function advance(frames, ms, busy = false) {
    for (let i = 0; i < frames; i++) timing.sampleFrameTiming(time += ms, busy);
  }
  advance(100, 100, true);
  assert.equal(timing.DEV.fps, 10);
  assert.equal(timing.low(), false);
  // Four fast frames followed by a stall in each 100 ms interval.
  for (let i = 0; i < 75; i++) { advance(4, 10); advance(1, 60); }
  assert.equal(timing.DEV.fps, 50);
  assert.equal(timing.low(), false);
  advance(50, 100);
  assert.equal(timing.low(), false);
  advance(24, 100);
  advance(1, 500);
  advance(1, 100);
  assert.equal(timing.low(), false);
  advance(24, 100);
  assert.equal(timing.low(), true);
  timing.resetFrameTiming();
  advance(1, 60000);
  advance(30, 16.7);
  assert.equal(Math.round(timing.DEV.fps), 60);
  advance(570, 16.7);
  assert.equal(timing.low(), false);
  console.log(scene, 'OK');
}

// Run the actual clock with alternating fast and slow frames, including a
// background interval. The 50 ms physics cap must not lengthen a day.
{
  const html=fs.readFileSync(path.join(__dirname,'..','Осенняя тропа (2)','index.html'),'utf8');
  const constants=html.slice(html.indexOf('const DAY_MINUTES'),html.indexOf('const DAYMODES'));
  const clock=html.match(/function stepDay\(dt\)[\s\S]*?computeLight\(\);return gm}/)[0];
  const elapsed=html.match(/const elapsed = document.hidden [^;]*;/)[0];
  const advance=html.match(/const gm = stepDay\([^,]+/)[0];
  const run=new Function(`
    ${constants}
    let FROST=0, shadedFrost=0, last=0;
    const WXD={day:0}, WX={cloud:0,rain:0}, LT={day:1,sunUp:0,murk:0,dark:0,lamp:0},
      R={foot:true}, clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), computeLight=()=>{};
    ${clock}
    return (ms, hidden=false)=>{
      const document={hidden}, now=last+ms;
      ${elapsed}
      last=now;
      const dt=Math.min(.05,elapsed);
      ${advance};
      return [DAY.h,WXD.day,gm];
    };
  `)();
  const hidden=run(60000,true);
  assert.ok(Math.abs(hidden[0]-7.2)<1e-8 && hidden[1]===0 && hidden[2]===0);
  let state;
  for(let i=0;i<60000;i++){
    run(20);
    state=run(100);
    if(i===29999) assert.ok(Math.abs(state[0]-19.2)<1e-6);
  }
  assert.ok(Math.abs(state[0]-7.2)<1e-6 && state[1]===1);
}
