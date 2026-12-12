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
