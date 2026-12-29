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

// A bark notch and a side branch both have a flat upper edge. Only the
// branch should be available. Small birds can still settle on a shrub.
assert.ok(!Object.values(actual.BKIND).some(k=>k.feet==='trunk'));
const perches = new Function(`
  const BNODES=new WeakMap(), BOCC=new Set(), R={x:-100,y:-100};
  const bPick=a=>a[0], clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const poseMask=cv=>cv.mask, SOFT={juniper:{sh:.43}};
  ${html.slice(html.indexOf('const BTREE ='),html.indexOf('const BPROP ='))}
  ${html.slice(html.indexOf('function bPerches(o)'),html.indexOf('function bNodeNear('))}
  return {bNodeOn,bOnBranch,bPerches,BOCC};
`)();
const plant = {kind:'gen',t:'pine',x:0,y:0,ax:18,ay:40,mw:36,mh:44,mask:new Uint8Array(36*44)};
function tuft(mask,x,y){
  for(let j=0;j<2;j++) mask.fill(1,(y+j)*36+x,(y+j)*36+x+4);
}
tuft(plant.mask,17,14);
tuft(plant.mask,28,12);
tuft(plant.mask,4,34);
const branches=perches.bPerches(plant);
assert.ok(branches.length && branches.every(([x,y])=>x>=28 && y===12));
const shrub={...plant,t:'juniper',mask:new Uint8Array(36*44)};
tuft(shrub.mask,16,10);
tuft(shrub.mask,22,18);
const node=perches.bNodeOn(shrub);
assert.ok(node);
perches.BOCC.add(node.key);
assert.equal(perches.bNodeOn(shrub),null);
const bird={node}, wind=new Uint8Array(36*44);
tuft(wind,18,11);
shrub.fcv=[null,null,{mask:wind,width:36,height:44}];
shrub.fi=2;
perches.bOnBranch(bird);
assert.equal(bird.sy,1);
assert.ok(wind[11*36+node.px+bird.sx]);
const rest=bird.sx;
shrub.bp=-.5;
perches.bOnBranch(bird);
assert.ok(bird.sx<rest);
