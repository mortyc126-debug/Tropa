const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const html = fs.readFileSync(path.join(root,'Осенняя тропа (2)','index.html'),'utf8');
const moduleCode = fs.readFileSync(path.join(root,'engine/plants.js'),'utf8');
const source = html.match(/^const SE=.*$/m)[0] + html.match(/^const smst=.*$/m)[0] +
  html.slice(html.indexOf('function h2('),html.indexOf('// ================= rider')) +
  html.slice(html.indexOf('function genPost('),html.indexOf('\n',html.indexOf('const swayU=')));
const api = new Function('const GAMEMODE=false;\n'+source+'\n'+moduleCode+
  '\nreturn {createPlantJobs,plantWorkerSource,uniquePlantFrame,Spr,NF,genLowShrub,mulberry}')();
const tree = JSON.parse(html.match(/^const TREE_WSRC = (.*);$/m)[1]);
// A change of foliage must not move the roots, close the gaps between
// branches or change which pixels overlap the bicycle.
for(let seed=0;seed<128;seed++){
  let mask;
  for(const foliage of ['moss','sedge','ochre','copper',undefined]){
    const {s,ax,ay}=api.genLowShrub(api.mulberry(seed),seed,{foliage});
    const [l,t,r,b]=s.bbox();
    assert.ok(l>0&&t>0&&r<s.w-1&&b<s.h-1,'clipped shrub '+seed);
    assert.ok(s.has(ax,ay),'missing root '+seed);
    const pixels=s.d.filter((_,i)=>i%4===3);
    if(mask)assert.deepEqual(pixels,mask);
    mask=pixels;
  }
}
const shrub=html.slice(html.lastIndexOf('function growShrub('),html.lastIndexOf('function growJuniper('));
assert.ok(shrub.length&&tree.includes(shrub),'shrub worker out of sync');
let reply;
const worker = {postMessage(message,transfer) { reply=structuredClone(message,{transfer}); }};
worker.self=worker;
vm.runInNewContext(tree+api.plantWorkerSource(),worker);
let count=0;
for (const type of ['grass','barebush','rosehip','fern','reed']) {
  for (let seed=0;seed<(type==='grass'?64:12);seed++) {
    const herb=['rush','cattail','oats','heather','tansy','dock','umbel','fireweed'][seed%10];
    const data={plant:42,type,seed,hint:{sz:1,herb:type==='grass'?herb:null}};
    worker.onmessage({data});
    assert.equal(reply.error,undefined,type+' '+reply.error);
    const frames=[];
    for (let k=0;k<api.NF;k++) frames.push(api.uniquePlantFrame(data,k,frames));
    const bounds=frames.map(f=>f.bbox()).filter(b=>b[2]>=0);
    const box=[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...bounds.map(b=>b[i])));
    if(data.hint.herb){
      assert.equal(bounds.length,api.NF);
      assert.ok(box[0]>0 && box[1]>0 && box[2]<frames[0].w-1 && box[3]<frames[0].h-1,
        'Clipped '+herb+' '+seed);
      assert.ok(frames.every(f=>[15,16,17,18,19,20,21].some(x=>f.has(x,27))), 'Moving root '+herb+' '+seed);
    }
    assert.deepEqual([reply.dx,reply.dy,reply.w,reply.h],
      [box[0],box[1],box[2]-box[0]+1,box[3]-box[1]+1]);
    for (let k=0;k<api.NF;k++) {
      assert.deepEqual(reply.data[k],frames[k].cropTo(...box).d);
      count++;
    }
  }
}
console.log(count,'worker poses match main thread');

// Emulate two workers sharing their outstanding counts with tree builds.
const queue=new Set();
const jobs=api.createPlantJobs({resume:o=>queue.add(o)});
const make=()=>({t:'barebush',seed:42,g:{frames:[]}});
const a={busy:1,postMessage(m){this.sent=m;}}, b={...a,busy:0};
const old=make(), replacement=make();
assert.ok(jobs.submit(old,[a,b]));
assert.equal(b.sent.plant,old.plantJob);
assert.ok(old.waiting);
jobs.cancel(old);
jobs.finish({...reply,plant:b.sent.plant});
assert.equal(queue.size,0);
assert.ok(jobs.submit(replacement,[a,b]));
const active=replacement.plantJob;
assert.equal(a.sent.plant,active);
jobs.finish({...reply,plant:active});
assert.equal(replacement.waiting,false);
assert.ok(queue.has(replacement));
assert.ok(replacement.g.frames.every(f=>f instanceof api.Spr));
assert.equal(replacement.g.frames.length,8);
assert.equal(replacement.g.frames[0].d,reply.data[0]);
assert.equal(jobs.submit(replacement,[b]),false);
const failed=make();
assert.ok(jobs.submit(failed,[b]));
assert.equal(jobs.submit(make(),[a,b]),false);
jobs.failWorker(b);
assert.ok(queue.has(failed));
assert.ok(failed.localPlant && !failed.waiting);
assert.equal(jobs.submit(failed,[{...a,busy:0}]),false);
assert.equal(jobs.submit(make(),[]),false);
assert.equal(jobs.submit(make(),[{...a,dead:true,busy:0}]),false);
const broken=make();
assert.equal(jobs.submit(broken,[{busy:0,postMessage(){throw Error('offline');}}]),false);
assert.ok(broken.localPlant);
const refused=make();
assert.ok(jobs.submit(refused,[{...a,busy:0}]));
jobs.finish({plant:refused.plantJob,error:'generation failed'});
assert.ok(queue.has(refused) && refused.localPlant);
assert.deepEqual(jobs.stats(),{completed:1,cancelled:1,failed:3,pending:0});
console.log('Plant backpressure, stale replies, transfer, fallback and worker failure OK');
