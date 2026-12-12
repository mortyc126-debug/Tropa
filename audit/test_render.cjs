// Test cache lifetime and invalidation independently of the browser's GPU and clock.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'engine', 'canvas2d.js'), 'utf8');
const paths = [], calls = [];
const ctx = {
  fill: path => paths.push(path), globalAlpha: 1,
  drawImage(...args) { calls.push(['image', ...args, this.globalAlpha]); }
};
for (const name of ['save','beginPath','rect','clip','transform','restore'])
  ctx[name] = (...args) => calls.push([name,...args]);
class Path2D { ellipse(...args) { this.args = args; } }
const create = new Function('Path2D', src + '\nreturn createCanvasRenderer;')(Path2D);
const {drawContact, paintLamp, drawVegetation, drawBloom} = create({
  ctx, objLift: o => o.lift, treeTypes: new Set(['pine']),
  clamp: (x,lo,hi) => Math.min(hi,Math.max(lo,x)),
  falloff: [[0,1],[.12,.9],[.3,.58],[.5,.3],[.75,.1],[1,0]]
});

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

function lampGradient(target, light, intensity, tint) {
  paintLamp(target, light, intensity, tint);
  return target.fillStyle;
}
const L = {save(){}, restore(){}, translate(){}, scale(){}, fillRect(){}, createRadialGradient(...args) {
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

const bush = {fcv:['a','b','c'],mw:12,mh:19,y:15,ky:1.6};
drawVegetation(bush,4,8,.5,.25,12);
assert.deepEqual(calls.splice(0), [
  ['save'],['beginPath'],['rect',-16,12,52,39],['clip'],['transform',1,0,-.25,1,4.25,0],
  ['image','a',4,8,1],['image','b',4,8,.55],['restore']
]);
for (const [phase,frame] of [[-1,'a'],[.1,'a'],[4,'c']]) {
  drawVegetation(bush,0,0,phase,0);
  assert.deepEqual(calls.splice(0),[['image',frame,0,0,1]]);
}
drawVegetation({cv:'still'},3,7,0,0);
assert.deepEqual(calls.splice(0),[['image','still',3,7,1]]);

const surface = { getContext(kind) { assert.equal(kind,'2d'); return ctx; } };
const scene = {width:641,height:361};
drawBloom(scene,surface,2);
assert.deepEqual([surface.width,surface.height],[160,90]);
assert.equal(calls[0][1],scene);
assert.deepEqual(calls.slice(1).map(call=>call[1]),[surface,surface,surface]);
drawBloom({width:1,height:1},surface,2);
assert.deepEqual([surface.width,surface.height],[8,8]);
console.log('Canvas renderer: contacts, lights, pose blending, clipping and bloom OK');
