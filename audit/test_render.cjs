// Test cache lifetime and invalidation independently of the browser's GPU and clock.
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

const {drawContact, paths, lampGradient} = new Function(`
  const paths = [], ctx = {fill: p => paths.push(p)};
  const objLift = o => o.lift, TAU = Math.PI*2, TREES = new Set(['pine']);
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  class Path2D { ellipse(...args) { this.args = args; } }
  ${section('const contactPaths =', '// Adjacent generated sprites')}
  ${section('const FALL_SQ =', 'function lightLevel(')}
  ${section('function lampGradient(', 'function paintLamp(')}
  return {drawContact, paths, lampGradient};
`)();

const obj = {x:-32.75, y:143.25, type:'pine', mw:50, lift:2};
drawContact(obj);
drawContact(obj);
assert.equal(paths[0], paths[1]);
assert.deepEqual(paths[0].args, [-32.25,141.75,6,6*.42,0,0,2*Math.PI]);
for (const change of [{x:1},{y:2},{lift:3},{mw:15},{type:'grass'}]) {
  Object.assign(obj, change);
  drawContact(obj);
  assert.notEqual(paths.at(-1), paths.at(-2));
}
assert.equal(paths.at(-1).args[2], 15*.28);

const L = {createRadialGradient(...args) {
  return {args, stops:[], addColorStop(...stop) { this.stops.push(stop); }};
}};
const light = {a:.72, r:110, c:'230,220,210', tint:'255,190,75', fall:'sq'};
const pool = lampGradient(L, light, 1, false);
const tint = lampGradient(L, light, 1, true);
assert.equal(pool.args[5], 110);
assert.equal(tint.args[5], 110*.85);
assert.equal(pool.stops.length, 6);
assert.equal(tint.stops.length, 3);
assert.equal(lampGradient(L, light, 1, false), pool);
assert.equal(lampGradient(L, light, 1, true), tint);
const dim = lampGradient(L, light, .99999, false);
assert.notDeepEqual(dim.stops, pool.stops);
assert.equal(lampGradient(L, light, 1, true), tint);
assert.notEqual(lampGradient(L, light, 1, false), pool, 'only the latest level is retained');
console.log('Contact path invalidation and independent pool/tint caches OK');
