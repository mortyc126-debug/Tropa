// Portable rain regression test. Compare the sequence of paint colours per
// visible pixel, including overlapping drops, without requiring Git or a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'Осенняя тропа (2)', 'index.html'), 'utf8');
const start = src.indexOf('function drawRain() {');
const end = src.indexOf('// ================= drawing', start);
assert.ok(start > 0 && end > start);

const W = 52, H = 34;
const drops = [];
for (const x of [-1.6, -0.5, 0, 0.5, 21, 21.3, 21.5, W-1, W-0.5, W+1])
  for (const y of [-0.6, 0, 1, 2, 10.49, 10.5, H-1, H, H+3])
    for (let l = 0; l < 3; l++) drops.push({x,y,l});

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const makeRenderer = new Function('ctx','drops','W','H','clamp',`
  const WX = {}, splashes = [], t = 0, RAINW = 0, h2 = () => .5;
  let RAINSL;
  ${src.slice(start, end)}
  return (rain, slant) => { WX.rain = rain; RAINSL = slant; drawRain() };
`);
let pixels;
function paint(x, y, colour) {
  if (x >= 0 && x < W && y >= 0 && y < H) pixels[y * W + x] += colour;
}
// Ignore broad rain curtains. Their compositing is tested in Chromium.
const noop = () => {};
const render = makeRenderer({
  createLinearGradient: () => ({addColorStop: noop}),
  beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop, fill: noop,
  fillRect(x,y,w,h) {
    assert.equal(w, 1);
    assert.ok(h >= 1 && Number.isInteger(h));
    for (let i=0; i<h; i++) paint(x, y+i, this.fillStyle);
  }
}, drops, W, H, clamp);

for (const rain of [.01, .25, .38, .4, .45, .6, .75, .9, 1]) {
  for (const slant of [-1.1, -.5, -.18, -.05, 0, .05, .18, .5, 1.1]) {
    pixels = Array(W * H).fill('');
    render(rain, slant);
    const actual = pixels;
    pixels = Array(W * H).fill('');
    for (let l=0; l<3; l++) {
      const alpha = [.3,.45,.62][l];
      const length = Math.round([3,5,8][l] * clamp(rain * 1.3, .35, 1.3));
      const layer = drops.filter(d => d.l === l);
      for (const d of layer) for (let k=2; k<=length; k++)
        paint(Math.round(d.x-slant*k), Math.round(d.y)-k, 'rgba(170,188,212,'+(alpha*.6).toFixed(3)+')');
      for (const d of layer) for (let k=0; k<=1; k++)
        paint(Math.round(d.x-slant*k), Math.round(d.y)-k, 'rgba(214,226,240,'+alpha.toFixed(3)+')');
    }
    assert.deepEqual(actual, pixels, 'Rain '+rain+', slant '+slant);
  }
}
console.log('Rain coverage and paint order match in all 81 cases');
