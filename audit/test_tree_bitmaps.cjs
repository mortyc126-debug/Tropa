const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const renderer = fs.readFileSync(path.join(root,'engine/canvas2d.js'),'utf8');
const workerCode = new Function(renderer+'\nreturn treeBitmapSource()')();
const html = fs.readFileSync(path.join(root,'Осенняя тропа (2)/index.html'),'utf8');
const worker = JSON.parse(html.match(/^const TREE_WSRC = (.*);$/m)[1]);
const bends = [-1,0,1];
const base = {id:1,k:'birch',seed:1234,sc:.45};
for (const failure of ['unsupported','convert','transfer']) {
  let reply, created=0, closed=0;
  const context = {
    performance,
    postMessage(data,transfer) {
      if (data.poses) throw Error('Cannot transfer bitmaps');
      reply=structuredClone(data,{transfer});
    }
  };
  if (failure !== 'unsupported') {
    context.ImageData = class {};
    context.OffscreenCanvas = class {
      getContext() {return {putImageData(){}};}
      transferToImageBitmap() {
        if (failure === 'convert' && created === 1) throw Error('Conversion failed');
        created++;
        return {close(){closed++;}};
      }
    };
  }
  vm.runInNewContext(worker+workerCode,context);
  context.onmessage({data:base});
  const {w,h,ax,ay} = reply;
  const request = {...base,box:{w,h,ax,ay},bends};
  context.onmessage({data:request});
  const ref = reply;
  context.onmessage({data:{...request,bitmaps:true}});
  assert.equal(created,{unsupported:0,convert:1,transfer:3}[failure]);
  assert.equal(closed,created);
  assert.deepEqual(reply,ref);
}
console.log('Tree fallback preserves raw frames and releases partial bitmaps');

// A reply can outlive its request or the last region using its tree.
const jobs = new Map();
const publish = (entry,poses) => {entry.fcv=poses; entry.fasked=false;};
const receive = new Function('TWJ','libSetFrames',
  html.slice(html.indexOf('function twDone0('),html.indexOf('// here, on the main thread (no workers)'))+
  '\nreturn twDone0;')(jobs,publish);
let released = 0;
const reply = id => ({id,poses:Array.from({length:16},()=>({tile:{close(){released++;}}}))});
receive(reply(1));
assert.equal(released,16);
const tree = {cv:{},users:[],fasked:true};
jobs.set(2,tree);
receive(reply(2));
assert.equal(released,32);
assert.equal(tree.fasked,false);
assert.equal(tree.fcv,undefined);
tree.users.push({});
tree.fasked=true;
jobs.set(3,tree);
const live=reply(3);
receive(live);
assert.equal(released,32);
assert.equal(tree.fcv,live.poses);
assert.equal(jobs.size,0);
console.log('Late replies released, active frames retained');
