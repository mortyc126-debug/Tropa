const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'Осенняя тропа (2)', 'index.html'), 'utf8');
function section(first, last) {
  const i = src.indexOf(first), j = src.indexOf(last, i);
  assert.ok(i >= 0 && j > i, first);
  return src.slice(i, j);
}

const {forestCandidate, drawPoses, flushForest, createForestRenderer, calls, glCalls} = new Function(`
  const calls=[], glCalls=[], W=320, H=200, location={search:''};
  const ctx={globalAlpha:1,drawImage(...args){calls.push([this.globalAlpha,...args])}};
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const console={warn(){}};
  const gl=new Proxy({
    NO_ERROR:0,getError:()=>0,isContextLost:()=>false,getProgramParameter:()=>true
  },{get(target,k){return target[k] ?? ((...args)=>glCalls.push([k,...args]))}});
  const document={createElement:()=>({getContext:()=>gl})};
  function attachShader(){}
  ${section('const forestBatch =', 'function drawWorld()')}
  ${section('function drawPoses(', '// a swaying thing:')}
  return {forestCandidate,drawPoses,flushForest,createForestRenderer,calls,glCalls};
`)();

const gen={kind:'gen'};
assert.ok(forestCandidate(gen));
for (const item of [null,{kind:'prefab'},{wire:true},{npc:true},{...gen,_figs:[{}]},
  {...gen,bp:-.5},{...gen,inB:true},{...gen,ncv:{}},{...gen,sp:{}}])
  assert.ok(!forestCandidate(item));

const frames=[0,1,2].map(n=>({width:8,height:16,n}));
const pending=[];
for (let i=0;i<4;i++) for (const pose of [-2,0,.1,.101,.5,1.98,2,4]) {
  drawPoses(frames,pose,i,5);
  drawPoses(frames,pose,i,5,pending);
}
const expected=calls.splice(0);
let disposed=0;
const batch={pending,renderer:{draw(){throw Error('lost')},dispose(){disposed++}}};
flushForest(batch,0,0);
assert.deepEqual(calls.splice(0),expected,'same poses, order and alpha after failed draw');
assert.ok(batch.disabled && !pending.length && !batch.renderer && disposed===1);
const small={pending:[],renderer:{draw(){throw Error('unexpected draw')}}};
drawPoses(frames,.7,1,2,small.pending);
flushForest(small,0,0);
assert.equal(calls.splice(0).length,2);
assert.ok(!small.disabled);

const renderer=createForestRenderer();
function item(image) { return {image,x:-9,y:2,alpha:1}; }
const count=name=>glCalls.filter(c=>c[0]===name).length;
const sprites=Array(32).fill(item(frames[0]));
assert.ok(renderer.draw(sprites,-10,0));
assert.ok(renderer.draw(sprites,-10,0));
assert.equal(count('texSubImage2D'),1,'shared sprite uploaded once');
assert.equal(count('drawArraysInstanced'),2);
assert.deepEqual(calls[0].slice(2),[1,2,8,16,-9,2,8,16]);
const huge=()=>item({width:2048,height:2048});
assert.ok(renderer.draw([huge()],0,0),'full atlas can restart between batches');
assert.ok(!renderer.draw([huge(),huge()],0,0),'overflow uses Canvas without partial draw');
assert.ok(!renderer.draw([item({width:2049,height:1})],0,0));
assert.equal(count('drawArraysInstanced'),3);
renderer.dispose();
assert.equal(count('deleteTexture'),1);
console.log('Pose order, fallback, clipping and atlas reuse/overflow OK');
