// Test the projection and terrain queue without timing noise from the browser.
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

const {castShadowV, SUNV} = new Function(`
  ${section('class Spr{', 'class Tone{')}
  Spr.prototype.canvas = function () { return this; };
  ${section('const SUNV=', 'const SUNB=')}
  ${section('function castShadowV(', '// ---- from the game: rim light')}
  return {castShadowV, SUNV};
`)();

// Pixel-by-pixel reference including the old rounding rules for fractional anchors.
for (const [sx, sy] of SUNV) {
  for (const ay of [0, 0.5, 1, 3.75, 10, 20, 23]) {
    const w = 17, h = 21;
    const mask = Uint8Array.from({length: w*h}, (_, i) => (i*37 % 11) < 4);
    const {cv} = castShadowV(mask, w, h, 5, ay, sx, sy);
    const ref = new Uint8ClampedArray(cv.d.length);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      if (!mask[y*w+x]) continue;
      const height = Math.max(0, ay-y);
      const left = sx < 0 ? Math.ceil(ay*Math.abs(sx)) : 0;
      const px = x + left + Math.round(height*sx);
      const py = Math.round(1 + (y>ay ? y-ay : Math.round(height*sy)));
      for (const col of [px, px+1]) {
        if (col >= 0 && col < cv.w && py >= 0 && py < cv.h)
          ref[(py*cv.w+col)*4+3] = 255;
      }
    }
    assert.deepEqual(cv.d, ref);
  }
}

const queue = new Function(`
  const CAM={x:-10, y:0}, CK=128, W=512, H=255;
  const CHUNKS=new Set(), CBAND=new Map([['0,-1',{}]]), PMAX={}, ckey=(i,j)=>i+','+j;
  const performance={now:()=>0}, jobs=[];
  function bakeStep(i,j) {
    const key=ckey(i,j);
    jobs.push(key);
    CHUNKS.add(key);
    return true;
  }
  ${section('function warmGround(', 'function buildSome(ms)')}
  return {warmGround, CHUNKS, jobs};
`)();
queue.warmGround(0,0);
assert.equal(queue.jobs.length,0);
for (let i=0; i<10; i++) queue.warmGround(0,1);
for (let j=0; j<2; j++) for (let i=-1; i<=3; i++)
  assert.ok(queue.CHUNKS.has(i+','+j), 'visible ground');
queue.warmGround(0,1);
assert.equal(queue.jobs[10],'0,-1','resume the neighbouring tile once visible ground is ready');
for (let i=0; i<30; i++) queue.warmGround(0,1);
assert.equal(queue.jobs.length,28);
console.log('Shadow projection and ground queue OK');
