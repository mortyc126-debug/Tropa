// Exercise the actual game generator without a browser. Capture its final RGBA buffers.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const name = 'Осенняя тропа (2)/index.html';
const html = fs.readFileSync(path.join(root, name), 'utf8');
const document = {
  createElement() {
    return {getContext() {
      return {
        createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
        putImageData: img => {this.pixels = img.data;}
      };
    }};
  }
};

function generator(src) {
  const start = src.indexOf('const BSCALE =');
  const end = src.indexOf('const BIRDS =', start);
  assert.ok(start >= 0 && end > start);
  const marker = 'if (test(x + sx, y + sy))';
  const code = src.match(/^function h2.*$/m)[0] + '\n' + src.slice(start,end).replace(marker,'if ((stats.samples++, test(x + sx, y + sy)))');
  const stats = {samples:0};
  const api = new Function('document','stats', code+'\nreturn {BKIND,birdArt};')(document,stats);
  return {...api,stats};
}

const actual = generator(html);
const reference = generator(process.argv.includes('--baseline')
  ? fs.readFileSync(0,'utf8')
  : html.replace('= test.bounds;', '= [0,0,w,h];'));
const poses = ['stand','hop','peck','swim','dabble','cling','hammer','fup','fmid','fdn','fold'];
let count = 0;
for (const id of Object.keys(actual.BKIND)) {
  for (const pose of poses) for (const flip of [false,true]) {
    const make = api => {
      const {cv,w,h,ax,ay} = api.birdArt(api.BKIND[id],pose,flip);
      assert.equal(cv.pixels.length,w*h*4);
      return {pixels:cv.pixels,w,h,ax,ay};
    };
    assert.deepEqual(make(actual),make(reference),id+' '+pose+' '+flip);
    count++;
  }
}
assert.ok(actual.stats.samples>0 && actual.stats.samples<reference.stats.samples);
console.log({kinds:Object.keys(actual.BKIND).length,count,before:reference.stats.samples,after:actual.stats.samples});
