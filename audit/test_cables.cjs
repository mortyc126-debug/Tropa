const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'engine', 'canvas2d.js'), 'utf8');
class Path2D {
  pixels = [];
  rect(x,y,w,h) {
    assert.equal(w,1);
    assert.equal(h,1);
    this.pixels.push([x,y]);
  }
}
const paths = [], extra = [];
const ctx = {
  fill: shape => paths.push(shape),
  fillRect: (x,y) => extra.push([x,y])
};
const create = new Function('Path2D', src + '\nreturn createCanvasRenderer;')(Path2D);
const {paintCable,paintCableShadow} = create({ctx});
const wire = {thin:true};
paintCable(wire,[0,0,2,0,0,0]);
assert.deepEqual(paths[0].pixels,[[0,0],[1,0],[2,0]]);
assert.deepEqual(extra,[[1,0],[0,0]]);
paintCable(wire,[0,0,2,0,0,0]);
assert.equal(paths[0],paths[1]);
paintCable(wire,[0,0,2,1,0,0]);
assert.notEqual(paths[1],paths[2]);
paintCableShadow(wire,1.5,-1.1,-2,2);
assert.deepEqual(paths[3].pixels,[[2,-1],[1,-0],[-0,0],[-1,1],[-2,2]]);
paintCableShadow(wire,1.5,-1.1,-2,2);
assert.equal(paths[3],paths[4]);
paintCableShadow(wire,1.5,-1.1,-2,3);
assert.notEqual(paths[4],paths[5]);
paintCable(wire,[0,0,2,1,0,0]);
assert.equal(paths[2],paths[6]);
paintCableShadow(wire,1,1,1,1);
assert.equal(paths.length,7);
console.log('Cable geometry, overlaps and independent projection cache OK');
